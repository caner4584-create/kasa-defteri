"use strict";
/* Arayüz 7: binlik nokta uyarısı, sonucu yazdırma ve Excel'e aktarma, makinede bellek ve sık kullanılanlar,
   yeni hesaplar (kaç tane satmalıyım, personel ücreti, günlük masraf payı, kredi taksiti, stok sayımı, fiyat listesi), veresiye defteri. */

// ---- "1.250" 1250 diye okunur: sessizce geçmesin, altına yazılsın ------------------------------------------------------------
const BINLIK = /^-?[1-9]\d{0,2}(\.\d{3})+$/;
/** Yazılanlardan noktası binlik sayılan ilkini söyler; yoksa "". */
function okuNotu(l) { for (const m of l) { const s = String(m == null ? "" : m).replace(/[\s₺%]/g, ""); if (BINLIK.test(s)) return `“${s}” ${String(sayiOku(s))} diye okundu. ${s.replace(/\./g, ",").replace(/,(?=.*,)/g, "")} demek istediysen noktayı virgül yap.`; } return ""; }
/** Bir hesap sayfasındaki sayı alanlarına yazılanlar. */
function hesapYazilar(p) { const h = HESAP[p.t], v = p.v, l = []; for (const a of h.alan || []) if (a.tur === "sayi") l.push(v[a.k]); if (Array.isArray(v.u)) for (const u of v.u) for (const k in SATIR_AD) l.push(u[k]); for (const k of h.ekalan || []) l.push(v[k]); return l; }
const okuNotHtml = l => { const n = okuNotu(l); return n ? `<p class="not oku">${kac(n)}</p>` : ""; };

// ---- yeni hesaplar ----------------------------------------------------------------------------------------------------------------
HESAP.adetbas = { ad: "Kaç tane satmalıyım", alt: "Masrafı çıkarmak için satış adedi", i: "hedef", alan: [F("m", "Çıkarılacak masraf (₺)"), F("s", "Satış fiyatı, KDV dahil (₺)"), F("alis", "Alış fiyatı (₺)"), DAHIL("ad"), KDV, F("ist", "Üstüne kazanmak istediğim (₺, istersen)")], ilk: { ad: "1", kdv: "10" },
  hesapla(v) {
    const m = sayiOku(v.m), s = sayiOku(v.s), a = sayiOku(v.alis), i = sayiOku(v.ist) || 0; if (!(m > 0) || !(s > 0) || !(a > 0)) return null;
    const net = a / (v.ad === "1" ? kdvK(v) : 1), k = s / kdvK(v) - net; if (k <= 1e-9) return { hata: "Bu fiyatla her satışta zarar ediyorsun; masraf çıkmaz." };
    const n = Math.ceil(m / k - 1e-9), l = [["Tanede kârın, KDV hariç", pr(k)], ["Bu kadar satışın cirosu, KDV dahil", pr(n * s)]]; if (i > 0) { const n2 = Math.ceil((m + i) / k - 1e-9); l.push(["İstediğin kazançla birlikte", sayi(n2, 0) + " tane"], ["O zamanki ciro, KDV dahil", pr(n2 * s)]); }
    return { ad: "Masrafı çıkarmak için", yazi: sayi(n, 0) + " tane", tutar: n, sat: l };
  } };
HESAP.mesai = { ad: "Personel ücreti", alt: "Günlük, saatlik, fazla mesai", i: "takvim", alan: [F("ay", "Aylık ücret (₺)"), F("gun", "Çalıştığı gün (ay tamsa boş bırak)"), F("fm", "Fazla mesai (saat, istersen)"), F("hs", "Haftalık çalışma (saat)", { hat: true }), F("zam", "Fazla mesai zammı (%)", { hat: true }), F("avans", "Verilen avans (₺, istersen)")], ilk: { hs: "45", zam: "50" },
  hesapla(v) {
    const ay = sayiOku(v.ay), g = sayiOku(v.gun), fm = sayiOku(v.fm) || 0, hs = sayiOku(v.hs), z = sayiOku(v.zam), av = sayiOku(v.avans) || 0; if (!(ay > 0)) return null; if (!(hs > 0) || hs > 100) return { hata: "Haftalık çalışma saatini yaz (45 gibi)" }; if (z == null) return { hata: "Fazla mesai zammını yaz (50 gibi)" }; if (g != null && g > 31) return { hata: "Çalıştığı gün 31'den çok olamaz" };
    const gu = ay / 30, sa = ay / (hs * 5), ms = sa * (1 + z / 100), esas = g == null ? ay : gu * Math.min(g, 30), top = yv(esas) + yv(fm * ms) - av;
    const l = [["Günlük ücret (aylık ÷ 30)", pr(gu)], ["Saat ücreti (aylık ÷ " + sayi(hs * 5, 1) + ")", pr(sa)], ["Fazla mesainin saati", pr(ms)]]; if (g != null) l.push([sayi(g, 2) + " günün ücreti", pr(esas)]); if (fm) l.push([sayi(fm, 2) + " saat fazla mesai", pr(fm * ms)]); if (av) l.push(["Avans düşüldü", pr(av)]);
    return { ad: top < 0 ? "Avans fazla, geri alınacak" : "Ödenecek", tutar: Math.abs(top), kotu: top < 0, sat: l, yaklasik: true };
  } };
