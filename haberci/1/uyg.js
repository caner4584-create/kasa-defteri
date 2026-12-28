"use strict";
const ARAYUZ = 1;
const EN_NOBET = 20;
const ARALIK = [[30, "Yarım saatte bir"], [60, "Saatte bir"], [180, "3 saatte bir"], [360, "6 saatte bir"], [720, "12 saatte bir"]];
const ESIK = [[1, "Her haberde"], [2, "En az 2 site"], [3, "En az 3 site"], [5, "En az 5 site"], [8, "En az 8 site"]];
const adi = (l, v) => { const x = l.find(y => y[0] === Number(v)); return x ? x[1] : ""; };
const nobet = i => K.nobet.find(n => n.i === i);
const saatler = () => Array.from({ length: 24 }, (x, i) => [i, (i < 10 ? "0" : "") + i + ".00"]);
/** Ayarın Android'e giden biçimi (Nobetci.java). */
const ayarMetni = () => JSON.stringify({ n: K.nobet.map(n => ({ i: n.i, m: n.m, tur: "haber", ara: n.ara, esik: n.esik, baslik: n.baslik, ozet: n.ozet, acik: n.acik })), sus: { s: K.susSite.map(x => x.k), k: K.susSoz }, gece: { a: K.gece, b: K.geceB, s: K.geceS }, sabah: { a: K.sabah, s: K.sabahS }, wifi: K.wifi });
function ayarYolla() { const m = ayarMetni(); if (yerel("okuAd", "nobetayar") !== m) yerel("nobetAyar", m); }
function degisti() { kaydet(); ayarYolla(); }
/** Yedekten ya da dosyadan gelen kayıt: düzgün olmayan nöbet ve susturmalar atılır. */
function duzelt() {
  const var_ = {}, sec = (l, v, y) => l.some(x => x[0] === v) ? v : y, sa = (v, y) => Number.isInteger(v) && v >= 0 && v < 24 ? v : y;
  K.nobet = K.nobet.filter(n => duzNesne(n) && typeof n.m === "string" && n.m.trim() && /^[a-z0-9]{1,20}$/.test(n.i) && !var_[n.i] && (var_[n.i] = 1)).slice(0, EN_NOBET).map(n => ({ i: n.i, m: n.m.trim().slice(0, 80), ara: sec(ARALIK, n.ara, 60), esik: sec(ESIK, n.esik, 1), baslik: n.baslik !== false, ozet: n.ozet === true, acik: n.acik !== false, oneri: n.oneri === true }));
  K.susSite = K.susSite.filter(x => duzNesne(x) && typeof x.k === "string" && x.k).map(x => ({ k: x.k, s: String(x.s || x.k) })); K.susSoz = K.susSoz.filter(x => typeof x === "string" && x.trim()); K.oku = K.oku.filter(x => typeof x === "string").slice(0, 800);
  K.geceB = sa(K.geceB, 23); K.geceS = sa(K.geceS, 7); K.sabahS = sa(K.sabahS, 8); if (!nobet(S.soz)) S.soz = "";
}

