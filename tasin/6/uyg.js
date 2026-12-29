"use strict";
const ARAYUZ = 6;
/* Uygulamalar: kimlik, ad, ne işe yarar. Paket adı com.tatlicilar.<kimlik>. */
const UYG = [
  ["asistan", "Tatlı Asistan", "Konuşarak hatırlatma, liste, hava, maç ve telefon işleri"], ["cuzdan", "Tatlı Cüzdan", "Gelir gider, hesaplar, bütçe ve fişler"], ["tarayici", "Tatlı Tarayıcı", "Belge ve fatura tarama, yazı okuma, PDF"], ["radyo", "Tatlı Radyo", "Türkiye ve dünya radyoları, alarm, kayıt"],
  ["podcast", "Tatlı Podcast", "Podcast dinleme, indirme, Türkçe çeviri"], ["arac", "Tatlı Araç", "Arabada harita, müzik, hız, yakıt defteri"], ["hoparlor", "Tatlı Hoparlör", "Bütün cihazlarda aynı anda müzik"], ["kumanda", "Bluetooth Kumanda", "Telefon bilgisayara fare, klavye, barkod okuyucu olur"],
  ["ekran", "Tatlı Ekran", "Hareketli duvar kâğıdı ve ana ekran kutuları"], ["kalkan", "Tatlı Kalkan", "Reklam ve sahte site engelleme"], ["tuzak", "Tuzak Avcısı", "Şüpheli mesaj ve bağlantı denetleme"], ["haberci", "Haber Nöbetçisi", "Seçtiğin sözün haberi çıkınca bildirir"],
  ["okul", "Okul Arkadaşım", "Çocuk için ders programı, oyunlar, alarm"], ["dunya", "Canlı Dünya", "Uçaklar, depremler, bulutlar, uzay istasyonu"], ["alet", "Tatlı Alet Çantası", "Metre, su terazisi, pusula, karekod ve daha fazlası"], ["esnaf", "Esnaf Hesap Makinesi", "KDV, kâr, vade farkı, gün kapanışı"],
  ["zil", "Tatlı Zil", "Kendi zil sesini yap, kişiye ata"], ["pano", "Pano", "Ana ekrana saat, hava, piyasa ve maç kutuları"], ["gezi", "Nereye Gideyim?", "Gezi seçme, bütçe, vize ve bavul"]
].map(x => ({ u: x[0], ad: x[1], ne: x[2] }));
/* Başka yerde yapılan uygulamalarımız (dis.json): kendi kanallarından güncellenir, ortak yedeğe girmez. ev: 1 ise evdeki bilgisayardan gelir */
cozJ(yerelVar("disListe") ? yerel("disListe") : "[]", []).forEach(x => UYG.push({ u: x.u, ad: x.ad, ne: x.ne, p: x.p, ev: /^https:\/\/raw\./.test(x.taban) ? 0 : 1 }));
const IDS = JSON.stringify(UYG.map(x => x.u)), bul = u => UYG.find(x => x.u === u) || { u, ad: u, ne: "" };
let D = {};                                                            // telefondaki durum
const durumOku = () => { D = cozJ(yerel("durumlar", IDS), {}); if (!duzNesne(D)) D = {}; };
const dr = u => D[u] || { kurulu: false }, yeniVar = u => { const d = dr(u); return d.kurulu && d.bizim && !!d.yeni && d.yeni.kod > d.kod; };
const bagli = () => UYG.filter(x => dr(x.u).kapi), bekleyen = () => UYG.filter(x => dr(x.u).kurulu && dr(x.u).bizim && !dr(x.u).kapi && !x.p);
const SIMGE = {}, simge = (u, p, ad) => { if (!p) return `<img src="i-${u}.png" alt="">`; if (!SIMGE[p]) SIMGE[p] = yerel("simge", p) || ""; return SIMGE[p] ? `<img src="${SIMGE[p]}" alt="">` : `<i class="harf">${kac((ad || bul(u).ad).replace("Tatlı ", "").slice(0, 1))}</i>`; };
const surumAd = s => String(s || "").replace(/ \((otomatik|paylasim)\)/, "");
const boyYaz = n => n < 1024 * 1024 ? Math.max(1, Math.round(n / 1024)) + " KB" : sayi(n / 1048576, 1) + " MB";
const sifSay = n => n + " uygulama";