HESAP.gunpay = { ad: "Günlük masraf payı", alt: "Kira ve giderin bir güne, bir fişe düşeni", i: "takvim", alan: [F("kira", "Kira (₺ / ay)", { hat: true }), F("per", "Personel (₺ / ay)", { hat: true }), F("fat", "Elektrik, su, internet (₺ / ay)", { hat: true }), F("dig", "Öteki masraflar (₺ / ay)", { hat: true }), F("gun", "Ayda kaç gün açık", { hat: true }), F("saat", "Günde kaç saat açık (istersen)", { hat: true }), F("mus", "Günde kaç fiş kesiliyor (istersen)", { hat: true })], ilk: { gun: "30" },
  hesapla(v) {
    const kira = sayiOku(v.kira) || 0, m = kira + ["per", "fat", "dig"].reduce((a, k) => a + (sayiOku(v[k]) || 0), 0), g = sayiOku(v.gun), sa = sayiOku(v.saat), mu = sayiOku(v.mus); if (!(m > 0)) return null; if (!(g > 0) || g > 31) return { hata: "Ayda kaç gün açık olduğunu yaz (1 ile 31 arası)" }; if (sa != null && (sa <= 0 || sa > 24)) return { hata: "Günde açık saat 1 ile 24 arası olsun" };
    const gu = m / g, l = [["Aylık masraf", pr(m)]]; if (kira) l.push(["Yalnız kiranın günlüğü", pr(kira / g)]); if (sa) l.push(["Açık olduğun her saat", pr(gu / sa)]); if (mu > 0) l.push(["Her fişe düşen masraf", pr(gu / mu)]); l.push(["Yıllık masraf", pr(m * 12)]);
    return { ad: "Bir günün masrafı", tutar: yv(gu), sat: l };
  } };
/** Eşit taksitli kredinin dökümü: her ay faiz kalan borç üstünden, son ay kalan sıfırlanır. o: aylık oran (0,03 gibi). */
function krediPlani(t, o, n) { const tk = yv(taksit(t, o, n)), l = []; let k = t; for (let i = 1; i <= n; i++) { const f = yv(k * o), a = i === n ? yv(k) : yv(tk - f); k = i === n ? 0 : yv(k - a); l.push({ no: i, tk: i === n ? yv(a + f) : tk, f, a, kalan: k }); } return l; }
HESAP.kredi = { ad: "Kredi taksiti", alt: "Aylık taksit ve ödeme tablosu, yaklaşık", i: "kart", alan: [F("t", "Kredi tutarı (₺)"), F("f", "Aylık faiz (%)", { hat: true }), F("n", "Kaç ay"), F("v", "Faizin vergisi (%, KKDF ve BSMV; yoksa boş)", { hat: true }), F("m", "Dosya masrafı (₺, istersen)")], ilk: {},
  hesapla(v) {
    const t = sayiOku(v.t), f = sayiOku(v.f), n = sayiOku(v.n), vg = sayiOku(v.v) || 0, m = sayiOku(v.m) || 0; if (!(t > 0) || f == null || n == null) return null; if (!(n >= 1) || n % 1 || n > 120) return { hata: "Ay sayısı 1 ile 120 arası tam sayı olsun" }; if (f > 50) return { hata: "Aylık faiz %50'den çok olamaz. Yıllık oranı 12'ye böl." }; if (vg > 100) return { hata: "Vergi oranı %100'den çok olamaz" };
    const o = f / 100 * (1 + vg / 100), pl = krediPlani(t, o, n), top = yv(pl.reduce((a, x) => a + x.tk, 0)), l = [["Geri ödenecek toplam", pr(top)], [vg ? "Toplam faiz ve vergi" : "Toplam faiz", pr(top - t)]]; if (vg) l.push(["Vergiyle aylık oran", yz(o * 100)]); if (m) l.push(["Dosya masrafıyla hepsi", pr(top + m)], ["Eline geçen", pr(t - m)]);
    return { ad: "Aylık taksit, yaklaşık", tutar: pl[0].tk, sat: l, yaklasik: true, tablo: { ad: "Ödeme tablosu (₺)", sik: true, bas: ["Ay", "Taksit", "Anapara", "Faiz", "Kalan"], sat: pl.map(x => [String(x.no)].concat([x.tk, x.a, x.f, x.kalan].map(q => pr(q).replace(" ₺", "")))) } };
  } };
