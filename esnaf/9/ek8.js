"use strict";
/* Arayüz 8: nakliyeyi mala dağıtma, reçete ve karışım, ortalama vade, KDV tevkifatı, kira stopajı, üst üste zam, komisyonlu satış, dövizle alış, pay bölme;
   Hesaplar'da konu düğmeleri. Yalnız hesap; hiçbir oran uygulamada sabit gerçek sayılmaz, hepsi değiştirilebilir. */
const satirAd = (u, i, ne) => String(u.a || "").trim() || (i + 1) + ". " + ne;
HESAP.nakliye = { ad: "Nakliyeyi mala dağıt", alt: "Kargo ve masrafla gerçek tane maliyeti", i: "koli", ozel: "nakliye", ekalan: ["nk"], ekad: { nk: "Nakliye ve masraf" }, ilk: { pay: "t", nk: "", u: [{}, {}, {}] },
  satirlar(v) {
    const nk = sayiOku(v.nk) || 0, l = []; for (let i = 0; i < v.u.length; i++) { const u = v.u[i], n = sayiOku(u.n), f = sayiOku(u.f); if (!(n > 0) || !(f >= 0) || f == null) continue; l.push({ a: satirAd(u, i, "mal"), n, f, t: n * f }); }
    const top = l.reduce((a, x) => a + (v.pay === "n" ? x.n : x.t), 0); if (!l.length || !(top > 0)) return []; for (const x of l) { x.p = nk * (v.pay === "n" ? x.n : x.t) / top; x.g = (x.t + x.p) / x.n; } return l;
  },
  hesapla(v) {
    const l = this.satirlar(v), nk = sayiOku(v.nk); if (!l.length || !(nk > 0)) return null; const t = l.reduce((a, x) => a + x.t, 0);
    return { ad: "Hepsinin maliyeti", tutar: yv(t + nk), sat: [["Malların tutarı", pr(t)], ["Nakliye ve masraf", pr(nk)], ["Masraf malı ne kadar artırdı", yz(nk / t * 100)]], tablo: { ad: "Tanenin gerçek maliyeti", sik: true, bas: ["Mal", "Alış", "Masraf payı", "Gerçek"], sat: l.map(x => [x.a, pr(x.f), pr(x.p / x.n), pr(x.g)]) } };
  },
  dok(p) { return { ad: "Masraf dağıtımı", bas: ["Mal", "Miktar", "Alış", "Masraf payı (toplam)", "Gerçek tane maliyeti"], sat: this.satirlar(p.v).map(x => [x.a, x.n, x.f, yv(x.p), yv(x.g)]) }; } };
HESAP.recete = { ad: "Reçete ve karışım", alt: "Tost, tatlı, kuruyemiş karışımı kaça geliyor", i: "terazi", ozel: "recete", ekalan: ["por", "ek", "kar"], ekad: { por: "Kaç tane ya da porsiyon çıkıyor", ek: "Gaz, kutu, işçilik" }, ilk: { por: "1", ek: "", kar: "50", kdv: "10", yuv: "yok", u: [{}, {}, {}] },
  satirlar(v) { const l = []; for (let i = 0; i < v.u.length; i++) { const u = v.u[i], f = sayiOku(u.f), m = sayiOku(u.m), n = sayiOku(u.n); if (!(f >= 0) || f == null || !(m > 0) || !(n > 0)) continue; l.push({ a: satirAd(u, i, "malzeme"), f, m, n, t: f / m * n }); } return l; },
  hesapla(v) {
    const l = this.satirlar(v), p = sayiOku(v.por), e = sayiOku(v.ek) || 0, k = sayiOku(v.kar) || 0; if (!l.length) return null; if (!(p > 0)) return { hata: "Kaç tane ya da porsiyon çıktığını yaz" }; if (k <= -100) return { hata: "Kâr oranı −100'den büyük olmalı" };
    const mz = l.reduce((a, x) => a + x.t, 0), top = mz + e, b = top / p, s = yuvarla(b * (1 + k / 100) * kdvK(v), v.yuv), kr = s / kdvK(v) - b;
    return { ad: "Bir tanesinin maliyeti", tutar: yv(b), fiyat: s, sat: [["Malzeme", pr(mz)]].concat(e ? [["Gaz, kutu, işçilik", pr(e)]] : [], [["Hepsinin maliyeti", pr(top)], ["Satış fiyatı, KDV dahil", pr(s)], ["Tanede kârın", pr(kr)]]), tablo: { ad: "Malzemenin payı", bas: ["Malzeme", "Tutar", "Pay"], sat: l.map(x => [x.a, pr(x.t), yz(mz ? x.t / mz * 100 : 0)]) } };
  },
  dok(p) { return { ad: "Reçete", bas: ["Malzeme", "Paket fiyatı", "Pakette", "Kullanılan", "Tutar"], sat: this.satirlar(p.v).map(x => [x.a, x.f, x.m, x.n, yv(x.t)]) }; } };