// ---- mağaza ---------------------------------------------------------------------------------------------------------------
function dugme(x) {
  const d = dr(x.u); if (S.kur && S.kur.u === x.u) return `<button class="kc" data-a="vazgeckur" aria-label="${kac(x.ad)}: vazgeç">${S.kur.d === "iniyor" ? "%" + S.kur.y : S.kur.d === "onay" ? "Onay ver" : "Kuruluyor"}</button>`;
  if (S.sira && S.sira.includes(x.u)) return '<button class="kc" disabled>Sırada</button>';
  if (!d.kurulu) return d.yeni ? `<button class="kc dolu" data-a="kur" data-v="${x.u}" aria-label="${kac(x.ad)}: kur">Kur</button>` : "";
  return yeniVar(x.u) ? `<button class="kc dolu" data-a="kur" data-v="${x.u}" aria-label="${kac(x.ad)}: güncelle">Güncelle</button>` : `<button class="kc" data-a="ac" data-v="${x.u}" aria-label="${kac(x.ad)}: aç">Aç</button>`;
}
const uySat = x => `<div class="uy"><button class="git" data-a="sayfa" data-v="uyg" data-p='{"u":"${x.u}"}'>${simge(x.u, x.p)}<span><b>${kac(x.ad)}</b><small>${yeniVar(x.u) ? `${kac(surumAd(dr(x.u).ad))} → ${kac(surumAd(dr(x.u).yeni.ad))}` : kac(x.ne)}</small></span></button>${dugme(x)}</div>`;
const grup = (b, l) => l.length ? `<h2 class="bs">${b}</h2><div class="grp">${l.map(uySat).join("")}</div>` : "";
/** Evdeki bilgisayardan gelenlere bakılamadıysa */
const pcS = () => { const l = S.pc && !S.yen ? UYG.filter(x => S.pc.includes(x.u) && dr(x.u).kurulu) : []; return l.length ? `<div class="kart"><p><b>Evdeki bilgisayara ulaşılamadı.</b> ${kac(l.map(x => x.ad).join(", "))} için yeni sürüm var mı bakılamadı.</p><p class="not">Bilgisayar açık, bu telefonda Tailscale bağlı olmalı. Tatlı Kalkan açıksa Tailscale çalışmaz: Kalkan'ı kapat, Tailscale'i aç, yenile. İşin bitince Kalkan'ı geri aç.</p></div>` : ""; };
const digerS = () => { const l = yerelVar("digerleri") ? cozJ(yerel("digerleri", IDS), []) : []; return l.length ? `<h2 class="bs">Buradan güncellenmeyenler</h2><div class="grp">${l.map(x => `<div class="uy"><span class="git">${simge("", x.p, x.ad)}<span><b>${kac(x.ad)}</b><small>Sürüm ${kac(x.sur)}</small></span></span><button class="kc" data-a="paketac" data-v="${kac(x.p)}" aria-label="${kac(x.ad)}: aç">Aç</button></div>`).join("")}</div>` : ""; };
const oto = () => { const o = yerelVar("oto") ? cozJ(yerel("oto"), {}) : {}; return duzNesne(o) ? o : {}; };
/** Kaçı sormadan kurulur. Sıra: sormayanlar, soranlar, en sonda Kalkan (kurulurken bağlantı kısa süre kesilebilir). */
const sormaz = u => !!dr(u).sormaz;
function soruYaz(l) { if (!yerelVar("oto") || !l.length) return ""; const n = l.filter(x => !sormaz(x.u)).length; if (oto().sordu > 0) return '<p class="not">Bu cihaz her uygulamayı ayrıca sorup tarıyor. Bunu cihazın kendi güvenliği yapıyor, mağaza kapatamaz.</p>'; return `<p class="not">${!n ? "Hepsi sormadan kurulur." : n === l.length ? "Android her birini bir kez soracak." : `${l.length - n} tanesi sormadan kurulur, ${n} tanesini Android bir kez soracak.`}</p>`; }
function otoS() {
  const o = oto(); if (o.acik == null) return ""; const k = UYG.filter(x => !x.p && dr(x.u).kurulu && dr(x.u).bizim), n = k.filter(x => sormaz(x.u)).length, s = String(o.son || "").split(" ");
  const d = o.sdk < 31 ? "Android " + o.surum + " her güncellemeyi sorar. Bunu değiştiremeyiz." : !o.izin ? "Bu uygulamaya “bilinmeyen uygulama yükleme” izni ver. O izin yokken Android hep sorar." : o.sdk > 36 ? "Android " + o.surum + " için uygulamaların yeni sürümü gerekiyor, şimdilik sorar." : `${k.length} uygulamanın ${n} tanesi sormadan güncellenir.${n < k.length ? " Kalanlar mağazadan bir kez güncellenince onlara katılır." : ""}`;
  return `<h2 class="bs">Uygulamaların güncellenmesi</h2><div class="grp">${anahtar("f_oto", "Kendiliğinden güncelle", "Wi-Fi'da, ekran kapalı ve ses çalmıyorken. Tatlı Kalkan hep elle", o.acik)}</div><div class="kart"><p>${kac(d)}</p>${o.sordu > 0 ? `<p class="uyari">Sormaması gerekirken ${o.sordu} kez sordu. Bunu telefonun kendi güvenlik ayarı yapıyor olabilir.</p>` : ""}${Number(s[0]) > 0 ? `<p class="not">Son kendiliğinden güncelleme: ${tarihYaz(Number(s[0]))} ${saatYaz(Number(s[0]))}, ${sifSay(Number(s[1]) || 0)}</p>` : ""}<p class="not">Android ${kac(String(o.surum || ""))}</p></div>`;
}
/** Mağaza listesi (arama kapalıyken). */
function magazaL() {
  const g = UYG.filter(x => yeniVar(x.u)), k = UYG.filter(x => dr(x.u).kurulu && !yeniVar(x.u)), y = kurulur(), bos_ = !UYG.some(x => dr(x.u).yeni);
  return (S.yen > 0 ? '<p class="not surer"><i class="don"></i>Sürümlere bakılıyor…</p>' : "")
    + (S.ag && !S.yen ? `<div class="kart"><p>${bos_ ? "Uygulama listesi alınamadı. İnternete bağlanıp yenile." : "İnternet yok. Son bilinen sürümler gösteriliyor."}</p></div>` : "") + pcS() + (S.imza && !S.yen ? '<div class="kart"><p class="uyari">Bazı sürüm bilgilerinin imzası tutmadı, o uygulamalar güncellenmez.</p></div>' : "")
    + (g.length > 1 && !S.kur ? `<button class="ana genis" data-a="hepsi">${g.length} uygulamayı güncelle</button>` + soruYaz(g) : "") + (y.length > 1 && !S.kur && !S.yen ? `<button class="${g.length > 1 ? "iki" : "ana"} genis" data-a="secac">Kurulu olmayan ${y.length} uygulamadan seç</button>` : "") + grup("Yenisi var", g) + grup("Kurulu", k) + grup("Kurulu değil", y) + grup("Bilgisayara bağlanınca görünür", UYG.filter(x => x.ev && !dr(x.u).kurulu && !dr(x.u).yeni)) + digerS() + vitrinAlt()
    + '<p class="dip">Her dosyanın imzası ve özeti denetlenir. Android her uygulamayı mağazadan ilk güncellemede bir kez sorar; sonrakiler çoğu telefonda sormadan kurulur. Güvenlik taraması çıkarsa onu telefonun yapar.</p>';
}
const magazaS = () => ust("Mağaza", yuv("magyenile", "yenile", "Yenile")) + guncelKart() + vitrinUst() + `<div id="t_ml">${S.ara ? vBul() : magazaL()}</div>`;
function uygS(p) {
  const x = bul(p.u), d = dr(x.u), n = d.yeni; return ust(x.ad) + `<div class="buyuk">${simge(x.u, x.p)}<span><b>${kac(x.ad)}</b><small>${d.kurulu ? "Kurulu sürüm " + kac(surumAd(d.ad)) : "Kurulu değil"}</small></span></div><p>${kac(x.ne)}</p>`
    + (d.kurulu && !d.bizim ? '<div class="kart"><p class="uyari">Telefondaki uygulama başka bir anahtarla imzalı. Buradan güncellenemez, kayıtları da yedeklenmez.</p></div>' : "")
    + (S.kur && S.kur.u === x.u ? `<div class="kart"><p class="surer"><i class="don"></i>${S.kur.d === "iniyor" ? "İniyor, %" + S.kur.y : S.kur.d === "onay" ? "Android'in sorusuna “Güncelle” ya da “Yükle” de" : "Kuruluyor"}</p><div class="cub"><i style="width:${S.kur.d === "iniyor" ? S.kur.y : 100}%"></i></div><button class="iki genis" data-a="vazgeckur">Vazgeç</button></div>`
      : (yeniVar(x.u) || !d.kurulu && n ? `<button class="ana genis" data-a="kur" data-v="${x.u}">${d.kurulu ? "Güncelle" : "Kur"} · ${kac(surumAd(n.ad))}</button>` : "") + (d.kurulu ? `<button class="iki genis" data-a="ac" data-v="${x.u}">Aç</button>` : ""))
    + `<h2 class="bs">Bilgi</h2><div class="grp"><div class="sat"><span><b>Yeni sürüm</b><small>${!n ? "Henüz yayında değil ya da bakılamadı" : d.kurulu && !yeniVar(x.u) ? "Güncel" : kac(surumAd(n.ad))}</small></span></div><div class="sat"><span><b>Ortak yedek</b><small>${x.p ? "Girmiyor. Bu uygulamanın kendi yedeğini kullan" : d.kapi ? "Kayıtları ortak yedeğe giriyor" : d.kurulu ? "Güncelleme bekliyor. O zamana kadar uygulamanın kendi yedeğini kullan" : "Önce uygulamayı kur"}</small></span></div></div>` + uygEk(x.u);
}
const KURSON = { ag: "İndirilemedi. İnternete bakıp yeniden dene.", imza: "İnen dosyanın imzası ya da özeti tutmadı, kurulmadı.", bilgi: "Bu uygulamanın sürüm bilgisi yok. Yenileyip dene.", baska: "Telefondaki uygulama başka anahtarla imzalı, üstüne kurulamaz.", yer: "Telefonda yer yok.", engel: "Telefon kurulumu engelledi.", kurulum: "Kurulamadı.", vazgec: "Vazgeçildi.", takildi: "Telefon kuruluma yanıt vermedi." };
// ---- kurulamayanlar: telefonun kendi yükleyicisiyle, sırayla
const elleVar = () => yerelVar("kurElle");
function kalanPen(l) { S.kalan = l.map(x => x[0]); pencere("kalan", `<h2>${sifSay(l.length)} kurulamadı</h2><div class="grp">${l.map(x => `<div class="sat"><span><b>${kac(bul(x[0]).ad)}</b><small>${KURSON[x[1]] || KURSON.kurulum}</small></span></div>`).join("")}</div>${l.some(x => x[1] !== "ag" && x[1] !== "imza") ? '<p class="not">Aşağıdaki düğme dosyaları telefonun kendi yükleyicisinde sırayla açar. Her birinde “Güncelle” ya da “Yükle” de, bitince “Bitti”ye dokun.</p><button class="ana genis" data-a="elle">Telefonun yükleyicisiyle kur</button>' : ""}<button class="iki genis" data-a="yeniden">Yeniden dene</button>`); }
function elleSonraki() { const e = S.elle; if (!e) return; while (e.l.length) { const u = e.l.shift(); if (dr(u).kurulu && !yeniVar(u)) { e.ok++; continue; } e.u = u; e.z = Date.now(); yerel("kurElle", u); return; } S.elle = null; S.seritKal = true; const k = e.hep.filter(u => !dr(u).kurulu || yeniVar(u)); serit(k.length ? "Kalan: " + k.map(u => bul(u).ad).join(", ") : "Hepsi kuruldu"); ciz(); }
const gunlukS = () => { const l = yerelVar("kurGunluk") ? cozJ(yerel("kurGunluk"), []) : []; return Array.isArray(l) && l.length ? `<h2 class="bs">Son kurulumlar</h2><div class="grp">${l.slice(0, 8).map(x => `<div class="sat"><span><b>${kac((bul(x.u) || { ad: x.u }).ad)}</b><small>${x.d === "tamam" ? "Kuruldu" : KURSON[x.d] || KURSON.kurulum} ${Number(x.sn) || 0} saniye${x.so ? ", cihaz sordu" : ""}${x.m && x.d !== "tamam" ? "<br>" + kac(String(x.m)) : ""}</small></span></div>`).join("")}</div><p class="not">Bir uygulama kurulmazsa bu bölümün ekran görüntüsünü gönder.</p>` : ""; };
function kurBasla(u) { if (S.kur) return; if (yerel("kur", u) !== true) { serit("Şu an başka bir kurulum sürüyor"); S.sira = S.top = null; return; } S.kur = { u, d: "iniyor", y: 0 }; ciz(); }
function siradaki() { if (!S.sira) return; const u = S.sira.shift(); if (u) { kurBasla(u); return; } S.sira = null; const t = S.top; S.top = null; if (!t) return; if (t.kal.length && elleVar()) { ciz(); kalanPen(t.kal.map(u => [u, (t.ne || {})[u] || "kurulum"])); return; } S.seritKal = true; serit(t.kal.length ? t.ok + " uygulama kuruldu. Kalan: " + t.kal.map(x => bul(x).ad).join(", ") : t.ok + " uygulamanın hepsi kuruldu"); }
/** Biri kurulamazsa ötekilere geçilir. */
function siraBasla(l) { S.top = { ok: 0, kal: [] }; const p = u => u === "kalkan" ? 2 : sormaz(u) ? 0 : 1; S.sira = [0, 1, 2].reduce((t, n) => t.concat(l.filter(u => p(u) === n)), []); siradaki(); }
function magazaYenile() { S.yen = UYG.length; S.ag = S.imza = false; S.pc = []; yerel("magazaYenile", IDS); }