HESAP.stok = { ad: "Stok sayımı", alt: "Sayım çizelgesi, eldeki malın değeri", i: "koli", ozel: "stok", ilk: { u: [{}, {}, {}] },
  satirlar(v) { const l = []; for (let i = 0; i < v.u.length; i++) { const u = v.u[i], n = sayiOku(u.n), f = sayiOku(u.f), s = sayiOku(u.s); if (!(n > 0) || f == null || f < 0) continue; l.push({ a: String(u.a || "").trim() || (i + 1) + ". kalem", n, f, s: s > 0 ? s : null, t: yv(n * f) }); } return l; },
  hesapla(v) {
    const l = this.satirlar(v); if (!l.length) return null; const top = yv(l.reduce((a, x) => a + x.t, 0)), sl = l.filter(x => x.s != null), sat = [["Kalem sayısı", sayi(l.length, 0)], ["Toplam miktar", sayi(l.reduce((a, x) => a + x.n, 0), 3)]];
    if (sl.length) { const sd = yv(sl.reduce((a, x) => a + x.n * x.s, 0)), sm = yv(sl.reduce((a, x) => a + x.t, 0)); sat.push(["Satış fiyatı yazılanların satış değeri", pr(sd)], ["Onların maliyeti", pr(sm)], [sd >= sm ? "Hepsi satılınca aradaki fark" : "Satış maliyetin altında", pr(Math.abs(sd - sm))]); }
    return { ad: "Stok değeri, maliyetle", tutar: top, sat, tablo: { ad: "Sayım çizelgesi", bas: ["Mal", "Miktar", "Birim", "Tutar"], sat: l.map(x => [x.a, sayi(x.n, 3), pr(x.f), pr(x.t)]) } };
  },
  dok(p) { return { ad: "Stok sayımı", bas: ["Mal", "Miktar", "Birim maliyet", "Tutar", "Satış fiyatı"], sat: this.satirlar(p.v).map(x => [x.a, x.n, x.f, x.t, x.s == null ? "" : x.s]) }; } };
HESAP.liste = { ad: "Fiyat listesi", alt: "Alışları yaz, hepsinin satışı çıksın", i: "etiket", ozel: "liste", ekalan: ["kar"], ilk: { ad: "1", kdv: "10", kar: "25", us: "m", yuv: "yok", u: [{}, {}, {}] },
  satirlar(v) { const l = []; for (let i = 0; i < v.u.length; i++) { const u = v.u[i], f = sayiOku(u.f); if (!(f > 0)) continue; const r = HESAP.satis.hesapla({ alis: u.f, ad: v.ad, kdv: v.kdv, kar: v.kar, us: v.us, yuv: v.yuv, isk: "" }); if (!r || r.hata) return r; const net = f / (v.ad === "1" ? kdvK(v) : 1); l.push({ a: String(u.a || "").trim() || (i + 1) + ". ürün", f, md: yv(net * kdvK(v)), s: r.fiyat, k: yv(r.fiyat / kdvK(v) - net) }); } return l; },
  hesapla(v) {
    if (String(v.kar == null ? "" : v.kar).trim() === "") return { hata: "Kâr oranını yaz" }; const l = this.satirlar(v); if (!l) return null; if (!Array.isArray(l)) return l; if (!l.length) return null;
    return { ad: "Fiyat listesi", yazi: sayi(l.length, 0) + " ürün", tutar: l.length, sat: [["Birer tane alışın, KDV dahil", pr(l.reduce((a, x) => a + x.md, 0))], ["Birer tane satışın, KDV dahil", pr(l.reduce((a, x) => a + x.s, 0))], ["Birer tane satınca kârın", pr(l.reduce((a, x) => a + x.k, 0))]], tablo: { ad: "Liste, KDV dahil", bas: ["Ürün", "Alış", "Satış"], sat: l.map(x => [x.a, pr(x.md), pr(x.s)]) } };
  },
  dok(p) { const l = this.satirlar(p.v); return { ad: "Fiyat listesi", bas: ["Ürün", "Alış (KDV dahil)", "Satış (KDV dahil)", "Tanede kâr"], sat: (Array.isArray(l) ? l : []).map(x => [x.a, x.md, x.s, x.k]) }; } };