HESAP.ortvade = { ad: "Ortalama vade", alt: "Birkaç çek ya da ödeme tek güne denk", i: "takvim", ozel: "ortvade", ekalan: ["f"], ekad: { f: "Aylık vade farkı" }, ilk: { f: "", u: [{}, {}, {}] },
  satirlar(v) { const l = []; for (let i = 0; i < v.u.length; i++) { const t = sayiOku(v.u[i].t), g = sayiOku(v.u[i].g); if (t > 0 && g >= 0 && g != null) l.push({ t, g, no: i + 1 }); } return l; },
  hesapla(v) {
    const l = this.satirlar(v), f = sayiOku(v.f); if (!l.length) return null; const top = l.reduce((a, x) => a + x.t, 0), o = l.reduce((a, x) => a + x.t * x.g, 0) / top, g = Math.round(o), d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + g);
    const s = [["Ödemelerin toplamı", pr(top)], ["Bugünden sayınca", tarihYaz(d.getTime(), true)]]; if (o % 1) s.push(["Tam değeri", sayi(o, 2) + " gün"]); if (f > 0) { const q = l.reduce((a, x) => a + x.t * f / 100 * x.g / 30, 0); s.push(["Bu vadenin farkı", pr(q)], ["Vade farkıyla toplam", pr(top + q)]); }
    return { ad: "Ortalama vade", yazi: sayi(g, 0) + " gün", tutar: g, sat: s, tablo: { ad: "Ödemeler", bas: ["Sıra", "Tutar", "Gün"], sat: l.map(x => [String(x.no), pr(x.t), sayi(x.g, 0)]) } };
  } };
HESAP.tevkifat = { ad: "KDV tevkifatı", alt: "Alıcının kestiği KDV ve ödenecek tutar", i: "yuzde", alan: [F("t", "Tutar (₺)"), DAHIL("ad"), KDV, { k: "pay", ad: "Alıcının keseceği pay", tur: "sec", l: ["2", "3", "4", "5", "7", "9", "10"].map(x => [x, x + "/10"]) }], ilk: { ad: "0", kdv: "20", pay: "5" },
  hesapla(v) {
    const t = sayiOku(v.t), p = Number(v.pay); if (!(t > 0)) return null; if (v.kdv === "0") return { hata: "KDV yoksa tevkifat da olmaz; KDV oranını seç" }; const h = yv(v.ad === "1" ? t / kdvK(v) : t), k = yv(h * Number(v.kdv) / 100), c = yv(k * p / 10);
    return { ad: "Alıcının ödeyeceği", tutar: yv(h + k - c), sat: [["KDV hariç tutar", pr(h)], ["Hesaplanan KDV", pr(k)], ["Alıcının kestiği KDV", pr(c)], ["Satıcının beyan ettiği KDV", pr(k - c)], ["Tevkifatsız toplam", pr(h + k)]], yaklasik: true };
  } };
HESAP.stopaj = { ad: "Kira stopajı", alt: "Netten brüte, brütten nete", i: "para", alan: [F("t", "Tutar (₺)"), { k: "yon", ad: "Bu tutar", tur: "bol", l: [["n", "Ele geçen (net)"], ["b", "Sözleşmedeki (brüt)"]] }, F("o", "Stopaj oranı (%)", { hat: true })], ilk: { yon: "n", o: "20" },
  hesapla(v) {
    const t = sayiOku(v.t), o = sayiOku(v.o); if (!(t > 0) || o == null) return null; if (o < 0 || o >= 100) return { hata: "Stopaj oranı 0 ile 100 arasında olmalı" }; const br = v.yon === "b" ? t : t / (1 - o / 100), st = br * o / 100;
    return { ad: v.yon === "b" ? "Mal sahibine ödenecek" : "Brüt kira", tutar: yv(v.yon === "b" ? br - st : br), sat: [["Brüt kira", pr(br)], ["Stopaj, vergi dairesine", pr(st)], ["Mal sahibine, net", pr(br - st)], ["Yılda ödenen stopaj", pr(st * 12)]], yaklasik: true };
  } };