// ---- kayıtlar (yedek) ---------------------------------------------------------------------------------------------------------
const GH = { sifre: "Şifre yanlış.", bozuk: "Dosya bozuk ya da yarım. Hiçbir kayda dokunulmadı.", degil: "Bu dosya bir Tatlı yedeği değil.", yeni: "Yedek daha yeni bir sürümle alınmış. Önce uygulamayı güncelle.", dosya: "Dosya açılamadı. Buluttaysa önce telefona indir.", yazma: "Dosyaya yazılamadı. Yer kalmamış olabilir.", ic: "Beklenmeyen bir sorun çıktı.", yer: "Telefonda yer yok. Eski kayıtlar duruyor.", baska: "Bu bölüm başka bir uygulamanın.", kapi: "Uygulamaya ulaşılamadı. Bir kez açıp yeniden dene.", yok: "Geri alınacak kayıt yok." };
const GKISA = { yeni: "Önce bu uygulamayı güncelle", bozuk: "Bölüm bozuk, eskisi duruyor", yer: "Yer yok, eskisi duruyor", kapi: "Uygulamaya ulaşılamadı, bir kez aç", baska: "Başka uygulamanın kaydı", ic: "Olmadı, eskisi duruyor" };
function surerKart(s) { const u = s.u ? bul(s.u).ad : ""; return `<div class="koli" role="status"><h2>${s.is === "yedek" ? s.den ? "Dosya denetleniyor" : "Yedek alınıyor" : s.is === "ac" ? "Yedek açılıyor" : "Geri yükleniyor"}</h2><p>${u ? kac(u) + " · " + s.n + " / " + s.top : s.is === "ac" ? "Dosyanın tamamı denetleniyor" : "Birazdan biter"}. Uygulamayı kapatma.</p><div class="cub"><i style="width:${s.top ? Math.round(100 * (s.den ? 1 : (s.n - .5) / s.top)) : 30}%"></i></div></div>`; }
function kayitS() {
  const b = bagli(), w = bekleyen(), s = K.sonYedek, gun = s ? Math.floor((Date.now() - s.z) / GUN) : 0;
  return ust("Kayıtlar") + (S.surer ? surerKart(S.surer) : `<div class="koli"><h2>${b.length ? sifSay(b.length) + " tek dosyada" : "Her şey tek dosyada"}</h2><p>${s ? "Son yedek " + (gun ? gun + " gün önce" : "bugün") + ", " + (s.n ? sifSay(s.n) : "yalnız görünüm ayarı") + "." : "Dosyayı telefona ya da kendi bulutuna koyarsın. Şifreni bilmeyen açamaz."}</p><button class="ana" data-a="yedek">Şifreli yedek al</button><button class="iki" data-a="geriac">Yedekten geri yükle</button></div>`)
    + (b.length ? `<h2 class="bs">Yedeğe girenler</h2><div class="grp">${b.map(x => `<div class="uy"><label class="git"><img src="i-${x.u}.png" alt=""><span><b>${kac(x.ad)}</b><small>${K.haric.includes(x.u) ? "Yedeğe girmeyecek" : "Hazır"}</small></span><input type="checkbox" data-d="haric" data-u="${x.u}" ${K.haric.includes(x.u) ? "" : "checked"}></label></div>`).join("")}</div>` : "")
    + (w.length ? `<h2 class="bs">Güncelleme bekliyor</h2><p class="not">Bu uygulamaların kayıtları henüz ortak yedeğe giremiyor. Güncellemeleri gelince kendiliğinden eklenirler. O zamana kadar her birinin kendi yedeğini kullan.</p><div class="grp">${w.map(x => `<div class="uy sonuk"><span class="git"><img src="i-${x.u}.png" alt=""><span><b>${kac(x.ad)}</b><small>Şimdilik kendi yedeği</small></span></span></div>`).join("")}</div>` : "")
    + (Object.keys(S.eski || {}).length ? `<h2 class="bs">Geri yüklemeyi geri al</h2><div class="grp">${Object.keys(S.eski).map(u => satir("gerial", "geri", bul(u).ad, tarihYaz(S.eski[u]) + " " + saatYaz(S.eski[u]) + " öncesindeki kayıtlara döner", `data-v="${u}"`)).join("")}</div><p class="not">Eski kayıtlar yedi gün saklanır.</p>` : "")
    + `<div class="grp" style="margin-top:18px">${satir("sayfa", "bilgi", "Yedekte ne var, ne yok?", "Anahtarlar ve parolalar girmez", 'data-v="ne"')}</div>`;
}
const neS = () => ust("Yedekte ne var?") + `<h2 class="bs">Giren</h2><div class="kart"><p>Uygulamalara yazdığın kayıtlar ve ayarlar. Cüzdan'ın fişleri, Tarayıcı'nın belgeleri ve çocuk uygulamasının fotoğrafları da girer; bunlar çoksa dosya büyür.</p></div><h2 class="bs">Girmeyen</h2><div class="kart"><p>Google anahtarı, bulut parolası ve cihaz eşleşmeleri. Radyodan yaptığın ses kayıtları, inen podcast bölümleri, inen müzik ve harita da girmez.</p></div><h2 class="bs">Şifre</h2><div class="kart"><p>Şifre hiçbir yere yazılmaz. Unutursan dosyayı kimse açamaz. Bir kâğıda yazıp güvenli yere koy.</p></div><h2 class="bs">Yeni telefonda</h2><div class="kart"><p>Önce bu uygulamayı kur. Mağaza'dan öbürlerini kur, her birini bir kez aç. Sonra Kayıtlar'dan yedeği geri yükle.</p></div>`;
const sifGuc = s => { let t = 0; for (const r of [/[a-zçğıöşü]/, /[A-ZÇĞİÖŞÜ]/, /\d/, /[^a-zçğıöşüA-ZÇĞİÖŞÜ\d]/]) if (r.test(s)) t++; const tek = new Set(s).size; return s.length < 8 ? 0 : /^\d+$/.test(s) || tek < 5 || /12345|qwert|asdfg|parola|sifre|şifre/i.test(s) ? 1 : s.length >= 14 || s.length >= 11 && t >= 3 ? 3 : 2; };
const GUC = [["En az 8 karakter olmalı", "kotu"], ["Kolay tahmin edilir. Birkaç kelime yan yana daha iyi", "kotu"], ["Fena değil, biraz daha uzun olabilir", ""], ["İyi şifre", "iyi"]];
function yedekPen() { pencere("yedek", `<h2>Yedeğe şifre koy</h2><p class="not">Unutursan dosyayı kimse açamaz. Bir yere yaz.</p><form id="g_yedek">${alan("f_s1", "Şifre", "", 'type="password" maxlength="200" autocapitalize="off" spellcheck="false"')}<p class="not" id="t_guc">Birkaç kelime yan yana iyi şifre olur</p>${alan("f_s2", "Şifre, bir daha", "", 'type="password" maxlength="200" autocapitalize="off" spellcheck="false" enterkeyhint="done"')}<label class="gozs"><input type="checkbox" class="goz" id="f_goz">Şifreyi göster</label><p class="not uyari" id="t_yh" hidden></p><button class="ana genis">Yerini seç ve yedekle</button></form>`); }
function geriS() {
  const g = S.geri || {}; if (S.surer) return ust("Geri yükle") + surerKart(S.surer);
  if (g.son) { const t = g.son.filter(x => !x.h), h = g.son.filter(x => x.h); return ust("Geri yükle") + `<div class="kart"><b>${t.length ? sifSay(t.length) + " geri yüklendi" : "Uygulama kaydı geri yüklenmedi"}</b>${g.gor ? '<p class="not">Görünüm ayarı da geldi.</p>' : ""}${t.length ? '<p class="not">Her birini bir kez aç. İzin isterlerse ver.</p>' : ""}</div>` + (t.length ? `<div class="grp">${t.map(x => uySat(bul(x.u))).join("")}</div>` : "") + (h.length ? `<h2 class="bs">Olmayanlar</h2><div class="grp">${h.map(x => `<div class="sat"><span><b>${x.u ? kac(bul(x.u).ad) : "Dosyanın kalanı"}</b><small class="kotu">${kac(x.u ? GKISA[x.h] || GKISA.ic : GH[x.h] || GH.ic)}</small></span></div>`).join("")}</div>` : "") + '<button class="ana genis" data-a="geribitir">Tamam</button>'; }
  if (g.l) {
    const yok = g.l.filter(x => !dr(x.u).kurulu), sec = g.l.filter(x => geriOlur(x) && !g.haric.includes(x.u));
    return ust("Geri yükle") + `<div class="kart"><b>${tarihYaz(g.bilgi.z, true)}, ${saatYaz(g.bilgi.z)}</b><p class="not">Dosya sağlam. Seçtiklerinin telefondaki şimdiki kayıtlarının yerine geçer. Eskiler yedi gün saklanır, geri alabilirsin.</p></div>`
      + (yok.some(x => dr(x.u).yeni) && !S.kur && !S.sira ? `<button class="iki genis" data-a="eksikkur">Eksik ${sifSay(yok.filter(x => dr(x.u).yeni).length)}yı kur</button>` : "")
      + `<div class="grp" style="margin-top:10px">${g.gorunum ? `<div class="uy"><label class="git"><span><b>Görünüm</b><small>Tema, yazı boyu ve ana renk</small></span><input type="checkbox" data-d="gerigor" ${g.gor ? "checked" : ""}></label></div>` : ""}${g.l.map(x => { const o = geriOlur(x), a = bul(x.u); return `<div class="uy ${o ? "" : "sonuk"}"><label class="git"><img src="i-${kac(x.u)}.png" alt=""><span><b>${kac(a.ad)}</b><small>${o ? (x.dosya ? x.dosya + " dosya, " : "") + boyYaz(x.boy) : kac(geriNeden(x))}</small></span>${o ? `<input type="checkbox" data-d="gerisec" data-u="${kac(x.u)}" ${g.haric.includes(x.u) ? "" : "checked"}>` : ""}</label>${o ? "" : dugme(a)}</div>`; }).join("")}</div>
      ${g.l.length ? "" : '<p class="not">Bu dosyada yalnız görünüm ayarı var.</p>'}<button class="ana genis" data-a="geribasla" ${sec.length || g.gor ? "" : "disabled"}>${sec.length ? sifSay(sec.length) + "yı geri yükle" : "Görünümü geri yükle"}</button>`;
  }
  if (g.dosya) return ust("Geri yükle") + `<div class="kart"><b>Dosya seçildi</b><form id="g_gerisif">${alan("f_gs", "Yedeğin şifresi", "", 'type="password" maxlength="200" autocapitalize="off" spellcheck="false" enterkeyhint="done"')}<label class="gozs"><input type="checkbox" class="goz" id="f_goz">Şifreyi göster</label>${g.hata ? `<p class="not uyari">${kac(g.hata)}</p>` : ""}<button class="ana genis">Aç ve denetle</button></form><p class="not">Bu adımda hiçbir kayda dokunulmaz.</p></div><button class="bag tek" data-a="gerisec">Başka dosya seç</button>`;
  return ust("Geri yükle") + `<div class="kart"><p>Yedek dosyasını seç. Adı “tatli-yedek” ile başlar.</p>${g.hata ? `<p class="not uyari">${kac(g.hata)}</p>` : ""}<button class="ana genis" data-a="gerisec">Dosya seç</button></div><p class="not">Yeni telefondaysan önce Mağaza'dan uygulamaları kur, her birini bir kez aç.</p>`;
}
const geriOlur = x => { const d = dr(x.u); return !!d.kapi && d.kod >= x.kod; };
const geriNeden = x => { const d = dr(x.u); return !d.kurulu ? "Önce uygulamayı kur" : !d.bizim ? "Başka anahtarla imzalı" : !d.kapi ? "Güncelleme bekliyor" : "Yedek daha yeni sürümden, önce güncelle"; };
const surdur = s => { S.surer = s; yerel("ekranAcik", !!s); };
function geriSifirla() { S.geri = {}; yerel("geriBirak"); }