// ---- haberler ------------------------------------------------------------------------------------------------------------
const okundu = h => h.z <= K.okuZ || K.oku.includes(h.i);
function oku(i) { if (!K.oku.includes(i)) { K.oku.unshift(i); K.oku.length = Math.min(K.oku.length, 800); kaydet(); } }
function once(z) { const d = Date.now() - z; return d < 60000 ? "şimdi" : d < SAAT ? Math.floor(d / 60000) + " dk önce" : d < 6 * SAAT ? Math.floor(d / SAAT) + " saat önce" : saatYaz(z); }
const gunBas = z => { const b = new Date(z), s = new Date(); b.setHours(0, 0, 0, 0); s.setHours(0, 0, 0, 0); const f = Math.round((s - b) / GUN); return f <= 0 ? "Bugün" : f === 1 ? "Dün" : b.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" }); };
const veri = () => cozJ(yerel("nobetDurum"), {});
const habKart = (h, soz) => `<div class="hb ${okundu(h) ? "" : "yeni"}"><button class="git" data-a="git" data-n="${kac(h.n)}" data-v="${kac(h.i)}" data-u="${kac(h.a)}"><b>${kac(h.b)}</b><small>${kac(h.s)}${h.say > 1 ? ` <span class="cok">ve ${h.say - 1} site daha</span>` : ""} · ${once(h.z)}${soz && nobet(h.n) ? " · " + kac(nobet(h.n).m) : ""}</small></button><button class="dah" data-a="hab" data-n="${kac(h.n)}" data-v="${kac(h.i)}" aria-label="Yazan siteler ve seçenekler">${ik("daha")}</button></div>`;
function gunluk(l, soz) { let g = "", y = ""; for (const h of l) { const b = gunBas(h.z); if (b !== g) { g = b; y += `<h2 class="gunb">${b}</h2>`; } y += habKart(h, soz); } return y; }
function durumS(d) {
  const l = K.nobet.filter(n => n.acik && (!S.soz || n.i === S.soz)), x = l.map(n => d.n && d.n[n.i]).filter(Boolean); if (yerel("bakiyor") || S.bak) return `<p class="drm"><i class="don"></i><span>Haberlere bakılıyor…</span></p>`;
  if (!l.length) return `<p class="drm"><span>${S.soz ? "Bu nöbet kapalı." : "Bütün nöbetler kapalı."}</span></p>`;
  const dur = Math.max(0, ...x.map(y => y.dur)), son = Math.max(0, ...x.map(y => y.son)), ag = x.some(y => y.hata === "ag");
  return `<p class="drm"><span>${dur ? `Google Haberler şimdilik yanıt vermiyor. ${saatYaz(dur)} gibi yeniden denenecek.` : ag ? "Son bakışta internet yoktu. İnternet gelince yeniden bakılır." : son ? `Son bakış ${once(son)}` : "Birazdan ilk kez bakılacak."}</span></p>`;
}
const izinKart = () => yerel("bildirimVar") === false ? `<div class="kart oneri"><p><b>Bildirimler kapalı</b><br>Haber çıkınca telefona bildirim gelmesi için izin ver.</p><button class="ana genis" data-a="bizin">Bildirimlere izin ver</button></div>` : "";
/** Sınır (100 haber) dolan söz: her haberde bildirim yağmasın diye bir kez önerilir. */
function oneriKart(d) { const n = K.nobet.find(x => x.acik && !x.oneri && x.esik === 1 && !x.ozet && d.n && d.n[x.i] && d.n[x.i].sayi >= 90 && (!S.soz || S.soz === x.i)); return n ? `<div class="kart oneri"><p><b>“${kac(n.m)}” çok haber getiriyor</b><br>Yalnız en az 3 sitenin yazdığı haberleri bildireyim mi? Ötekiler listede yine durur.</p><div class="cift"><button class="iki" data-a="oneri" data-v="${n.i}">Hepsini bildir</button><button class="ana" data-a="oneri" data-v="${n.i}" data-e="3">En az 3 site</button></div></div>` : ""; }
function haberS() {
  if (!K.nobet.length) return ust("Haber Nöbetçisi") + guncelKart() + `<div class="kart"><p>Merak ettiğin sözü yaz. Haberi çıkınca bildirim gelsin.</p>${sozForm()}${cipler("ornek", [["asgari ücret", "asgari ücret"], ["deprem", "deprem"], ["altın fiyatı", "altın fiyatı"], ["elektrikli araba", "elektrikli araba"]], "")}</div><p class="not">Yazdığın söz Google Haberler'de aranır. Adın ya da hesabın gönderilmez.</p>`;
  const d = veri(), l = cozJ(yerel("haberler", S.soz, S.cok || 100), []), yeni = l.filter(h => !okundu(h)).length, sz = nobet(S.soz);
  return ust("Haberler", (yeni ? yuv("hepsioku", "tamam", "Hepsini okundu say") : "") + yuv("yenile", "yenile", "Şimdi bak")) + guncelKart() + izinKart() + (K.nobet.length > 1 ? cipler("soz", [["", "Hepsi"]].concat(K.nobet.map(n => [n.i, n.m])), S.soz, true) : "") + durumS(d) + oneriKart(d)
    + (d.ozet && d.ozet.length && Date.now() - d.ozetZ < 20 * SAAT && !S.soz ? `<div class="grp">${satir("sayfa", "gunes", "Sabah özeti", tarihYaz(d.ozetZ) + " " + saatYaz(d.ozetZ) + " · " + d.ozet.reduce((t, x) => t + x.say, 0) + " haber", 'data-v="ozet"')}</div>` : "")
    + (l.length ? gunluk(l, !S.soz && K.nobet.length > 1) + (l.length >= (S.cok || 100) ? `<button class="bag tek" data-a="cok">Daha eskiler</button>` : "") + '<p class="dip">Son üç günün haberleri. Dokununca haber kendi sitesinde açılır.</p>'
      : S.bak || yerel("bakiyor") ? "" : bos("gazete", "Haber yok", sz && sz.baslik ? "Son bir günde başlığında “" + sz.m + "” geçen haber bulunamadı. Çıkınca haber vereceğim." : "Çıkınca haber vereceğim."));
}
const ozetS = () => { const d = veri(); return ust("Sabah özeti") + (d.ozet && d.ozet.length ? `<p class="drm"><span>${tarihYaz(d.ozetZ, true)} ${saatYaz(d.ozetZ)}</span></p>` + d.ozet.map(x => `<h2 class="bs">${kac(x.m)}</h2>${x.l.map(h => habKart(h)).join("")}${x.say > x.l.length ? `<button class="bag" data-a="sozac" data-v="${kac(x.n)}">Hepsini gör (${x.say})</button>` : ""}`).join("") : bos("gunes", "Henüz özet yok", K.sabah ? "Geceden kalan haber olursa " + adi(saatler(), K.sabahS) + " gibi gelir." : "Sabah özeti kapalı. Ayarlar'dan açabilirsin.")); };
function habS(p) {
  const h = cozJ(yerel("haber", p.n, p.i), null); if (!h) return ust("Haber") + bos("gazete", "Bu haber artık listede yok", "Haberler üç gün saklanır; susturduğun site ya da söz de gizlenir.");
  return ust("Haber", yuv("paylas", "paylas", "Paylaş", `data-b="${kac(h.b)}" data-u="${kac(h.a)}"`)) + `<h2 class="bash secilir">${kac(h.b)}</h2><button class="ana genis" data-a="git" data-n="${kac(h.n)}" data-v="${kac(h.i)}" data-u="${kac(h.a)}">Habere git</button>
  <h2 class="bs">${h.say > 1 ? h.say + " site yazdı" : "Yazan site"}</h2><div class="grp">${h.h.map(x => `<div class="stl"><button class="git" data-a="git" data-n="${kac(h.n)}" data-v="${kac(h.i)}" data-u="${kac(x.a)}"><b>${kac(x.s)}</b><small>${h.say > 1 ? kac(x.b) + " · " : ""}${once(x.z)}</small></button>${yuv("sussite", "sessiz", x.s + " sitesini sustur", `data-v="${kac(x.k)}" data-s="${kac(x.s)}"`)}</div>`).join("")}</div>
  <p class="not">Zil simgesine dokunursan o sitenin haberleri gizlenir ve bildirilmez.</p><div class="grp">${satir("sussozsor", "sessiz", "Bir sözü sustur", "Başlığında o söz geçen haberler gizlenir", `data-b="${kac(h.b)}"`)}</div>`;
}

// ---- nöbetler ---------------------------------------------------------------------------------------------------------------
const sozForm = () => `<form id="g_soz" class="ekle">${alan("f_soz", "Söz", S.yeniSoz || "", 'maxlength="80" enterkeyhint="done" placeholder="Örnek: zeytinyağı fiyatı"')}<button class="ana">Ekle</button></form>`;
const nobetAlt = n => !n.acik ? "Kapalı" : [n.ozet && K.sabah ? "Yalnız sabah özetinde" : n.esik > 1 ? adi(ESIK, n.esik) + " yazınca" : "Her haberde", adi(ARALIK, n.ara).toLocaleLowerCase("tr") + " bakılır"].join(" · ");
function nobetS() {
  return ust("Nöbetler") + (K.nobet.length ? `<div class="grp">${K.nobet.map(n => satir("sayfa", n.acik ? "zil" : "sessiz", n.m, nobetAlt(n), `data-v="nobet" data-p='${JSON.stringify({ i: n.i })}'`).replace('class="sat"', `class="sat ${n.acik ? "" : "kapali"}"`)).join("")}</div>` : "")
    + (K.nobet.length < EN_NOBET ? `<h2 class="bs">Yeni nöbet</h2>${sozForm()}<p class="not">Yazdığın söz Google Haberler'de aranır. Adın ya da hesabın gönderilmez.</p>` : `<p class="not">En çok ${EN_NOBET} nöbet tutulur. Yenisi için birini sil.</p>`)
    + `<div class="grp">${satir("sayfa", "yardim", "Söz nasıl yazılır?", "Daha isabetli haber için", 'data-v="ipucu"')}</div>`;
}
function nobetTek(p) {
  const n = nobet(p.i); if (!n) return ust("Nöbet") + bos("zil", "Bu nöbet silinmiş", ""); const e = `data-d="n_alan" data-n="${n.i}"`, s = (h, ad) => h.replace("id=", `${e} data-ad="${ad}" id=`), d = (veri().n || {})[n.i] || {};
  return ust(n.m) + `<div class="grp">${s(anahtar("n_acik", "Nöbet açık", "", n.acik), "acik")}</div>${n.acik ? `<h2 class="bs">Bildirim</h2><div class="grp">${n.ozet && K.sabah ? "" : s(secim("n_esik", "Ne zaman bildireyim?", "Haberi kaç site yazınca", ESIK, n.esik), "esik")}${s(anahtar("n_ozet", "Yalnız sabah özetinde", K.sabah ? "Gün içinde bildirim gelmez" : "Önce Ayarlar'dan sabah özetini aç", n.ozet && K.sabah).replace("<input", K.sabah ? "<input" : "<input disabled"), "ozet")}</div>
  <h2 class="bs">Arama</h2><div class="grp">${s(secim("n_ara", "Ne sıklıkta bakayım?", "", ARALIK, n.ara), "ara")}${s(anahtar("n_baslik", "Yalnız başlığında geçenler", "Kapatırsan metninde geçenler de gelir, ilgisiz haber artar", n.baslik), "baslik")}</div><p class="not">${d.son ? "Son bakış " + once(d.son) + ". " : ""}Android, pili korumak için bakışı biraz geciktirebilir.</p>` : ""}
  <div class="grp">${satir("sozac", "gazete", "Haberlerini gör", "", `data-v="${n.i}"`)}</div><button class="iki genis" data-a="nsil" data-v="${n.i}">Nöbeti sil</button>`;
}
const ipucuS = () => ust("Söz nasıl yazılır?") + `<div class="kart"><ul class="mad"><li><b>Birkaç sözcük yaz.</b> “zeytinyağı fiyatı” yazarsan ikisinin de geçtiği haberler gelir.</li><li><b>Eklere takılma.</b> “kitap” yazman “kitabı” ve “kitaplar” için de yeter.</li><li><b>Biri yeterse OR yaz.</b> “üzüm OR zeytin” ikisinden birini bulur. OR büyük harfle yazılır.</li><li><b>İstemediğini çıkar.</b> “elma -telefon” yazarsan telefon geçenler gelmez.</li><li><b>Çok haber geliyorsa</b> nöbeti açıp “En az 3 site”yi seç: önemli haberi birçok site yazar.</li></ul></div>`;
function nobetEkle(m) {
  m = String(m || "").replace(/\s+/g, " ").trim(); if (m.replace(/[^\p{L}\p{N}]/gu, "").length < 2) { serit("En az iki harf yaz"); return; } if (K.nobet.length >= EN_NOBET) { serit("En çok " + EN_NOBET + " nöbet tutulur"); return; }
  if (K.nobet.some(n => sade(n.m) === sade(m))) { serit("Bu söz zaten nöbette"); return; }
  const n = { i: "n" + Date.now().toString(36), m: m.slice(0, 80), ara: 60, esik: 1, baslik: true, ozet: false, acik: true, oneri: false }; K.nobet.push(n); S.yeniSoz = ""; const f = $("#f_soz"); if (f) { f.value = ""; f.blur(); } degisti(); S.soz = n.i; S.yol = []; S.sekme = "haber"; bak(n.i); ciz();
  if (yerel("izinVar", "bildirim") === false) izin("bildirim", () => ciz()); 
}
function bak(i) { if (!yerelVar("yenile")) return; S.bak = true; clearTimeout(S.bakZ); S.bakZ = setTimeout(() => { S.bak = false; if (!S.pencere && !yaziyor()) ciz(); }, 90000); yerel("yenile", i); }

// ---- susturulanlar ve ayarlar -------------------------------------------------------------------------------------------------
const susS = () => ust("Susturulanlar") + `<h2 class="bs">Söz</h2><form id="g_sus" class="ekle">${alan("f_sus", "Başlığında bu geçerse gizle", "", 'maxlength="60" enterkeyhint="done" placeholder="Örnek: burç yorumu"')}<button class="ana">Sustur</button></form>${K.susSoz.length ? `<div class="grp">${K.susSoz.map((x, i) => `<div class="stl"><span class="git"><b>${kac(x)}</b></span>${yuv("sozkaldir", "cop", x + " sözünü yeniden aç", `data-v="${i}"`)}</div>`).join("")}</div>` : ""}
  <h2 class="bs">Site</h2>${K.susSite.length ? `<div class="grp">${K.susSite.map((x, i) => `<div class="stl"><span class="git"><b>${kac(x.s)}</b>${x.k !== x.s ? `<small>${kac(x.k)}</small>` : ""}</span>${yuv("sitekaldir", "cop", x.s + " sitesini yeniden aç", `data-v="${i}"`)}</div>`).join("")}</div>` : '<p class="not">Susturulan site yok. Bir haberin sağındaki üç çizgiye dokunup sitesini susturabilirsin.</p>'}<p class="dip">Susturulanlar gizlenir, silinmez. Kaldırınca haberleri geri gelir.</p>`;
function ayarS() {
  const s = saatler(); return ust("Ayarlar") + guncelKart() + izinKart() + `<h2 class="bs">Gece</h2><div class="grp">${anahtar("s_gece", "Gece sessiz", "Bildirim gelmez, haberlere seyrek bakılır", K.gece)}${K.gece ? secim("s_geceB", "Başlangıç", "", s, K.geceB) + secim("s_geceS", "Bitiş", K.geceB === K.geceS ? "Başlangıçla aynı: gece sessizliği çalışmaz" : "", s, K.geceS) : ""}</div>
  <h2 class="bs">Sabah özeti</h2><div class="grp">${anahtar("s_sabah", "Sabah özeti", K.gece ? "Geceden kalanlar tek bildirimde" : "“Yalnız sabah özetinde” seçtiğin nöbetler için", K.sabah)}${K.sabah ? secim("s_sabahS", "Saat", "Birkaç dakika gecikebilir", s, K.sabahS) : ""}</div>${K.sabah && geceMi(K.sabahS) ? '<p class="not uyari">Özet saati gece sessizliğinin içinde. Özet bildirimi yine de o saatte gelir.</p>' : ""}
  <h2 class="bs">İnternet ve gizlilik</h2><div class="grp">${anahtar("s_wifi", "Yalnız Wi-Fi'de bak", "Kapalıysa bir bakış söz başına yaklaşık 30 KB harcar", K.wifi)}${satir("sayfa", "bilgi", "Hangi bilgi nereye gidiyor?", "", 'data-v="gizlilik"')}</div>` + (yerelVar("ayarAc") ? `<h2 class="bs">Bildirim gelmiyorsa</h2><div class="grp">${satir("pilayar", "ayar", "Uygulama ayarını aç", "Pil bölümünde “Kısıtlama yok”u seçersen telefon nöbeti kesmez")}</div>` : "") + temelAyarlar();
}
const geceMi = h => K.gece && K.geceB !== K.geceS && (K.geceB < K.geceS ? h >= K.geceB && h < K.geceS : h >= K.geceB || h < K.geceS);
const gizlilikS = () => ust("Hangi bilgi nereye gidiyor?") + `<div class="kart"><ul class="mad"><li><b>Nöbet sözlerin Google Haberler'e gider.</b> Haberi oradan aradığı için başka yolu yok. Google sözü ve internet adresini görür; adın ve hesabın gönderilmez.</li><li>Özel sayılacak bir şeyi, örneğin bir kişinin adını yazarken bunu düşün.</li><li><b>Haberler telefonunda karşılaştırılır.</b> Aynı haberi toplama, susturma ve özet için bir yere bir şey gönderilmez.</li><li>Habere dokununca bağlantı tarayıcında Google Haberler üzerinden haberin kendi sitesine gider. O sitenin reklamları ve çerezleri geçerlidir.</li><li>Neyi okuduğun ve neyi susturduğun yalnız bu telefonda durur.</li></ul></div>`;

window.haberGeldi = () => { S.bak = false; clearTimeout(S.bakZ); if (S.pencere || yaziyor()) return; const u = ustSayfa(); if (u ? u.ad === "ozet" || u.ad === "nobet" : S.sekme === "haber") ciz(); };
window.ondeGeldi = () => { if (!K.nobet.length || S.pencere || yaziyor()) return; const u = ustSayfa(); if (!u) ciz(); };
/** Bildirimden gelindi: "h:<nöbet>:<haber>" · "k:<nöbet>" · "ozet". */
function niyetAc(n) { const p = n.split(":"); S.yol = []; S.sekme = "haber"; if (p[0] === "k" && nobet(p[1])) { S.soz = p[1]; $("#ekran").scrollTop = 0; ciz(); } else if (p[0] === "h") { S.soz = ""; sayfaAc("hab", { n: p[1], i: p[2] }); } else if (p[0] === "ozet") { S.soz = ""; sayfaAc("ozet"); } else ciz(); }
const sozSustur = m => { m = String(m || "").replace(/\s+/g, " ").trim(); if (sade(m).replace(/[^\p{L}\p{N}]/gu, "").length < 2) { serit("En az iki harf yaz"); return false; } if (!K.susSoz.some(x => sade(x) === sade(m))) K.susSoz.push(m); degisti(); return true; };

Tatli.baslat({
  id: "haberci", ad: "Haber Nöbetçisi", varsayilan: { nobet: [], susSite: [], susSoz: [], gece: true, geceB: 23, geceS: 7, sabah: true, sabahS: 8, wifi: false, oku: [], okuZ: 0 }, yedek: () => K.nobet.length > 0,
  ikon: { gazete: "M4 4h13v14a2 2 0 0 0 2 2H5a3 3 0 0 1-3-3V6h2zm2 3v4h4V7zm6 0v1.500h3V7zm0 2.500V11h3V9.500zM6 13v1.500h9V13zm0 3v1.500h9V16zm13-8h3v10.500a1.500 1.500 0 0 1-3 0z", zil: "M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zm6-6v-5c0-3.100-1.600-5.600-4.500-6.300V4a1.500 1.500 0 0 0-3 0v.7C7.600 5.400 6 7.900 6 11v5l-2 2v1h16v-1z", sessiz: "M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zM18 11c0-3.100-1.600-5.600-4.500-6.300V4a1.500 1.500 0 0 0-3 0v.7l-1.500.6L18 14.300zM3.300 3 2 4.300 6.600 8.900A8 8 0 0 0 6 11v5l-2 2v1h12.700l3 3 1.300-1.300z", gunes: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v4h-2zm0 18h2v4h-2zM1 11h4v2H1zm18 0h4v2h-4zM4.200 5.600l1.400-1.400 2.500 2.500-1.400 1.400zm11.700 11.700 1.400-1.400 2.500 2.500-1.400 1.400zM4.200 18.400l2.500-2.500 1.400 1.400-2.500 2.500zM15.900 6.700l2.500-2.500 1.400 1.400-2.500 2.500z", yardim: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 17h-2v-2h2zm2.100-7.800-.9.9c-.7.7-1.200 1.400-1.200 2.900h-2v-.5c0-1.100.5-2.100 1.200-2.800l1.200-1.300a2 2 0 1 0-3.400-1.400H8a4 4 0 1 1 7.100 2.200z" },
  sekmeler: [{ id: "haber", ad: "Haberler", ikon: "gazete", ciz: haberS }, { id: "nobet", ad: "Nöbetler", ikon: "zil", ciz: nobetS }, { id: "sus", ad: "Susturulan", ikon: "sessiz", ciz: susS }, { id: "ayar", ad: "Ayarlar", ikon: "ayar", ciz: ayarS }],
  sayfalar: { hab: { ciz: habS }, ozet: { ciz: ozetS }, nobet: { ciz: nobetTek }, ipucu: { ciz: ipucuS }, gizlilik: { ciz: gizlilikS } },
  mesgul: () => !!S.bak, niyet: niyetAc,
  basla: () => { S.soz = ""; duzelt(); ayarYolla(); }, yedekGeldi: () => { duzelt(); ayarYolla(); },
  eylem: {
    git: d => { oku(d.v); yerel("bildirimSil", d.n); if (yerel("ac", d.u) === false) serit("Tarayıcı açılamadı"); setTimeout(ciz, 300); }, hab: d => { oku(d.v); sayfaAc("hab", { n: d.n, i: d.v }); },
    paylas: d => yerel("paylas", d.b + "\n" + d.u), soz: d => { S.soz = d.v; S.cok = 0; $("#ekran").scrollTop = 0; if (d.v) yerel("bildirimSil", d.v); ciz(); }, sozac: d => { S.soz = d.v; S.cok = 0; S.yol = []; S.sekme = "haber"; ciz(); }, cok: () => { S.cok = (S.cok || 100) + 200; ciz(); },
    yenile: () => { if (S.bak) return; if (!K.nobet.some(n => n.acik && (!S.soz || n.i === S.soz))) { serit("Açık nöbet yok"); return; } bak(S.soz || "*"); ciz(); },
    hepsioku: () => { const e = K.okuZ; K.okuZ = Date.now(); kaydet(); ciz(); serit("Hepsi okundu sayıldı", "Geri al", () => { K.okuZ = e; kaydet(); ciz(); }); },
    bizin: () => { if (yerel("izinVar", "bildirim") === false) izin("bildirim", () => ciz()); else yerel("ayarAc", "bildirim"); },
    oneri: d => { const n = nobet(d.v); if (!n) return; n.oneri = true; if (d.e) n.esik = Number(d.e); degisti(); ciz(); if (d.e) serit("Artık en az 3 site yazınca bildirilecek"); },
    ornek: d => nobetEkle(d.v),
    nsil: d => { const n = nobet(d.v); if (n) sor("“" + n.m + "” nöbeti silinsin mi?", "Sil", () => { K.nobet = K.nobet.filter(x => x !== n); if (S.soz === n.i) S.soz = ""; yerel("bildirimSil", n.i); degisti(); S.yol = []; ciz(); serit("Nöbet silindi"); }, "Haberleri de listeden kalkar."); },
    sussite: d => sor(d.s + " susturulsun mu?", "Sustur", () => { if (!K.susSite.some(x => x.k === d.v)) K.susSite.push({ k: d.v, s: d.s }); degisti(); const p = ustSayfa(); if (p && p.ad === "hab" && !cozJ(yerel("haber", p.p.n, p.p.i), null)) S.yol.pop(); ciz(); serit(d.s + " susturuldu"); }, "Bu sitenin haberleri gizlenir ve bildirilmez. Susturulan bölümünden geri açabilirsin."),
    sussozsor: d => pencere("sussoz", `<h2>Bir sözü sustur</h2><p class="not">${kac(d.b)}</p><form id="g_sus2">${alan("f_sus2", "Başlığında bu geçerse gizle", "", 'maxlength="60" enterkeyhint="done"')}<div class="cift"><button type="button" class="iki" data-a="kapat">Vazgeç</button><button class="ana">Sustur</button></div></form>`),
    sozkaldir: d => { K.susSoz.splice(Number(d.v), 1); degisti(); ciz(); }, sitekaldir: d => { K.susSite.splice(Number(d.v), 1); degisti(); ciz(); }, pilayar: () => yerel("ayarAc", "uygulama")
  },
  girdi: { f_soz: x => { S.yeniSoz = x.value; } },
  gonder: { g_soz: () => nobetEkle(deger("f_soz")), g_sus: () => { if (sozSustur(deger("f_sus"))) { $("#f_sus").value = ""; ciz(); } }, g_sus2: () => { const m = deger("f_sus2"); if (sozSustur(m)) { pencereKapat(); const p = ustSayfa(); if (p && p.ad === "hab" && !cozJ(yerel("haber", p.p.n, p.p.i), null)) S.yol.pop(); ciz(); serit("“" + m.trim() + "” susturuldu"); } } },
  degis: Object.assign({ n_alan: x => { const n = nobet(x.dataset.n), ad = x.dataset.ad; if (!n) return; n[ad] = x.type === "checkbox" ? x.checked : Number(x.value); degisti(); ciz(); } },
    ...["gece", "sabah", "wifi"].map(a => ({ ["s_" + a]: x => { K[a] = x.checked; degisti(); ciz(); } })), ...["geceB", "geceS", "sabahS"].map(a => ({ ["s_" + a]: x => { K[a] = Number(x.value); degisti(); ciz(); } })))
});