HESAP.ustzam = { ad: "Üst üste zam", alt: "Aylık zamlar birikince yüzde kaç eder", i: "yukari", alan: [F("e", "İlk fiyat (₺, istersen)"), F("z", "Zamlar (10+5+3 gibi, indirimse −5)", { tur: "yazi" }), F("ay", "ya da her seferinde (%)", { eksi: true }), F("n", "Kaç kez (12 ay için 12)")], ilk: {},
  hesapla(v) {
    const e = sayiOku(v.e), m = String(v.z || "").trim(), a = sayiOku(v.ay), n = sayiOku(v.n); let l;
    if (m) { l = m.replace(/−/g, "-").replace(/\s*-\s*/g, "+-").split(/[+\s\/%]+/).filter(Boolean).map(sayiOku); if (l.some(x => x == null)) return { hata: "Zamları 10+5+3 gibi yaz" }; } else { if (a == null || n == null) return null; if (!(n >= 1) || n % 1 || n > 120) return { hata: "Kaç kez olduğunu 1 ile 120 arasında tam sayı yaz" }; l = Array.from({ length: n }, () => a); }
    if (!l.length) return null; if (l.some(x => x <= -100 || x > 1000)) return { hata: "Her zam −100 ile 1000 arasında olmalı" }; const c = l.reduce((q, x) => q * (1 + x / 100), 1), d = l.reduce((q, x) => q + x, 0), s = [["Düz toplasan", yz(d)], ["Kaç kez", sayi(l.length, 0)]]; if (e > 0) s.unshift(["Yeni fiyat", pr(e * c)], ["Aradaki fark", pr(e * c - e)]);
    s.push(["Eskiye dönmek için", (c >= 1 ? "indirim " : "zam ") + yz(Math.abs(1 / c - 1) * 100)]); let q = e > 0 ? e : 100; return { ad: c >= 1 ? "Toplam zam" : "Toplam indirim", yazi: yz(Math.abs(c - 1) * 100), tutar: yv(e > 0 ? e * c : 0), sat: s, tablo: l.length < 2 ? undefined : { ad: e > 0 ? "Adım adım fiyat" : "100 ₺ olsaydı", bas: ["Sıra", "Zam", "Fiyat"], sat: l.map((x, i) => { q *= 1 + x / 100; return [String(i + 1), yz(x), pr(q)]; }) } };
  } };
HESAP.sanal = { ad: "Komisyonlu satış", alt: "Site ya da aracı keserse kaça satmalı", i: "etiket", alan: [F("alis", "Alış fiyatı (₺)"), DAHIL("ad"), KDV, F("k", "Komisyon (satışın %'si)", { hat: true }), F("kg", "Kargo ve paket (₺, istersen)", { hat: true }), F("sb", "Sabit hizmet bedeli (₺, istersen)", { hat: true }), F("kar", "Kâr oranı (alışın %'si)"), F("s", "Rakibin fiyatı (₺, istersen)")], ilk: { ad: "1", kdv: "10", kar: "25" },
  hesapla(v) {
    const a = sayiOku(v.alis), k = sayiOku(v.k), kr = sayiOku(v.kar), g = (sayiOku(v.kg) || 0) + (sayiOku(v.sb) || 0), r = sayiOku(v.s); if (!(a > 0) || k == null || kr == null) return null; const pay = 1 / kdvK(v) - k / 100; if (pay <= 1e-9) return { hata: "Bu komisyonla fiyat ne olursa olsun kâr kalmaz" };
    const net = a / (v.ad === "1" ? kdvK(v) : 1), kal = s => s * pay - g - net, s = yv((net * (1 + kr / 100) + g) / pay), en = (net + g) / pay, l = [["Komisyon", pr(s * k / 100)]]; if (g) l.push(["Kargo ve sabit bedel", pr(g)]); l.push(["KDV'si", pr(s - s / kdvK(v))], ["Alışın, KDV hariç", pr(net)], ["Sana kalan kâr", pr(kal(s))], ["Zarar etmeyeceğin en düşük fiyat", pr(Math.ceil(en * 100 - 1e-6) / 100)]);
    if (r > 0) { const q = kal(r); l.push([q >= 0 ? "Rakibin fiyatına satsan kârın" : "Rakibin fiyatına satsan zararın", pr(Math.abs(q))]); } return { ad: "Satış fiyatı, KDV dahil", tutar: s, fiyat: s, sat: l, yaklasik: true };
  } };