// ---- anahtar ve görünüm --------------------------------------------------------------------------------------------------------
const RENK = ["#B3261E", "#C2410C", "#8A5A00", "#2E7D32", "#00796B", "#0B63C5", "#3F51B5", "#6A3FB5", "#AD1457", "#455A64"];
const ortak = () => ({ acik: K.ortak, tema: K.ayar.tema, yazi: K.ayar.yazi, renk: K.renk });
function gorunumYolla() { const m = JSON.stringify(ortak()); if (S.gidenG !== m) { S.gidenG = m; yerel("gorunumYaz", m); } }
const TEMA0 = tema; tema = function () { TEMA0(); if (typeof K.renk === "string") tasinRenkUygula(K.renk, koyuMu()); };      // eslint-disable-line no-func-assign
function anahtarS() {
  const v = yerel("anahtarVar") === true;
  return ust("Anahtar") + `<h2 class="bs">Google anahtarı</h2><div class="kart"><b>${v ? "Anahtar kayıtlı" : "Anahtar yok"}</b><p class="not">Bir kez yazarsın, Asistan ve Podcast buradan alır. Yalnız bu telefonda durur, yedeğe girmez, bir daha gösterilmez.</p>${S.dene ? `<p class="not ${S.dene[1]}">${kac(S.dene[0])}</p>` : ""}<div class="cift">${v ? '<button class="iki" data-a="anahsil">Sil</button><button class="ana" data-a="anahdene">Dene</button>' : '<button class="iki" data-a="anahal">Nasıl alınır?</button><button class="ana" data-a="anahyaz">Anahtarı yaz</button>'}</div>${v ? '<button class="bag tek" data-a="anahyaz">Değiştir</button>' : ""}</div>${yerelVar("anahtarVer") ? `<h2 class="bs">Öteki cihazım</h2><div class="grp">${v ? satir("anahver", "anah", "Anahtarı tablete ya da telefona ver", "Bu cihaz 6 haneli kod gösterir") : satir("anahalma", "anah", "Anahtarı öteki cihazdan al", "Orada görünen 6 haneli kodu buraya yaz")}</div>` : ""}
  <p class="not">Anahtarı daha önce yalnız Asistan'ın içine yazdıysan burada görünmez. Buraya bir kez yaz, ikisi de buradan alır.</p>
  <h2 class="bs">Ortak görünüm</h2><div class="grp">${anahtar("f_ortak", "Bütün uygulamalara uygula", "Kapalıyken her uygulama kendi ayarını kullanır", K.ortak)}${secim("a_tema", "Renk düzeni", "", [["oto", "Telefona uy"], ["acik", "Açık"], ["koyu", "Koyu"]], K.ayar.tema)}${secim("a_yazi", "Yazı boyu", "", [[1, "Normal"], [1.12, "Büyük"], [1.25, "Çok büyük"]], K.ayar.yazi)}</div>
  <div class="kart"><b>Ana renk</b><div class="renkler"><button class="yok ${K.renk ? "" : "sec"}" data-a="renk" data-v="" aria-pressed="${!K.renk}">Kendi rengi</button>${RENK.map(r => `<button style="background:${r}" class="${K.renk === r ? "sec" : ""}" data-a="renk" data-v="${r}" aria-label="Renk ${r}" aria-pressed="${K.renk === r}">${K.renk === r ? ik("tamam") : ""}</button>`).join("")}</div><p class="not">Seçince bu uygulamada hemen görürsün. Öbürleri güncellemeleri gelince uyar. Yazılar okunsun diye renk biraz koyulaşabilir ya da açılabilir.</p></div>`;
}

