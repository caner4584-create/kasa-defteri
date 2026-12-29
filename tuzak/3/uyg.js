"use strict";
const ARAYUZ = 3;
const DURUM = {
  kirmizi: ["dikkat", "Tuzak olabilir, dokunma", "Bağlantıyı açma, bilgi verme, para gönderme."],
  sari: ["dikkat", "Dikkatli ol", "Şüpheli işaretler var. Mesajdaki bağlantı yerine kurumun uygulamasını kendin aç."],
  yesil: ["tamam", "Adres resmî görünüyor", "Bağlantı bilinen resmî adrese gidiyor. Yine de şifreni ya da gelen kodu kimseye söyleme."],
  gri: ["bilgi", "Tuzak işareti bulamadım", "Bu, güvenli demek değil. Yeni kurulan sahte siteler listelere geç girer. Göndereni tanımıyorsan açma."]
};
const kisalt = (s, n) => { s = String(s).replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const binli = n => Number(n || 0).toLocaleString("tr-TR");
function listeBul(ad) { if (!(ad in S.onb)) { const y = cozJ(yerel("listede", JSON.stringify([ad])), null); if (!y) return ""; S.onb[ad] = y[ad] || ""; } return S.onb[ad]; }
const listeB = () => cozJ(yerel("listeBilgi"), {});
/** Mesajı denetler, sonucu gösterir. kayit: geçmişe yazılsın mı. */
function bak(metin, yazma) {
  metin = String(metin || "").trim(); if (!metin) { serit("Önce mesajı ya da bağlantıyı yapıştır"); return; }
  S.onb = {}; const y = denetle(metin, listeBul); y.metin = metin; S.son = y; S.kalkan = null; if (yazma) { const h = K.gecmis.find(x => x.m === metin); if (h && h.d !== y.d) { h.d = y.d; kaydet(); } }       // kurallar ya da liste yenilenmiş olabilir
  if (!yazma && K.ayar.gecmis !== false) { K.gecmis = [{ z: Date.now(), d: y.d, m: metin.slice(0, 2000) }].concat(K.gecmis.filter(x => x.m !== metin.slice(0, 2000))).slice(0, 100); kaydet(); }
  if (S.pencere) pencereKapat(); if (ustSayfa() && ustSayfa().ad === "sonuc") { $("#ekran").scrollTop = 0; ciz(); } else sayfaAc("sonuc"); kalkanSor();
}
function kalkanSor() { const l = S.son.ad.filter(x => x.d === "kirmizi" || x.d === "sari"); if (l.length) yerel("kalkanSor", l[0].ham_konak); }
const nedenS = (g, b, c) => `<div class="ned a${Math.min(3, g)}">${ik(g >= 2 ? "dikkat" : g === 0 ? "tamam" : "bilgi")}<span><b>${kac(b)}</b><small>${kac(c)}</small></span></div>`;
function bagKart(x, i) {
  const g = x.gercek, kisa = x.kisa && !g;
  return `<div class="bagk ${x.d}">${adresYaz(x)}<small class="tamad secilir">${kac(kisalt(x.tam, 160))}</small>${x.neden.length ? x.neden.map(n => nedenS(n[0], n[1], n[2])).join("") : nedenS(1, "Resmî listede yok", "Bu, güvenli olduğu anlamına gelmez.")}
  ${kisa ? S.cozen === i ? '<p class="not">Soruluyor…</p>' : `<button class="iki genis" data-a="kisasor" data-v="${i}">Gerçek adresini öğren</button>` : ""}${x.kisaHata ? `<p class="not uyari">${kac(x.kisaHata)}</p>` : ""}</div>${g ? `<p class="not">Aslında buraya gidiyor:</p>${bagKart(g, -1)}` : ""}`;
}
function sonucS() {
  const y = S.son; if (!y) return ust("Sonuç") + bos("bilgi", "Denetlenen mesaj yok", ""); const listeli = y.ad.some(x => (x.gercek || x).neden.some(n => n[0] === 9)), d = DURUM[y.d], k = S.kalkan;
  const bas = listeli ? "Bu bir tuzak, açma" : d[1], alt = listeli ? "Adres, resmî zararlı adres listesinde." : y.d === "gri" && !y.ad.length ? "Mesajda bağlantı yok, bilinen bir kandırma kalıbı da göremedim. Bu, güvenli demek değil: para ya da bilgi isteniyorsa kişiyi bildiğin numaradan ara." : d[2];
  return ust("Sonuç", yuv("uyar", "paylas", "Yakınlarını uyar")) + `<div class="durum ${y.d}" role="status">${ik(d[0])}<div><h2>${kac(bas)}</h2><p>${kac(alt)}</p></div></div>
  ${y.d === "gri" && istekVar(y.metin) ? `<div class="kart sorkart"><b>Para ya da bilgi isteniyor mu?</b><p>Yeni yazılmış tuzakların çoğunu kurallar tanımaz. Öyleyse göndermeden önce kişiyi bildiğin numaradan ara ya da bir yakınına sor.</p></div>` : ""}
  ${y.m.length ? `<h2 class="bs">Mesajda gördüklerim</h2><div class="kart">${y.m.map(x => nedenS(x.g, x.ad, x.not)).join("")}</div>` : ""}
  ${y.ad.length ? `<h2 class="bs">${y.ad.length > 1 ? "Bağlantılar" : "Bağlantı"}</h2>${y.ad.map(bagKart).join("")}` : ""}
  ${icindeS(y.metin)}
  ${k ? k.sor && k.sor.engel ? `<div class="grp">${satir("kalkanac", "kalkan", "Tatlı Kalkan bu siteyi engelliyor", k.durum && k.durum.acik === false ? "Ama Kalkan şu an kapalı. Açmak için dokun" : "Yanlışlıkla dokunsan da açılmaz")}</div>` : `<div class="grp">${satir(k.kurulu ? "kalkanac" : "sayfa", "kalkan", k.kurulu ? "Tatlı Kalkan" : "Tatlı Kalkan'la birlikte", k.kurulu ? "“Sahte siteler” listesi açıksa resmî listedeki siteler telefonda hiç açılmaz" : "Kuruluysa resmî listedeki siteler hiç açılmaz", 'data-v="kalkanbilgi"')}</div>` : ""}
  <h2 class="bs">Ne yapayım?</h2><div class="grp">${satir("sayfa", "kisi", "Yakınıma sor", "Mesajı ve sonucu hazır yazıyla gönder", 'data-v="sor"')}${y.d === "kirmizi" || y.d === "sari" ? satir("uyar", "paylas", "Yakınlarını uyar", "Bağlantı tıklanamaz biçimde yazılır") : ""}${satir("neyap", "yardim", "Çoktan tıkladım ya da bilgi verdim", "Şimdi yapılacaklar")}${y.d === "kirmizi" || y.d === "sari" ? satir("olaymesaj", "dosya", "Olay kaydı aç", "Bankaya ya da polise anlatmak için, mesajla dolu gelir") : ""}${satir("bildir", "bayrak", "Siber Güvenlik Başkanlığı'na bildir", "Kurumun sitesi açılır")}</div>
  <h2 class="bs">Denetlenen mesaj</h2>${isaretliS(y)}`;
}
function anaS() {
  const b = listeB(), l = K.gecmis.slice(0, 3);
  return ust("Tuzak Avcısı") + guncelKart() + `<div class="giris"><label class="alan"><span>Şüphelendiğin mesajı ya da bağlantıyı yapıştır</span><textarea id="f_m" rows="5" maxlength="20000" placeholder="Örnek: Kargonuz teslim edilemedi…">${kac(S.metin || "")}</textarea></label>
  <button class="ana" data-a="denetle">${ik("ara")}Denetle</button><div class="cift"><button class="iki" data-a="pano">${ik("kopya")}Panodan al</button><button class="iki" data-a="temizle">Temizle</button></div></div>
  <div class="dort"><button class="kz" data-a="sayfa" data-v="ariyor">${ik("telefon")}Dolandırıcı arıyor</button>${YENIK ? `<button data-a="qr">${ik("qr")}QR denetle</button>` : `<button data-a="sayfa" data-v="yakin">${ik("kisi")}Yakınlarım</button>`}<button data-a="sayfa" data-v="kapora">${ik("canta")}Kapora denetimi</button><button data-a="sayfa" data-v="tuzaklar">${ik("kitap")}Tuzaklar rehberi</button></div>
  <p class="lst">${ik("bilgi")}<span>WhatsApp ya da SMS'te mesaja uzun bas, Paylaş'a dokun ve Tuzak Avcısı'nı seç.</span></p>
  ${l.length ? `<h2 class="bs">Son denetlenenler</h2><div class="grp">${l.map(gecSat).join("")}</div>` : ""}
  ${aracGrp()}<h2 class="bs">Kendini dene</h2><div class="grp">${satir("sinav", "yildiz", "Tuzak mı, gerçek mi?", K.enIyi ? "En iyi sonucun " + K.enIyi + " / " + SORU + ". Her seferinde başka sorular" : SORU + " örnek mesaj, ailece deneyin")}</div>
  <p class="lst">${ik("liste")}<span>${b.sayi ? `Telefonda ${binli(b.sayi)} zararlı adres var. Liste tarihi ${tarihYaz(b.z, true)}.` : "Zararlı adres listesi açılıyor…"} Denetleme telefonda yapılır, mesajın hiçbir yere gönderilmez.</span></p>`;
}
const gecSat = x => `<button class="sat gec" data-a="gec" data-v="${x.z}"><span class="isk ${x.d}"></span><span><b>${kac(kisalt(x.m, 120))}</b><small>${kac({ kirmizi: "Tuzak olabilir", sari: "Dikkat", yesil: "Resmî adres", gri: "İşaret bulunamadı" }[x.d] || "")} · ${tarihYaz(x.z)} ${saatYaz(x.z)}</small></span></button>`;
function gecmisS() { return ust("Geçmiş", K.gecmis.length ? yuv("gecsil", "cop", "Geçmişi sil") : "") + (K.gecmis.length ? `${gecAraS()}<div id="t_gec">${gecListe()}</div><p class="dip">Son 100 mesaj yalnız bu telefonda durur.</p>` : bos("saat", "Henüz bir şey denetlemedin", K.ayar.gecmis === false ? "Geçmiş kapalı. Ayarlar'dan açabilirsin." : "Denetlediğin mesajlar burada durur.")); }
function yardimS() { return ust("Ne yapmalı?") + `<div class="grp">${satir("sayfa", "telefon", "Şu an dolandırıcı arıyor", "Kocaman yazılı üç adım", 'data-v="ariyor"')}${satir("sayfa", "kitap", "Tuzaklar rehberi", REH.length + " yöntem, nasıl anlaşılır", 'data-v="tuzaklar"')}</div><h2 class="bs">Başıma geldi</h2><div class="grp">${NEYAP.map(x => satir("sayfa", x[0] === "genel" ? "bilgi" : "dikkat", x[1], "", `data-v="adim" data-p='${JSON.stringify({ k: x[0] })}'`)).join("")}</div><h2 class="bs">Hızlı arama</h2><div class="grp">${satir("ara112", "telefon", "112 Acil", "Dolandırıldıysan polis için de bu numara")}</div><p class="dip">Bankanı, kartının arkasındaki numaradan ara. İnternette arayıp bulduğun numara sahte olabilir.</p>`; }
const adimS = p => { const x = NEYAP.find(y => y[0] === p.k) || NEYAP[0]; return ust(x[1]) + `<div class="kart"><ol class="yap">${x[2].map(y => `<li>${kac(y)}</li>`).join("")}</ol></div>`; };
function ayarS() {
  const b = listeB(), k = S.kalkanD;
  return ust("Ayarlar") + guncelKart() + `<h2 class="bs">Zararlı adres listesi</h2><div class="grp">${satir("listeyenile", "yenile", b.iniyor ? "Liste yenileniyor…" : "Listeyi şimdi yenile", `${binli(b.sayi)} adres · ${b.z ? tarihYaz(b.z, true) : ""}`)}</div>${b.hata ? `<p class="not uyari">${kac(b.hata)}</p>` : ""}
  <h2 class="bs">Birlikte çalışanlar</h2><div class="grp">${k && k.kurulu ? satir("kalkanac", "kalkan", "Tatlı Kalkan", "“Sahte siteler” listesiyle bu adresler telefonda hiç açılmaz") : satir("sayfa", "kalkan", "Tatlı Kalkan", "Kuruluysa resmî listedeki siteler hiç açılmaz", 'data-v="kalkanbilgi"')}</div>
  <h2 class="bs">Yakınlar</h2><div class="grp">${satir("sayfa", "kisi", "Yakınlarım", K.yakin.length ? K.yakin.map(x => x.ad).join(", ") : "Zor anda ulaşacağın kişiler", 'data-v="yakin"')}</div><h2 class="bs">Gizlilik</h2><div class="grp">${anahtar("a_gecmis", "Geçmişi sakla", "Yalnız bu telefonda", K.ayar.gecmis !== false)}${satir("sayfa", "bilgi", "Hangi bilgi nereye gidiyor?", "", 'data-v="gizlilik"')}</div>` + temelAyarlar() + `<p class="dip">Zararlı adresler: Siber Güvenlik Başkanlığı (siberguvenlik.gov.tr) açık listesi.<br>Bu uygulama resmî bir kurum uygulaması değildir.</p>`;
}
const gizlilikS = () => ust("Hangi bilgi nereye gidiyor?") + `<div class="kart"><ul class="mad"><li><b>Mesajın hiçbir yere gitmez.</b> Denetleme bütünüyle telefonda yapılır.</li><li>Uygulama günde bir, güncelleme adresimizden (GitHub) zararlı adres listesinin yenisini indirir. Yalnız indirir, bir şey göndermez.</li><li>“Gerçek adresini öğren”e dokunursan yalnız kısaltma sitesine (örneğin bit.ly) o bağlantı sorulur. Bağlantının gittiği siteye istek atılmaz.</li><li>“Yakınıma sor” ve paylaş düğmeleri yazıyı yalnız hazırlar. Göndermeyi sen yaparsın.</li><li><b>Kamera yalnız QR sayfası açıkken çalışır.</b> Görüntü kaydedilmez, kod telefonda okunur.</li><li>Seçtiğin yakınlar ve IBAN denetimi telefonda kalır. Uygulama rehberini okuyamaz.</li><li>Uygulama SMS'lerini, bildirimlerini ve öbür uygulamaları okuyamaz. Yalnız senin yapıştırdığın ya da paylaştığın mesajı görür.</li></ul></div>`;
const kalkanS = () => ust("Tatlı Kalkan") + `<div class="kart"><p>Tuzak Avcısı sen sorunca denetler. Tatlı Kalkan 1.6 ve sonrası aynı resmî listeyi kullanıp bu siteleri telefonda hiç açtırmaz.</p><p class="not">Kalkan'ı kurup açtıktan sonra Engel listeleri sayfasında “Sahte siteler”in açık olduğuna bak.</p></div>`;
// ---- alıştırma --------------------------------------------------------------------------------------------------------------
function sinavS() {
  const v = S.sinav, n = v.sira.length; if (v.i >= n) return ust("Bitti") + `<div class="durum ${v.d >= n - 1 ? "yesil" : v.d > n / 2 ? "sari" : "kirmizi"}">${ik("yildiz")}<div><h2>${v.d} / ${n} doğru</h2><p>${v.d >= n - 1 ? "Seni kandırmak zor." : "Yanıldıklarını bir daha oku, tuzaklar hep aynı kalıpları kullanır."}</p></div></div><button class="ana genis" data-a="sinav">Yeniden dene</button>`;
  const x = SINAV[v.sira[v.i]], c = v.c; return ust(`${v.i + 1} / ${n}`) + `<div class="msj">${kac(x[0])}</div>${c == null ? `<div class="cift"><button class="iki" data-a="snv" data-v="0">Gerçek</button><button class="ana" data-a="snv" data-v="1">Tuzak</button></div>` : `<div class="durum ${c === x[1] ? "yesil" : "kirmizi"}" role="status">${ik(c === x[1] ? "tamam" : "kapat")}<div><h2>${c === x[1] ? "Doğru" : "Yanlış"}, ${x[1] ? "bu bir tuzak" : "bu olağan bir mesaj"}</h2><p>${kac(x[2])}</p></div></div><button class="ana genis" data-a="snvileri">${v.i + 1 < n ? "Sıradaki" : "Sonucu gör"}</button>`}`;
}
const SORU = 10;
/** Mesajda para ya da bilgiyle birlikte bir istek geçiyor mu: işaret bulunmayan sonuçta uyarıyı büyütmek için. */
const istekVar = m => { const s = sozYap(m); return PARCA.iste.test(s) && (PARCA.para.test(s) || PARCA.bilgi.test(s)); };
/** Sonuçtaki önemli nedenlerin adları. */
const nedenler = y => Array.from(new Set([].concat(...y.ad.map(x => (x.gercek || x).neden)).filter(x => x[0] >= 2).map(x => x[1]).concat(y.m.filter(x => x.g >= 2).map(x => x.ad)))).slice(0, 4);
/** Bağlantıyı tıklanamaz yapar: ornek[.]com */
const kir = s => { for (const x of baglantilar(s)) s = s.split(x).join(x.replace(/^http/i, "hxxp").replace(/\./g, "[.]")); return s; };
function uyariMetni(y) { const n = nedenler(y); return `DİKKAT: Şöyle bir mesaj dolaşıyor${y.d === "kirmizi" ? ", tuzak olabilir" : ", şüpheli"}. Bağlantıya dokunmayın, bilgi vermeyin.\n\n“${kir(kisalt(y.metin, 400))}”${n.length ? "\n\nNeden: " + n.join(", ") + "." : ""}\n\nTuzak Avcısı ile denetlendi.`; }

window.kisaGeldi = (no, durum, adres) => {
  const x = S.son && S.son.ad[no]; if (!x || S.kisaNo !== S.son) return; S.cozen = -1;
  if (durum === "tamam") { const g = adresDenetle(adres, listeBul); if (g) { x.gercek = g; const y = topla(S.son.ad.map(a => a.gercek ? a.gercek : a), S.son.m, S.son.metin); S.son.d = y.d; S.son.m = y.m; const h = K.gecmis.find(a => a.m === S.son.metin.slice(0, 2000)); if (h) { h.d = y.d; kaydet(); } kalkanSor(); } else x.kisaHata = "Gelen adres okunamadı: " + kisalt(adres, 120); }
  else x.kisaHata = { yok: "Kısaltma sitesi bu bağlantıyı tanımıyor. Kaldırılmış olabilir, bu da şüpheli bir işaret.", gizli: "Kısaltma sitesi gerçek adresi söylemedi. Açmaman daha doğru.", ag: "Kısaltma sitesine ulaşılamadı. İnternetini denetle.", olmaz: "Bu bağlantı kısaltma sitesinden değil." }[durum] || "Öğrenilemedi.";
  if (ustSayfa() && ustSayfa().ad === "sonuc") ciz();
};
window.kalkanGeldi = (ad, y) => { S.kalkanD = y; if (S.son && S.son.ad.some(x => x.ham_konak === ad || x.gercek && x.gercek.ham_konak === ad)) S.kalkan = y; const u = ustSayfa(); if (u ? u.ad === "sonuc" && ad : S.sekme === "ayar" && !ad) ciz(); };
window.listeGeldi = () => { S.onb = {}; if (!S.pencere && !yaziyor() && !S.yol.length && (S.sekme === "ana" || S.sekme === "ayar")) ciz(); };

Tatli.baslat({
  id: "tuzak", ad: "Tuzak Avcısı", varsayilan: { gecmis: [], enIyi: 0, yakin: [], guven: {}, olaylar: [], ayar: { gecmis: true } }, yedek: () => K.gecmis.length > 0 || K.yakin.length > 0 || K.olaylar.length > 0,
  ikon: { dikkat: "M1 21h22L12 2zm12-3h-2v-2h2zm0-4h-2v-4h2z", saat: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 11h-5v-2h3V6h2z", yardim: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 17h-2v-2h2zm2.100-7.800-.9.9c-.7.7-1.200 1.400-1.200 2.900h-2v-.5c0-1.100.5-2.100 1.200-2.800l1.200-1.300a2 2 0 1 0-3.400-1.400H8a4 4 0 1 1 7.100 2.200z", kalkan: "M12 1 3 5v6c0 5.600 3.800 10.700 9 12 5.200-1.300 9-6.400 9-12V5zm-2 16-4-4 1.400-1.400L10 14.200l6.600-6.600L18 9z", bayrak: "M14.400 6 14 4H5v17h2v-7h5.600l.4 2h7V6z", telefon: "M6.600 10.800a15 15 0 0 0 6.600 6.600l2.200-2.200c.3-.3.7-.4 1-.2 1.100.4 2.300.6 3.600.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.5-1 1-1h3.500c.6 0 1 .4 1 1 0 1.200.2 2.400.6 3.600.1.300 0 .7-.2 1z", liste: "M4 6h2v2H4zm4 0h12v2H8zm-4 5h2v2H4zm4 0h12v2H8zm-4 5h2v2H4zm4 0h12v2H8z" },
  sekmeler: [{ id: "ana", ad: "Denetle", ikon: "ara", ciz: anaS }, { id: "gecmis", ad: "Geçmiş", ikon: "saat", ciz: gecmisS }, { id: "yardim", ad: "Yardım", ikon: "yardim", ciz: yardimS }, { id: "ayar", ad: "Ayarlar", ikon: "ayar", ciz: ayarS, acildi: () => yerel("kalkanSor", "") }],
  sayfalar: { sonuc: { ciz: sonucS }, adim: { ciz: adimS }, gizlilik: { ciz: gizlilikS }, kalkanbilgi: { ciz: kalkanS }, sinav: { ciz: sinavS }, ...EK_SAYFA, ...ARAC_SAYFA },
  basla: () => { K.yakin = yakinDuz(K.yakin); K.olaylar = olayDuz(K.olaylar); K.enIyi = Math.min(SORU, K.enIyi); S.onb = {}; S.cozen = -1; S.metin = ""; K.gecmis = K.gecmis.filter(x => duzNesne(x) && typeof x.m === "string" && typeof x.z === "number" && DURUM[x.d]); },
  yedekGeldi: () => { K.yakin = yakinDuz(K.yakin); K.olaylar = olayDuz(K.olaylar); K.enIyi = Math.min(SORU, K.enIyi); K.gecmis = K.gecmis.filter(x => duzNesne(x) && typeof x.m === "string" && typeof x.z === "number" && DURUM[x.d]); },
  niyet: n => { if (n === "resim") { S.yol = []; S.sekme = "ana"; S.resimBek = "paylas"; sayfaAc("qr"); window.resimGeldi(); return; } if (n === "ariyor" || n === "qr" || n === "numara") { S.yol = []; S.sekme = "ana"; sayfaAc(n); return; } if (n.startsWith("metin:")) { S.yol = []; S.sekme = "ana"; bak(n.slice(6)); } },
  eylem: {
    denetle: () => { S.metin = deger("f_m"); bak(S.metin); }, temizle: () => { S.metin = ""; $("#f_m").value = ""; ciz(); },
    pano: () => { const m = yerel("panoOku"); if (!m) { serit("Panoda yazı yok. Önce mesajı kopyala"); return; } S.metin = m; bak(m); },
    gec: d => { const x = K.gecmis.find(y => String(y.z) === d.v); if (x) bak(x.m, true); }, gecsil: () => sor("Geçmiş silinsin mi?", "Sil", () => { const e = K.gecmis; K.gecmis = []; S.gecAra = S.gecSuz = ""; kaydet(); ciz(); serit("Geçmiş silindi", "Geri al", () => { K.gecmis = e.concat(K.gecmis).slice(0, 100); kaydet(); ciz(); }); }),
    kisasor: d => { const i = Number(d.v), x = S.son.ad[i]; sor("Gerçek adres sorulsun mu?", "Sor", () => { S.cozen = i; S.kisaNo = S.son; x.kisaHata = ""; ciz(); yerel("kisaCoz", i, x.tam); }, "Yalnız " + x.konak + " sitesine sorulur, bağlantının gittiği site açılmaz. Bağlantıyı gönderen, birinin baktığını görebilir ama kim olduğunu göremez."); },
    uyar: () => yerel("paylas", uyariMetni(S.son)), bildir: () => { if (yerel("ac", "https://siberguvenlik.gov.tr/") === false) serit("Tarayıcı açılamadı"); }, ara112: () => yerel("ac", "tel:112"),
    neyap: () => { S.yol = []; sekmeAc("yardim"); }, kalkanac: () => { if (yerel("kalkanAc") !== true) serit("Tatlı Kalkan açılamadı"); }, listeyenile: () => { yerel("listeYenile"); serit("Listeye bakılıyor…"); },
    sinav: () => { const l = SINAV.map((x, i) => i); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } S.sinav = { sira: l.slice(0, SORU), i: 0, d: 0, c: null }; if (ustSayfa() && ustSayfa().ad === "sinav") ciz(); else sayfaAc("sinav"); },
    snv: d => { const v = S.sinav; if (v.c != null) return; v.c = d.v === "1"; if (v.c === SINAV[v.sira[v.i]][1]) v.d++; ciz(); }, snvileri: () => { const v = S.sinav; v.i++; v.c = null; if (v.i >= v.sira.length && v.d > K.enIyi) { K.enIyi = v.d; kaydet(); } $("#ekran").scrollTop = 0; ciz(); }, ...EK_EYLEM, ...ARAC_EYLEM
  },
  gonder: EK_GONDER, girdi: { f_m: x => { S.metin = x.value; }, ...EK_GIRDI, ...ARAC_GIRDI }, degis: { ...ARAC_DEGIS, a_gecmis: x => { K.ayar.gecmis = x.checked; if (!x.checked && K.gecmis.length) sor("Eski kayıtlar da silinsin mi?", "Sil", () => { K.gecmis = []; kaydet(); ciz(); }); kaydet(); } },
  mesgul: () => S.cozen >= 0 || !!S.resimBek || S.yol.some(x => x.ad === "qr"), yenilik: { 3: [["Numara denetle", "Seni arayan numara cep mi, 0850 mi, yurt dışı mı: ne demek olduğunu ve geri arayıp aramayacağını yazar. Numaranın sahibi görülemez."], ["Mesajın neresi şüpheli?", "Sonuçta şüpheli sözler mesajın üstünde çizilir, adresin asıl site adı koyu yazılır. Mesajdaki numara ve IBAN da açıklanır."], ["Resmî adresler", "Bankaların, kargoların ve kurumların gerçek sitesini buradan aç."], ["Güvenlik denetimi ve olay kaydı", "Hesaplarını koruyacak kısa liste. Başına geldiyse olayı yazıp bankaya ya da polise hazır metinle anlat."], ["Geçmişte arama", "Eski denetlemelerde ara, süz, tek tek sil. Silineni geri al."]], 2: [["QR denetimi", "QR kodu açmadan önce kamerayla ya da resimden denetle. Nereye gittiği, ne istediği düz dille yazılır."], ["Dolandırıcı arıyor", "Telefondaki kişi savcı ya da banka olduğunu söylerse ne yapacağın üç adımda. Yakınını tek dokunuşla ara."], ["Kapora denetimi", "Para göndermeden önce sorular, IBAN'ın geçerliliği ve bankası. Hesabın kime ait olduğu görülemez."], ["Yakınıma sor", "Şüpheli mesajı ve sonucu hazır yazıyla gönder."], ["Tuzaklar rehberi", "31 yöntem: nasıl anlaşılır, başına geldiyse ne yapılır. Her tuzak yakalanamaz; işaret bulunmaması güvenli demek değildir."]] }
});