HESAP.doviz = { ad: "Dövizle alış", alt: "Kurdan lira maliyeti, kur değişirse", i: "para", alan: [F("d", "Döviz fiyatı"), F("kur", "Kur (1 döviz kaç ₺)", { hat: true }), F("ms", "Nakliye, gümrük gibi masraf (%, istersen)", { hat: true }), F("n", "Adet (istersen)"), F("k2", "Kur şu olursa (istersen)")], ilk: {},
  hesapla(v) {
    const d = sayiOku(v.d), k = sayiOku(v.kur), m = sayiOku(v.ms) || 0, n = sayiOku(v.n) || 1, k2 = sayiOku(v.k2); if (!(d > 0) || !(k > 0)) return null; const t = d * k * (1 + m / 100), l = [["Yalnız mal", pr(d * k)]]; if (m) l.push(["Masraf", pr(t - d * k)]); if (n !== 1) l.push([sayi(n, 3) + " tanesi", pr(t * n)]);
    if (k2 > 0) { const q = d * k2 * (1 + m / 100); l.push(["Kur " + sayi(k2, 4) + " olursa", pr(q)], ["Maliyet değişimi", (q >= t ? "+" : "−") + yz(Math.abs(k2 / k - 1) * 100)]); } l.push(["Kur 1 ₺ artarsa tanede", "+" + pr(d * (1 + m / 100))]); return { ad: "Tanesinin maliyeti", tutar: yv(t), sat: l };
  } };
/** Tutarı paylara böler; kuruş artığı en büyük küsurdan başlayarak dağıtılır, toplam hep tutar. */
function payBol(t, l) { const k = Math.round(t * 100), top = l.reduce((a, x) => a + x, 0), h = l.map(x => k * x / top), r = h.map(x => Math.floor(x + 1e-9)); let a = k - r.reduce((q, x) => q + x, 0); const s = h.map((x, i) => [x - r[i], i]).sort((p, q) => q[0] - p[0] || p[1] - q[1]); for (let i = 0; a > 0; i++, a--) r[s[i % s.length][1]]++; return r.map(x => x / 100); }
HESAP.ortak = { ad: "Paylara böl", alt: "Ortaklar arasında 2+1+1 gibi", i: "para", alan: [F("t", "Bölünecek tutar (₺)"), F("m", "Önce düşülecek masraf (₺, istersen)"), F("p", "Paylar (2+1+1 ya da 50+30+20)", { tur: "yazi" })], ilk: {},
  hesapla(v) {
    const t = sayiOku(v.t), m = sayiOku(v.m) || 0, p = String(v.p || "").trim(); if (!(t > 0) || !p) return null; const l = p.split(/[+\s\/%]+/).filter(Boolean).map(sayiOku); if (l.length < 2 || l.length > 20 || l.some(x => !(x > 0))) return { hata: "Payları 2+1+1 gibi, en az iki pay yaz" }; const n = yv(t - m); if (n <= 0) return { hata: "Masraf tutardan çok; bölünecek bir şey kalmıyor" };
    const top = l.reduce((a, x) => a + x, 0), r = payBol(n, l); return { ad: "Bölünen tutar", tutar: n, sat: r.map((x, i) => [(i + 1) + ". pay (" + yz(l[i] / top * 100) + ")", pr(x)]) };
  } };