const h_yok = "Olmadı, yeniden dene.";
function anahverS() { return ust("Anahtarı ver") + `<div class="kart" style="text-align:center"><p class="not">Öteki cihazda bu kodu yaz</p><b style="display:block;font-size:2.8rem;letter-spacing:.1em">${kac(String(S.kod || "").replace(/(...)(...)/, "$1 $2"))}</b><p class="not">5 dakika geçerli, bir kez kullanılır</p></div><div class="kart"><p>Öteki cihazda <b>Taşınan Dükkân → Anahtar → Anahtarı öteki cihazdan al</b>.</p><p class="not">İki cihaz aynı Wi-Fi'de olsun ve bu ekran açık kalsın. Anahtar şifreli gider, internete çıkmaz.</p></div>`; }
function anahalS() { return ust("Anahtarı al") + `<div class="kart"><p>Anahtarın olduğu cihazda <b>Taşınan Dükkân → Anahtar → Anahtarı tablete ya da telefona ver</b>'e dokun, çıkan kodu buraya yaz.</p><form id="g_anahal">${alan("f_ak", "6 haneli kod", "", 'inputmode="numeric" maxlength="7" autocomplete="off" enterkeyhint="done"')}${S.alH ? `<p class="not uyari" role="alert">${S.alH}</p>` : ""}<button class="ana genis" ${S.alan ? "disabled" : ""}>${S.alan ? "Aranıyor…" : "Al"}</button></form></div>`; }