SATIR_AD.s = "satış fiyatı";
Object.assign(HES_YARDIM, {
  adetbas: "Bir masrafı (kira, dolap, kampanya gideri) çıkarmak için o üründen kaç tane satman gerektiğini bulur.",
  mesai: "Aylık ücretten günlük ve saatlik ücreti, fazla mesaiyi bulur. Yaklaşık hesaptır; vergi, sigorta ve bordro kesintisi yoktur.",
  gunpay: "Aylık masraflarını yaz; dükkânı açtığın her güne, saate ve kestiğin her fişe düşen masrafı gösterir.",
  kredi: "Eşit taksitli kredinin aylık taksidini ve ödeme tablosunu çıkarır. Yaklaşık hesaptır; bankanın vereceği plan esastır.",
  stok: "Raftaki malı say, miktarını ve birim maliyetini yaz; eldeki malın toplam değerini bulur. Satış fiyatı istersen yazılır. Çizelge yazdırılır, Excel'e aktarılır.",
  liste: "Alış fiyatlarını alt alta yaz; hepsine aynı kârı koyup satış fiyatlarını çıkarır. Liste yazdırılır, Excel'e aktarılır, etiketlere eklenir."
});
Object.assign(HES_EK, { adetbas: "basabas adet masraf cikar kac tane", mesai: "maas yevmiye gunluk saatlik fazla mesai calisan eleman avans isci", gunpay: "kira gider gunluk pay saatlik fis masraf", kredi: "taksit faiz banka borc odeme plani", stok: "sayim envanter depo mal degeri cizelge", liste: "fiyat listesi toplu maliyet kar excel pdf", pos: "kart komisyon banka sabit ucret elime gecen", toptanci: "tedarikci fiyat karsilastir iskonto not" });
const OZEL7 = {
  stok: (p, h) => `${hust(p, h)}${p.v.u.map((u, i) => `<div class="urk">${ug(i, "a", (i + 1) + ". mal", "text", u.a)}<div class="ury">${ug(i, "n", "Miktar", "decimal", u.n)}${ug(i, "f", "Maliyeti (₺)", "decimal", u.f)}${ug(i, "s", "Satışı (₺)", "decimal", u.s)}</div></div>`).join("")}${p.v.u.length < 80 ? '<button class="bag" data-a="urunek">Bir kalem daha</button>' : ""}<div id="t_snc">${sonucCiz(p)}</div>`,
  liste: (p, h) => `${hust(p, h)}${[DAHIL("ad", "Alış fiyatları"), KDV, F("kar", "Kâr oranı (%)", { eksi: true }), { k: "us", ad: "Kâr neye göre", tur: "bol", l: [["m", "Alışın üstüne"], ["s", "Satışın içinden"]] }, { k: "yuv", ad: "Yuvarlama", tur: "sec", l: YUVAR }].map(a => alanCiz(a, p.v)).join("")}${p.v.u.map((u, i) => `<div class="ury">${ug(i, "a", (i + 1) + ". ürün", "text", u.a)}${ug(i, "f", "Alış (₺)", "decimal", u.f)}</div>`).join("")}${p.v.u.length < 80 ? '<button class="bag" data-a="urunek">Bir ürün daha</button>' : ""}<div id="t_snc">${sonucCiz(p)}</div>`
};