SATIR_AD.g = "gün";
Object.assign(HES_YARDIM, {
  nakliye: "Birkaç mal aynı kargoyla geldiyse nakliyeyi mallara dağıtır; her tanenin gerçek maliyetini gösterir.",
  recete: "Malzemeyi aldığın paketin fiyatını, pakette ne kadar olduğunu ve ne kadar kullandığını aynı birimle (gram, ml, adet) yaz. Malzeme fiyatlarını KDV hariç yaz.",
  ortvade: "Farklı günlerdeki ödemelerin tutara göre ortalama gününü bulur. Bugün ödenen için gün yerine 0 yaz.",
  tevkifat: "Tevkifatlı faturada alıcının keseceği KDV'yi ve sana ödeyeceği tutarı bulur. Hangi işte hangi pay olduğunu muhasebecine sor.",
  stopaj: "Dükkân kirasında ele geçen tutarla sözleşmedeki tutarı birbirine çevirir. Oranı kendin değiştirebilirsin; güncelini muhasebecine sor.",
  ustzam: "Art arda gelen zamlar düz toplanmaz, birbirinin üstüne biner. 10+10 aslında %21 eder.",
  sanal: "Satıştan yüzde kesen bir site ya da aracıyla satarken istediğin kâr kalsın diye fiyatı bulur. Komisyon ve kargoyu KDV dahil yaz; onların KDV'sini indirmediği için gerçek kârın biraz daha yüksek çıkabilir.",
  doviz: "Dövizle aldığın malın lira maliyetini bulur. Kuru kendin yazarsın, internetten alınmaz.",
  ortak: "Bir tutarı paylara göre böler. Kuruşlar kaybolmaz, payların toplamı tutarı verir."
});
Object.assign(HES_EK, { nakliye: "kargo masraf dagit gercek maliyet gider pay", recete: "yemek tatli tost karisim malzeme porsiyon pacal harman kuruyemis", ortvade: "cek senet agirlikli gun odeme", tevkifat: "kdv kesinti fatura alici vergi", stopaj: "kira brut net vergi mal sahibi", ustzam: "bilesik enflasyon birikmis yillik aylik artis", sanal: "internet pazar yeri site komisyon kargo aracı", doviz: "dolar euro avro kur ithal gumruk", ortak: "ortaklik bol pay kar dagit" });
const OZEL8 = {
  nakliye: (p, h) => `${hust(p, h)}${alanCiz(F("nk", "Nakliye ve masraf (₺)"), p.v)}<div class="alan"><span>Neye göre dağıtılsın</span>${bolme("hbol", [["t", "Tutarına göre"], ["n", "Adedine göre"]], p.v.pay).replace(/data-a="hbol"/g, 'data-a="hbol" data-k="pay"')}</div>${p.v.u.map((u, i) => `<div class="urk">${ug(i, "a", (i + 1) + ". mal", "text", u.a)}<div class="ury">${ug(i, "n", "Adet", "decimal", u.n)}${ug(i, "f", "Tanesi (₺)", "decimal", u.f)}</div></div>`).join("")}${p.v.u.length < 40 ? '<button class="bag" data-a="urunek">Bir mal daha</button>' : ""}<div id="t_snc">${sonucCiz(p)}</div>`,
  recete: (p, h) => `${hust(p, h)}${p.v.u.map((u, i) => `<div class="urk">${ug(i, "a", (i + 1) + ". malzeme", "text", u.a)}<div class="ury">${ug(i, "f", "Paketi (₺)", "decimal", u.f)}${ug(i, "m", "Pakette", "decimal", u.m)}${ug(i, "n", "Kullanılan", "decimal", u.n)}</div></div>`).join("")}${p.v.u.length < 40 ? '<button class="bag" data-a="urunek">Bir malzeme daha</button>' : ""}<div class="ikialan">${alanCiz(F("por", "Kaç tane çıkıyor"), p.v)}${alanCiz(F("ek", "Gaz, kutu, işçilik (₺)"), p.v)}</div>${[F("kar", "Kâr oranı (%)"), KDV, { k: "yuv", ad: "Yuvarlama", tur: "sec", l: YUVAR }].map(a => alanCiz(a, p.v)).join("")}<div id="t_snc">${sonucCiz(p)}</div>`,
  ortvade: (p, h) => `${hust(p, h)}${p.v.u.map((u, i) => `<div class="ury">${ug(i, "t", (i + 1) + ". ödeme (₺)", "decimal", u.t)}${ug(i, "g", "Kaç gün sonra", "numeric", u.g)}</div>`).join("")}${p.v.u.length < 40 ? '<button class="bag" data-a="urunek">Bir ödeme daha</button>' : ""}${alanCiz(F("f", "Aylık vade farkı (%, istersen)"), p.v)}<div id="t_snc">${sonucCiz(p)}</div>`
};

// ---- Hesaplar'da konu düğmeleri ----------------------------------------------------------------------------------------------------
const HES_GRUP = { fiyat: ["Fiyat", ["satis", "kar", "koli", "liste", "zam", "ustzam", "indirim", "kampanya", "sanal", "tarti", "hangi"]], maliyet: ["Maliyet", ["nakliye", "recete", "fire", "ortalama", "toptanci", "iskonto", "doviz", "stok"]], odeme: ["Ödeme", ["pos", "ustu", "vade", "ortvade", "kredi", "kasa", "ortak"]], vergi: ["Vergi", ["kdv", "fatura", "tevkifat", "stopaj"]], gider: ["Gider", ["gunpay", "basabas", "adetbas", "mesai", "yuzde"]] };
const hesapGrupta = t => !S.hgr || S.hara || HES_GRUP[S.hgr][1].includes(t);
const hesapGruplar = () => S.hara ? "" : cipler("hgrup", [["", "Hepsi"]].concat(Object.keys(HES_GRUP).map(k => [k, HES_GRUP[k][0]])), S.hgr || "", true);
const EK8_EYLEM = { hgrup: d => { S.hgr = HES_GRUP[d.v] ? d.v : ""; $("#t_hesl").innerHTML = hesapKutular(); } };