// ---- sonuçlar --------------------------------------------------------------------------------------------------------------------
window.isGeldi = o => {
  if (!o || !o.is) return; const say = ustSayfa() && ustSayfa().ad;
  if (o.is === "yenile") { S.yen = o.kalan; if (o.d === "ag") S.ag = true; if (o.d === "pc") S.pc.push(o.u); if (o.d === "imza") S.imza = true; if (!o.kalan) { durumOku(); if (!yaziyor() && !S.pencere) ciz(); } }
  else if (o.is === "kur") {
    if (o.d === "iniyor" || o.d === "onay" || o.d === "kuruluyor") { S.kur = { u: o.u, d: o.d, y: o.y }; if (o.d === "kuruluyor" && S.sira && S.sira[0] && yerelVar("hazirla")) yerel("hazirla", S.sira[0]); }
    else { S.kur = null; durumOku(); if (S.sira) { S.seritKal = true; if (o.d === "tamam") S.top.ok++; else { S.top.kal.push(o.u); (S.top.ne = S.top.ne || {})[o.u] = o.d; } if (o.d === "yer") { S.sira = S.top = null; serit(KURSON.yer); } else siradaki(); } else if (o.d === "tamam") { serit(bul(o.u).ad + " kuruldu"); S.seritKal = true; } else if ((o.d === "takildi" || o.d === "kurulum" || o.d === "engel") && elleVar()) { ciz(); kalanPen([[o.u, o.d]]); } else { serit(bul(o.u).ad + ": " + (KURSON[o.d] || KURSON.kurulum)); S.seritKal = true; } }
    if (!yaziyor() && !S.pencere) ciz();
  }
  else if (o.is === "elle") { serit("Dosya açılamadı, güncellemeyi yeniden başlat"); if (S.elle) setTimeout(elleSonraki, 300); }
  else if (o.is === "anahver") { S.kod = ""; if (say === "anahver") sayfaGeri(); S.seritKal = true; serit(o.d === "tamam" ? "Anahtar öteki cihaza geçti" : "Kodun süresi doldu ya da yanlış yazıldı. Yeni kod al."); }
  else if (o.is === "anahal") { S.alan = false; const h = { kod: "Kod yanlış. Öteki cihazda yeni kod al.", yok: "Öteki cihaz bulunamadı. İkisi aynı Wi-Fi'de olsun, kod ekranı açık kalsın.", bozuk: "Gelen anahtar uygun değil." }[o.d]; if (o.d === "tamam") { S.dene = null; if (say === "anahal") sayfaGeri(); S.seritKal = true; serit("Anahtar bu cihaza geldi"); } else { S.alH = h || h_yok; if (say === "anahal") ciz(); } }
  else if (o.is === "yedek") {
    if (o.d === "basladi") surdur(S.surer || { is: "yedek" }); else if (o.d === "uyg") surdur({ is: "yedek", u: o.u, n: o.n, top: o.top }); else if (o.d === "denet") surdur({ is: "yedek", den: true, top: 1 });
    else {
      surdur(null); if (o.d === "vazgec") serit("Yedek alınmadı"); else if (o.d === "yok") serit("Dosya seçme ekranı açılamadı"); else if (o.d === "hata") serit(GH[o.h] || GH.ic);
      else if (o.den === "bozuk") pencere("ysonuc", '<h2>Yedek alınamadı</h2><p class="not uyari">Yazılan dosya geri okununca bozuk çıktı ve silindi. Başka bir yere kaydetmeyi dene.</p><button class="ana genis" data-a="kapat">Tamam</button>');
      else { K.sonYedek = { z: Date.now(), n: o.tamam.length }; kaydet(); pencere("ysonuc", `<h2>${o.kalan.length ? "Yedek eksik alındı" : "Yedek hazır"}</h2><p class="not">${o.tamam.length ? sifSay(o.tamam.length) + ", " + boyYaz(o.boy) + "." : "Bağlı uygulama olmadığı için yalnız görünüm ayarı yazıldı."} ${o.den === "tamam" ? "Dosya geri okunup denetlendi." : "Dosya yazıldı ama geri okunamadı; buluttaysa yüklenince geri yüklemeyi açıp dene."}</p>${o.kalan.length ? `<p class="not uyari">Alınamayanlar: ${kac(o.kalan.map(u => bul(u).ad).join(", "))}. Bir kez açıp yeniden yedekle.</p>` : ""}<p class="not">Dosyayı bu telefonun dışında da sakla.</p><button class="ana genis" data-a="kapat">Tamam</button>`); }
    } ciz();
  }
  else if (o.is === "dosya") { S.geri = o.d === "secildi" ? { dosya: true } : { hata: o.d === "yok" ? "Dosya seçme ekranı açılamadı." : "" }; if (say === "geri") ciz(); }
  else if (o.is === "ac") {
    surdur(null); if (o.d === "hata") S.geri = o.h === "sifre" ? { dosya: true, hata: GH.sifre } : { hata: GH[o.h] || GH.ic };
    else { durumOku(); const g = o.bilgi && cozJ(o.bilgi.gorunum, null); S.geri = { l: o.l, bilgi: { z: Number(o.bilgi && o.bilgi.z) || Date.now() }, haric: [], gorunum: duzNesne(g) ? g : null, gor: duzNesne(g) }; } if (say === "geri") ciz();
  }
  else if (o.is === "geri") {
    if (o.d === "uyg") { surdur({ is: "geri", u: o.u, n: o.n, top: o.top }); if (say === "geri") ciz(); return; }
    surdur(null); geriSon(o.d === "hata" ? [{ u: "", h: o.h }] : o.l);
  }
  else if (o.is === "eskiler") { S.eski = duzNesne(o.l) ? o.l : {}; if (S.sekme === "kayit" && !S.yol.length && !S.pencere) ciz(); }
  else if (o.is === "geriAl") { surdur(null); serit(o.h || o.d === "hata" ? GH[o.h] || GH.ic : bul(o.u).ad + " eski kayıtlarına döndü"); S.seritKal = true; eskiSor(); ciz(); }
  else if (o.is === "dene") { S.dene = o.kod === 200 ? ["Google anahtarı kabul etti.", "iyi"] : o.kod === 0 ? ["İnternete ulaşılamadı.", "kotu"] : o.kod === 429 ? ["Anahtar geçerli görünüyor ama şu an sınırı dolmuş.", ""] : o.kod === 400 || o.kod === 401 || o.kod === 403 ? ["Google anahtarı kabul etmedi.", "kotu"] : ["Google şu an yanıt vermiyor. Sonra dene.", ""]; if (S.sekme === "anahtar" && !S.pencere) ciz(); }
};
function geriSon(l) { const g = S.geri || {}; if (g.gor && g.gorunum) gorunumKoy(g.gorunum); S.geri = { son: l, gor: g.gor }; yerel("geriBirak"); eskiSor(); ciz(); }
function gorunumKoy(g) { if (["oto", "acik", "koyu"].includes(g.tema)) K.ayar.tema = g.tema; if ([1, 1.12, 1.25].includes(g.yazi)) K.ayar.yazi = g.yazi; if (g.renk === "" || RENK.includes(g.renk)) K.renk = g.renk; K.ortak = g.acik === true; kaydet(); gorunumYolla(); tema(); }
const eskiSor = () => { if (bagli().length) yerel("eskiler", JSON.stringify(bagli().map(x => x.u))); else S.eski = {}; };
window.ondeGeldi = () => { durumOku(); if (S.elle && S.elle.u && Date.now() - S.elle.z > 700) { S.elle.u = ""; setTimeout(() => { durumOku(); elleSonraki(); }, 900); } if (S.kur && !yerel("kurulan")) { const u = S.kur.u; S.kur = null; if (S.sira) { if (yeniVar(u) || !dr(u).kurulu) S.top.kal.push(u); else S.top.ok++; siradaki(); } } if (!yaziyor() && !S.pencere) ciz(); };
const goz = x => { for (const i of ["f_s1", "f_s2", "f_gs"]) { const e = document.getElementById(i); if (e) e.type = x.checked ? "text" : "password"; } };
const listeSec = (l, u, v) => v ? l.filter(x => x !== u) : l.includes(u) ? l : l.concat(u);