// ---- sonucu yazdır, tabloyu Excel'e aktar --------------------------------------------------------------------------------------
const tabloAd = t => t.ad || "Kâr oranına göre";
function sonucHtml(p) {
  const r = p.r, h = HESAP[p.t], tb = t => t ? `<h2>${kac(tabloAd(t))}</h2><table><tr>${t.bas.map(x => `<th>${kac(x)}</th>`).join("")}</tr>${t.sat.map(s => `<tr>${s.map(x => `<td>${kac(x)}</td>`).join("")}</tr>`).join("")}</table>` : "";
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${kac(h.ad)}</title><style>@page{size:A4;margin:14mm}body{font-family:Roboto,Arial,sans-serif;color:#000;font-size:11pt}h1{font-size:16pt;margin:0 0 2mm}h2{font-size:12pt;margin:6mm 0 2mm}.b{font-size:22pt;font-weight:700;margin:1mm 0 4mm}table{width:100%;border-collapse:collapse}th,td{border:.2mm solid #000;padding:1.4mm 1.8mm;text-align:right}th{background:#eee;font-size:9.5pt}td:first-child,th:first-child{text-align:left}p{margin:1mm 0}.d{margin-top:6mm;font-size:9pt}</style></head><body><h1>${kac(p.ad ? p.ad + " · " + h.ad : h.ad)}</h1><p>${kac(r.ad)}</p><p class="b">${kac(r.yazi || pr(r.tutar))}</p>${r.sat.length ? `<table>${r.sat.map(s => `<tr><td>${kac(s[0])}</td><td>${kac(s[1])}</td></tr>`).join("")}</table>` : ""}${tb(r.tablo)}${tb(r.tablo2)}${p.v.not ? `<p class="d">Not: ${kac(p.v.not)}</p>` : ""}<p class="d">${new Date().toLocaleDateString("tr-TR")} · Esnaf Hesap Makinesi${r.yaklasik ? " · Yaklaşık hesaptır." : ""}</p></body></html>`;
}
/** Hücre: sayı virgüllü yazılır, "1.250,50 ₺" yalın sayıya döner, yazı tırnaklanır. */
const csvHucre = x => typeof x === "number" ? String(yv(x, 4)).replace(".", ",") : /^-?[\d.]+(,\d+)?( ₺)?$/.test(String(x)) && sayiOku(String(x).replace(" ₺", "")) != null ? String(x).replace(" ₺", "").replace(/\./g, "") : '"' + String(x == null ? "" : x).replace(/"/g, '""') + '"';
const csvMetni = t => "\ufeff" + [t.bas.map(x => '"' + x + '"').join(";")].concat(t.sat.map(s => s.map(csvHucre).join(";"))).join("\r\n");
const sonucDok = p => { const h = HESAP[p.t]; if (!p.r || p.r.hata) return null; return h.dok ? h.dok(p) : p.r.tablo ? Object.assign({ ad: h.ad }, p.r.tablo) : null; };
/** Sonucun altındaki üçüncü düğme sırası ve hesaba özel düğmeler. */
function sonucEk(p) {
  const d = sonucDok(p); return `${yerelVar("yazdir") || d ? `<div class="cift alt2">${yerelVar("yazdir") ? '<button class="bag" data-a="hyazdir">Yazdır / PDF</button>' : ""}${d && yerelVar("disari") ? '<button class="bag" data-a="hcsv">Excel\'e aktar</button>' : ""}</div>` : ""}${p.t === "liste" && yerelVar("yazdir") ? '<button class="iki genis" data-a="letiket">Bu fiyatları raf etiketine ekle</button>' : ""}`;
}

// ---- makine: bellek -----------------------------------------------------------------------------------------------------------
const makinaDeger = () => M.i ? ifade(M.i.replace(/[+\-*/]+$/, "")) : 0;
const bellekSira = () => `<div class="bels"><button data-a="bellek" data-v="c" aria-label="Belleği sil">Bellek sil</button><button data-a="bellek" data-v="r" aria-label="Bellektekini getir">Bellek</button><button data-a="bellek" data-v="-" aria-label="Bellekten çıkar">Bellek −</button><button data-a="bellek" data-v="+" aria-label="Belleğe ekle">Bellek +</button></div>`;
const makinaFav = () => K.fav.length ? `<div class="mfav">${cipler("hesap", K.fav.filter(t => HESAP[t]).map(t => [t, HESAP[t].ad]), "", true)}</div>` : "";

// ---- veresiye defteri: kim ne kadar borçlu; yalnız bu telefonda ------------------------------------------------------------
const CARI_EN = 300, HAREKET_EN = 400;
const cariBakiye = k => yv(k.h.reduce((a, x) => a + x.t, 0));
/** Müşteride artı bakiye alacağındır, toptancıda borcundur. */
const bakiyeYaz = k => { const b = cariBakiye(k); return b === 0 ? "Hesap kapalı" : (k.tur === "t" ? b > 0 ? "Borcun " : "Alacağın " : b > 0 ? "Alacağın " : "Fazla ödemiş ") + pr(Math.abs(b)); };
function cariOzet(l) { let al = 0, bo = 0; for (const k of l) { const b = cariBakiye(k); if (k.tur === "t") { if (b > 0) bo += b; else al -= b; } else if (b > 0) al += b; else bo -= b; } return { al: yv(al), bo: yv(bo) }; }
/** Çok uzayan dökümün en eski yüz satırı tek “Devreden” satırına toplanır; bakiye değişmez. */
function cariBuda(k) { if (k.h.length <= HAREKET_EN) return; const e = k.h.slice(0, 100); k.h = [{ z: e[e.length - 1].z, t: yv(e.reduce((a, x) => a + x.t, 0)), n: "Devreden" }].concat(k.h.slice(100)); }
const cariBul = id => K.cari.find(k => k.id === id);
function cariS() {
  const l = K.cari.slice().sort((a, b) => (b.h.length ? b.h[b.h.length - 1].z : b.z) - (a.h.length ? a.h[a.h.length - 1].z : a.z)).filter(k => !S.cara || sade(k.ad).includes(sade(S.cara))), o = cariOzet(K.cari), tur = S.ctur || "m";
  return `${ust("Veresiye defteri")}<div class="alan"><span>Deftere kimi ekleyeceksin</span>${bolme("ctur", [["m", "Müşteri"], ["t", "Toptancı"]], tur)}</div><p class="not yrd">${tur === "t" ? "Toptancıdan mal aldıkça sen borçlanırsın, ödedikçe düşersin." : "Müşteri veresiye aldıkça sana borçlanır, ödedikçe düşersin."}</p><form id="g_cari"><label class="alan"><span>Adı</span><input id="f_cad" autocomplete="off" maxlength="40"></label><button class="iki genis">${ik("arti")}Deftere ekle</button></form>
  ${K.cari.length ? `<div class="snc"><small>Toplam alacağın</small><b>${pr(o.al)}</b><p><span>Toplam borcun</span><b>${pr(o.bo)}</b></p></div>${K.cari.length > 6 ? `<label class="ara">${ik("ara")}<input id="f_cara" value="${kac(S.cara || "")}" placeholder="Ad ara" autocomplete="off"></label>` : ""}<div class="grp" id="t_cari">${cariListe(l)}</div>` : bos("kalem", "Defter boş", "Veresiye verdiğin müşteriyi ya da borçlandığın toptancıyı ekle; yazdığın her tutar burada birikir.")}<p class="not">Burası kendi defterin. Yalnız bu telefonda durur, hiçbir yere gönderilmez. Yedek alırsan yedeğe girer.</p>`;
}
const cariListe = l => l.length ? l.map(k => `<div class="hz"><button data-a="cac" data-v="${kac(k.id)}"><span><b>${kac(k.ad)}</b><small>${k.tur === "t" ? "Toptancı" : "Müşteri"}${k.h.length ? " · son " + tarihYaz(k.h[k.h.length - 1].z) : ""}</small></span><em class="${cariBakiye(k) ? "" : "sol"}">${kac(bakiyeYaz(k))}</em></button></div>`).join("") : '<p class="not">Bulunamadı.</p>';
function kisiS(p) {
  const k = cariBul(p.id); if (!k) return `${ust("Veresiye defteri")}<p class="not">Bu kayıt silinmiş.</p>`; const b = cariBakiye(k), t = k.tur === "t";
  return `${ust(k.ad, yuv("cad", "kalem", "Adı değiştir") + yuv("csil", "cop", "Kişiyi sil"))}<div class="snc"><small>${t ? "Toptancı" : "Müşteri"}</small><b class="orta ${b > 0 ? "iyi" : ""}">${kac(bakiyeYaz(k))}</b></div>
  <div class="ikialan"><label class="alan"><span>Tutar (₺)</span><input id="f_ct" inputmode="decimal" autocomplete="off"></label><label class="alan"><span>Not (istersen)</span><input id="f_cn" autocomplete="off" maxlength="60"></label></div><div class="cift"><button class="ana" data-a="cyaz" data-v="1">${t ? "Mal aldım, borç yaz" : "Veresiye yaz"}</button><button class="iki" data-a="cyaz" data-v="-1">${t ? "Ödeme yaptım" : "Ödeme aldım"}</button></div>
  ${k.h.length ? `<div class="cift alt2"><button class="bag" data-a="cpay">Dökümü paylaş</button>${yerelVar("yazdir") ? '<button class="bag" data-a="cyazdir">Yazdır</button>' : ""}</div><h2 class="bs">Hareketler</h2><div class="grp">${k.h.map((x, i) => [x, i]).reverse().map(([x, i]) => `<div class="hz"><span class="chs"><b>${kac(hareketAd(k, x))}</b><small>${tarihYaz(x.z, true)}${x.n && x.n !== "Devreden" ? " · " + kac(x.n) : ""}</small></span><em>${x.t > 0 ? "+" : "−"}${pr(Math.abs(x.t))}</em><button class="yu" data-a="chsil" data-i="${i}" aria-label="Bu satırı sil">${ik("cop")}</button></div>`).join("")}</div>` : '<p class="not">Henüz bir şey yazılmadı. Tutarı yazıp alttaki düğmelerden birine bas.</p>'}`;
}
const hareketAd = (k, x) => x.n === "Devreden" ? "Devreden" : x.t > 0 ? k.tur === "t" ? "Mal aldım" : "Veresiye" : k.tur === "t" ? "Ödeme yaptım" : "Ödeme aldım";
const kisiMetni = k => [k.ad + " · " + (k.tur === "t" ? "toptancı" : "müşteri") + " dökümü"].concat(k.h.map(x => tarihYaz(x.z, true) + " · " + hareketAd(k, x) + (x.n && x.n !== "Devreden" ? " (" + x.n + ")" : "") + ": " + (x.t > 0 ? "+" : "−") + pr(Math.abs(x.t))), [bakiyeYaz(k)]).join("\n");
const kisiHtml = k => `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Döküm</title><style>@page{size:A4;margin:14mm}body{font-family:Roboto,Arial,sans-serif;color:#000;font-size:11pt}h1{font-size:16pt;margin:0 0 4mm}table{width:100%;border-collapse:collapse}th,td{border:.2mm solid #000;padding:1.4mm 1.8mm;text-align:left}th{background:#eee}td:last-child,th:last-child{text-align:right}p{margin:4mm 0 0;font-weight:700;font-size:13pt}</style></head><body><h1>${kac(k.ad)} · ${k.tur === "t" ? "toptancı" : "müşteri"} dökümü</h1><table><tr><th>Gün</th><th>İşlem</th><th>Not</th><th>Tutar</th></tr>${k.h.map(x => `<tr><td>${tarihYaz(x.z, true)}</td><td>${kac(hareketAd(k, x))}</td><td>${kac(x.n === "Devreden" ? "" : x.n || "")}</td><td>${x.t > 0 ? "+" : "−"}${pr(Math.abs(x.t))}</td></tr>`).join("")}</table><p>${kac(bakiyeYaz(k))}</p></body></html>`;

const EK7_EYLEM = {
  hyazdir: () => { const p = suan(); if (!p || !p.r || p.r.hata) return; if (yerel("yazdir", dosyaAdi(p.ad || HESAP[p.t].ad), sonucHtml(p)) === false) serit("Yazdırma ekranı açılamadı"); },
  hcsv: () => { const p = suan(), d = p && sonucDok(p); if (!d || !d.sat.length) return; serit(yerel("disari", dosyaAdi(p.ad || HESAP[p.t].ad) + " " + gunNo(Date.now()) + ".csv", "text/csv", csvMetni(d)) ? "İndirilenler klasörüne kaydedildi" : "Kaydedilemedi"); },
  letiket: () => { const p = suan(), l = HESAP.liste.satirlar(p.v); if (!Array.isArray(l) || !l.length) return; for (const x of l) { const f = sayi(x.s, 2).replace(/\./g, ""), i = K.etiket.findIndex(q => q.a === x.a); if (i >= 0) K.etiket[i] = Object.assign({}, K.etiket[i], { f }); else K.etiket.push({ a: x.a, f, n: 1, m: "", b: "", y: K.ety }); } kaydet(); serit(l.length + " etiket hazır", "Etiketlere git", () => sayfaAc("etiket")); },
  bellek: d => {
    const s = makinaDeger(); if (d.v === "c") { K.bellek = 0; } else if (d.v === "r") { if (!K.bellek) { serit("Bellek boş. Bir sayıyı Bellek + ile belleğe at."); return; } const m = String(K.bellek); if (/[+\-*/]$/.test(M.i) && !M.bitti) M.i += m; else { M.i = m; M.bitti = true; } }
    else { if (s == null) { serit("Önce hesabı düzelt"); return; } if (!s) { serit("Önce tutarı yaz"); return; } K.bellek = yv(K.bellek + (d.v === "+" ? s : -s), 6); M.bitti = true; if (/[+\-*/%]/.test(M.i.slice(1))) { const m = M.i.replace(/[+\-*/]+$/, ""); seritEkle(ifadeYaz(m), s); M.i = String(s); if (/e/.test(M.i)) M.i = ""; } }
    if (K.ayar.titre) yerel("titre", 12); kaydet(); ciz();
  },
  ctur: d => { S.cyaz = deger("f_cad"); S.ctur = d.v; ciz(); if ($("#f_cad")) $("#f_cad").value = S.cyaz || ""; },
  cac: d => { if (cariBul(d.v)) sayfaAc("kisi", { id: d.v }); },
  cyaz: d => { const k = cariBul(suan().id), m = deger("f_ct"), h = sayiHata(m, "Tutar", false), t = sayiOku(m); if (!k) return; if (h) { serit(h); return; } if (!(t > 0)) { serit("Önce tutarı yaz"); return; } k.h.push({ z: Date.now(), t: yv(t) * Number(d.v), n: deger("f_cn").trim().slice(0, 60) }); cariBuda(k); kaydet(); document.activeElement.blur(); ciz(); const n = okuNotu([m]); serit(n || "Yazıldı. " + bakiyeYaz(k)); },
  chsil: d => { const k = cariBul(suan().id); if (!k || !k.h[d.i]) return; const e = k.h.slice(); k.h.splice(d.i, 1); kaydet(); ciz(); serit("Satır silindi", "Geri al", () => { k.h = e; kaydet(); ciz(); }); },
  csil: () => { const k = cariBul(suan().id); if (!k) return; sor(`“${k.ad}” defterden silinsin mi?`, "Sil", () => { const e = K.cari; K.cari = K.cari.filter(x => x.id !== k.id); kaydet(); sayfaGeri(); serit("Silindi", "Geri al", () => { K.cari = e; kaydet(); ciz(); }); }, cariBakiye(k) ? "Bakiyesi var: " + bakiyeYaz(k) + ". Bütün hareketleri de silinir." : "Bütün hareketleri de silinir."); },
  cad: () => { const k = cariBul(suan().id); if (!k) return; pencere("cad", `<h2>Adı değiştir</h2><form id="g_cad">${alan("f_cyad", "Ad", k.ad, 'maxlength="40"')}<button class="ana genis">Kaydet</button></form>`); $("#f_cyad").focus(); },
  cpay: () => { const k = cariBul(suan().id); if (k) yerel("paylas", kisiMetni(k)); },
  cyazdir: () => { const k = cariBul(suan().id); if (k && yerel("yazdir", dosyaAdi(k.ad + " döküm"), kisiHtml(k)) === false) serit("Yazdırma ekranı açılamadı"); }
};
const EK7_GIRDI = { f_cara: x => { S.cara = x.value; $("#t_cari").innerHTML = cariListe(K.cari.filter(k => sade(k.ad).includes(sade(S.cara)))); } };
const EK7_GONDER = {
  g_cari: () => { const ad = deger("f_cad").trim().replace(/\s+/g, " "); if (!ad) { serit("Önce adını yaz"); return; } if (K.cari.some(k => sade(k.ad) === sade(ad))) { serit("Bu ad defterde var"); return; } if (K.cari.length >= CARI_EN) { serit("Defter doldu. Hesabı kapananları sil."); return; } const k = { id: "c" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), ad, tur: S.ctur === "t" ? "t" : "m", z: Date.now(), h: [] }; K.cari.push(k); kaydet(); sayfaAc("kisi", { id: k.id }); },
  g_cad: () => { const k = cariBul(suan().id), ad = deger("f_cyad").trim().replace(/\s+/g, " "); if (!k || !ad) { serit("Adı yaz"); return; } if (K.cari.some(q => q !== k && sade(q.ad) === sade(ad))) { serit("Bu ad defterde var"); return; } k.ad = ad; kaydet(); pencereKapat(); ciz(); }
};
/** Arayüz 7'nin eklediği kayıt alanları bozuksa düzeltir. */
function esnafDuzelt7() {
  const nes = x => x && typeof x === "object" && !Array.isArray(x), gor = {};
  K.bellek = typeof K.bellek === "number" && isFinite(K.bellek) ? K.bellek : 0;
  K.cari = (Array.isArray(K.cari) ? K.cari : []).filter(k => nes(k) && k.id != null && String(k.ad || "").trim() && !gor[k.id] && (gor[k.id] = 1)).slice(0, CARI_EN).map(k => ({ id: String(k.id), ad: String(k.ad).trim().slice(0, 40), tur: k.tur === "t" ? "t" : "m", z: Number(k.z) || Date.now(), h: (Array.isArray(k.h) ? k.h : []).filter(x => nes(x) && typeof x.t === "number" && isFinite(x.t) && x.t).map(x => ({ z: Number(x.z) || Date.now(), t: yv(x.t), n: String(x.n || "").slice(0, 60) })) }));
  for (const k of K.cari) cariBuda(k);
}