Tatli.baslat({
  id: "tasin", ad: "Taşınan Dükkân", varsayilan: { haric: [], sonYedek: null, ortak: false, renk: "", gizli: [], gordu: {} },
  ikon: { koli: "M21 7.500 12 2.500 3 7.500v9l9 5 9-5zM12 4.800 17.900 8 12 11.300 6.100 8zM5 9.700l6 3.300v6l-6-3.300zm8 9.300v-6l6-3.300v6z", dukkan: "M4 4h16l1.500 5a3 3 0 0 1-1.500 2.800V20H4v-8.200A3 3 0 0 1 2.500 9zm2 8.400V18h6v-4h4v4h2v-5.600a3.200 3.200 0 0 1-3-1.200 3.500 3.500 0 0 1-6 0 3.200 3.200 0 0 1-3 1.200z", anah: "M14.500 3a6.500 6.500 0 0 0-6.200 8.500L2 17.800V22h4.500v-2.500H9V17h2.500l1-1.300A6.500 6.500 0 1 0 14.500 3zm2 6.500a2 2 0 1 1 0-4 2 2 0 0 1 0 4z" },
  yenilik: { 6: [["Neler geldi", "Uygulamalar kendiliğinden yenileniyor; her birine son gelenler artık tek sayfada."], ["Arama", "“fiş”, “radar”, “zil” yaz, o işi yapan uygulama çıksın."], ["Cihaza göre kur", "Telefon, tablet, araba ya da çocuk için hazır liste seç. İstemediğin uygulamayı gizle."], ["Nasıl kullanılır", "Uygulamaya dokununca kısa kullanım yazar."]], 5: [["Güncelleme takılmıyor", "Cihaz bir kuruluma yanıt vermezse mağaza sırayı sürdürür, kalanları cihazın kendi yükleyicisiyle kurdurur."], ["Daha az bekleme", "Sıradaki uygulama, öndeki kurulurken iner."], ["Anahtar öteki cihaza geçer", "Google anahtarını telefondan tablete 6 haneli kodla geçirebilirsin. Anahtar sekmesinde."]], 4: [["Altı uygulama daha", "Tatlı Ağ, Tatlı Ev, Tatlı Ölçüm, Tatlı Yol, Aura ve TatliCut artık bilgisayar kapalıyken de buradan kurulur ve güncellenir."]], 3: [["Kendiliğinden güncelleme", "Telefon Wi-Fi'dayken, ekran kapalıyken uygulamaların kendiliğinden güncellenir. Ayarlar'dan kapatabilirsin."], ["Kaç soru çıkacağı belli", "Güncellemeden önce kaç uygulamanın sormadan kurulacağı yazar."], ["İzin kaydı korunuyor", "Uygulamalar artık mağazanın izin kaydını bozmuyor. Mağazadan bir kez güncellenen uygulama yeniden sormamalı."]] },
  sekmeler: [{ id: "magaza", ad: "Mağaza", ikon: "dukkan", ciz: magazaS }, { id: "kayit", ad: "Kayıtlar", ikon: "koli", ciz: kayitS, acildi: eskiSor }, { id: "anahtar", ad: "Anahtar", ikon: "anah", ciz: anahtarS }, { id: "ayar", ad: "Ayarlar", ikon: "ayar", ciz: () => ust("Ayarlar") + otoS() + gunlukS() + temelAyarlar() }],
  sayfalar: { uyg: { ciz: uygS }, yenilikler: yenilikP, sec: secP, ne: { ciz: neS }, anahver: { ciz: anahverS, geri: () => { S.kod = ""; yerel("anahtarVerDur"); return false; } }, anahal: { ciz: anahalS }, geri: { ciz: geriS, geri: () => { if (S.surer) { serit("Bitmesini bekle"); return true; } geriSifirla(); return false; } } },
  mesgul: () => !!(S.surer || S.kur || S.geri && S.geri.l),
  basla() {
    K.haric = K.haric.filter(x => typeof x === "string"); K.gizli = K.gizli.filter(x => typeof x === "string"); Object.keys(K.gordu).forEach(k => { if (typeof K.gordu[k] !== "number") delete K.gordu[k]; }); if (!duzNesne(K.sonYedek) || !(K.sonYedek.z > 0)) K.sonYedek = null; if (K.renk !== "" && !RENK.includes(K.renk)) K.renk = "";
    if (!["oto", "acik", "koyu"].includes(K.ayar.tema)) K.ayar.tema = "oto"; if (![1, 1.12, 1.25].includes(K.ayar.yazi)) K.ayar.yazi = 1;
    durumOku(); gorunumYolla(); const u = yerel("kurulan"); if (u) S.kur = { u, d: "onay", y: 100 }; if (yerel("suruyor")) S.surer = { is: "yedek" }; magazaYenile();
  },
  eylem: Object.assign({}, VEY, {
    magyenile: () => { if (S.yen > 0) return; magazaYenile(); ciz(); }, kur: d => { S.sira = S.top = null; kurBasla(d.v); }, vazgeckur: () => { S.sira = S.top = null; yerel("kurVazgec"); }, ac: d => { if (yerel("uygAc", d.v) !== true) serit("Uygulama açılamadı"); }, paketac: d => { if (yerel("paketAc", d.v) !== true) serit("Uygulama açılamadı"); },
    hepsi: () => { siraBasla(UYG.filter(x => yeniVar(x.u)).map(x => x.u)); }, eksikkur: () => { siraBasla(S.geri.l.filter(x => !dr(x.u).kurulu && dr(x.u).yeni).map(x => x.u)); },
    yedek: () => { if (!bagli().length) sor("Bağlı uygulama yok", "Yine de al", yedekPen, "Uygulamaların güncellemeleri gelmeden bu dosyaya yalnız görünüm ayarı yazılır. Kayıtların için şimdilik her uygulamanın kendi yedeğini kullan."); else yedekPen(); },
    geriac: () => { S.geri = {}; sayfaAc("geri"); }, gerisec: () => { S.geri = {}; ciz(); yerel("geriSec"); }, geribitir: () => { S.geri = {}; sayfaGeri(); },
    geribasla: () => { const g = S.geri, l = g.l.filter(x => geriOlur(x) && !g.haric.includes(x.u)).map(x => x.u); if (!l.length) { geriSon([]); return; } sor(sifSay(l.length) + " geri yüklensin mi?", "Geri yükle", () => { if (yerel("geriYukle", JSON.stringify(l)) !== true) { serit("Başlatılamadı. Dosyayı yeniden seç."); return; } surdur({ is: "geri", top: l.length, n: 1 }); ciz(); }, "Telefondaki şimdiki kayıtlarının yerine geçer. Açık uygulamalar kapanır."); },
    gerial: d => sor(bul(d.v).ad + " eski kayıtlarına dönsün mü?", "Geri al", () => { if (yerel("geriAl", d.v) === true) { surdur({ is: "geri" }); ciz(); } else serit("Şu an başka bir iş sürüyor"); }, "Geri yüklemeden sonra yazdıkların kenara alınır."),
    elle: () => { const l = S.kalan || []; pencereKapat(); if (!l.length) return; S.elle = { l: l.slice(), hep: l, ok: 0, u: "", z: 0 }; elleSonraki(); }, yeniden: () => { const l = S.kalan || []; pencereKapat(); if (l.length) siraBasla(l); },
    anahver: () => { const k = String(yerel("anahtarVer") || ""); if (!/^\d{6}$/.test(k)) { serit("Kod alınamadı. Wi-Fi'yi denetle."); return; } S.kod = k; sayfaAc("anahver"); }, anahalma: () => { S.alH = ""; S.alan = false; sayfaAc("anahal"); },
    renk: d => { K.renk = d.v; kaydet(); gorunumYolla(); tema(); ciz(); },
    anahyaz: () => pencere("anah", `<h2>Google anahtarı</h2><form id="g_anah">${alan("f_an", "Anahtar", "", 'type="password" maxlength="220" autocapitalize="off" spellcheck="false" enterkeyhint="done"')}<button type="button" class="iki genis" data-a="anahpano">Kopyaladığımı yapıştır</button><button class="ana genis">Kaydet</button></form>`), anahpano: () => { $("#f_an").value = String(yerel("panoOku") || "").trim(); },
    anahsil: () => sor("Anahtar silinsin mi?", "Sil", () => { yerel("anahtarYaz", ""); S.dene = null; ciz(); }, "Asistan ve Podcast buradan artık alamaz."), anahdene: () => { S.dene = ["Deneniyor…", ""]; ciz(); yerel("anahtarDene"); }, anahal: () => { if (yerel("ac", "https://aistudio.google.com/apikey") !== true) serit("Tarayıcı açılamadı"); }
  }),
  degis: {
    vsec: x => { S.sec = listeSec(S.sec || [], x.dataset.u, !x.checked); ciz(); },
    f_oto: x => { yerel("otoYaz", x.checked); ciz(); },
    a_tema: x => { K.ayar.tema = x.value; tema(); kaydet(); gorunumYolla(); }, a_yazi: x => { K.ayar.yazi = Number(x.value); tema(); kaydet(); gorunumYolla(); }, f_ortak: x => { K.ortak = x.checked; kaydet(); gorunumYolla(); }, f_goz: goz,
    haric: x => { K.haric = listeSec(K.haric, x.dataset.u, x.checked); kaydet(); ciz(); }, gerisec: x => { S.geri.haric = listeSec(S.geri.haric, x.dataset.u, x.checked); ciz(); }, gerigor: x => { S.geri.gor = x.checked; ciz(); }
  },
  girdi: { f_mara: x => { S.ara = x.value.trim(); listeYaz(); }, f_s1: x => { const g = GUC[sifGuc(x.value)], t = $("#t_guc"); t.textContent = g[0]; t.className = "not " + g[1]; } },
  gonder: {
    g_yedek: () => {
      const a = deger("f_s1"), h = a.length < 8 ? "Şifre en az 8 karakter olmalı." : a !== deger("f_s2") ? "İki şifre aynı değil." : a !== a.trim() ? "Şifrenin başında ya da sonunda boşluk var." : ""; if (h) { const t = $("#t_yh"); t.textContent = h; t.hidden = false; return; }
      pencereKapat(); if (yerel("yedekAl", a, JSON.stringify(bagli().filter(x => !K.haric.includes(x.u)).map(x => x.u)), JSON.stringify(ortak())) !== true) serit("Şu an başka bir iş sürüyor");
    },
    g_gerisif: () => { const a = deger("f_gs"); if (!a) return; if (yerel("geriAc", a) !== true) { serit("Dosyayı yeniden seç"); return; } surdur({ is: "ac" }); ciz(); },
    g_anahal: () => { const k = deger("f_ak").replace(/\s/g, ""); if (!/^\d{6}$/.test(k)) { S.alH = "6 rakam yaz."; ciz(); return; } S.alH = ""; S.alan = true; yerel("anahtarAl", k); ciz(); },
    g_anah: () => { const a = deger("f_an").trim(); if (!a) return; if (yerel("anahtarYaz", a) === true) { S.dene = null; pencereKapat(); ciz(); serit("Anahtar kaydedildi"); } else serit("Bu bir Google anahtarına benzemiyor"); }
  }
});
