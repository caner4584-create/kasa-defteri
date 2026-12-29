"use strict";
/* Konuşan arkadaş: önceden yazılmış yanıtlar. İnternete soru göndermez, yapay zekâ servisi kullanmaz.
   Sesi yazıya telefonun hizmeti çevirir; konuşma kaydedilmez, ekran kapanınca unutulur. */
const SOH = { l: [], bek: null, din: false, son: "" };
const temizS = m => " " + sade(m).replace(/[^a-z0-9+x*:/ -]/g, " ").replace(/\s+/g, " ").trim() + " ";
const var_ = (m, ...k) => k.some(x => m.includes(x));
const SAYIS = { sifir: 0, bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yirmi: 20, otuz: 30, kirk: 40, elli: 50, altmis: 60, yetmis: 70, seksen: 80, doksan: 90, yuz: 100 };
/** "yirmi beş" → 25; rakam ya da yazı. Okunmazsa null */
function sayiSoz(s) { const l = s.trim().split(" "); if (!l[0]) return null; if (/^\d+$/.test(s.trim())) return Number(s); let t = 0; for (const w of l) { if (!(w in SAYIS)) return null; t = w === "yuz" ? (t || 1) * 100 : t + SAYIS[w]; } return t; }
/** Dört işlem: "7 kere 8", "on iki artı beş", "20 bölü 4" */
function hesap(m) {
  const r = /((?:\d+|sifir|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on|yirmi|otuz|kirk|elli|altmis|yetmis|seksen|doksan|yuz)(?: (?:sifir|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on|yirmi|otuz|kirk|elli|altmis|yetmis|seksen|doksan|yuz))*) (kere|carpi|x|\*|arti|eksi|bolu|\+|-|\/) ((?:\d+|[a-z]+)(?: [a-z]+)*)/.exec(m.replace(/(\d)([x*+/-])(\d)/g, "$1 $2 $3")); if (!r) return null;
  let b = null; const w = r[3].split(" "); for (let n = w.length; n > 0 && b == null; n--) b = sayiSoz(w.slice(0, n).join(" ")); const a = sayiSoz(r[1]); if (a == null || b == null) return null; const o = r[2];
  if (o === "bolu" || o === "/") { if (!b) return "Sıfıra bölünmez! Hiçbir sayı sıfıra bölünemez."; const k = Math.floor(a / b), n = a % b; return a + " bölü " + b + ", " + k + " eder" + (n ? ", " + n + " kalır." : "."); }
  if (o === "arti" || o === "+") return a + " artı " + b + ", " + (a + b) + " eder."; if (o === "eksi" || o === "-") return a >= b ? a + " eksi " + b + ", " + (a - b) + " eder." : b + " sayısı " + a + " sayısından büyük. Bu işlemi büyüyünce öğreneceksin!"; return a + " kere " + b + ", " + a * b + " eder.";
}
const gunSoz = m => { const s = new Date(); if (var_(m, " yarin")) return [gunEkle(s, 1), "Yarın"]; if (var_(m, " bugun")) return [s, "Bugün"]; const i = GUNAD.map(x => sade(x)).findIndex(x => (" " + m).includes(" " + x) && !(x === "cuma" && m.includes("cumartesi")) && !(x === "pazar" && m.includes("pazartesi"))); if (i < 0) return null; let d = s; while (haftaGun(d) !== i) d = gunEkle(d, 1); return [d, GUNAD[i]]; };
const listeSoz = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " ve " + l[l.length - 1];
const ACMA = [["carpim", ["carpim", "carpma", "roket"]], ["kelime", ["kelime av", "kelime bul"]], ["eszit", ["es anlam", "zit anlam", "es mi", "zit mi"]], ["saat", ["saat oyun", "saat kac oyun", "saat ogren"]], ["bakkal", ["bakkal", "para ustu"]], ["hafiza", ["hafiza"]], ["ciz", ["oyun ciz", "oyunumu ciz", "kendi oyun"]], ["kale", ["kale sav", "kule sav", "kaleyi koru"]], ["bowling", ["bowling", "bovling"]], ["golf", ["golf"]], ["kaptan", ["kaptan", "gemi oyun", "tekne oyun"]], ["satranc", ["satranc"]], ["dosya", ["dosya kapan", "dedektif"]], ["duzenek", ["duzenek"]], ["futbol", ["piksel futbol", "futbol oyun"]], ["yol", ["yol arkadas"]], ["plaka", ["plaka av", "plaka oyun", "plakalari ac"]], ["isinlan", ["isinla", "pasaport"]], ["takim", ["takimim", "mac gunlu", "mac tahmin", "takim haber"]], ["kitap", ["kitap"]], ["tarih", ["tarih"]], ["canlan", ["cizimim", "akvaryum", "canlansin"]], ["hikaye", ["hikaye", "masal"]], ["mucit", ["mucit", "deney yap", "deney ac", "deneyler", "deney goster", "deney oner"]], ["muzik", ["muzik atol", "piyano", "davul", "sarki yap", "beste yap"]], ["resim", ["resim atol", "resim yap", "resim ciz", "boyama", "adim adim ciz", "mandala"]], ["gizli", ["gizli mesaj", "sifre", "mors"]], ["duello", ["duello", "kapisalim", "yarisalim"]], ["takvim", ["takvim"]], ["nesapsak", ["ne yapsak", "ne yapsam", "ne yapabilirim"]]];
ACMA.push(["kasaba", ["kasaba"]], ["kod", ["kod usta", "kod yaz", "kodla", "robot oyun"]], ["zeka", ["zeka kose", "zeka oyun", "sudoku", "tangram", "piramid", "fark bul", "farki bul", "bulmaca"]]);
ACMA.unshift(["pati", ["pati ", "dostum pati"]], ["dolap", ["kahraman dolab", "dolab", "sapka tak", "kiyafet"]], ["album", ["cikartma", "album"]], ["gunce", ["gunlugum", "gunluk yaz", "gunlugu ac"]], ["haritabul", ["haritada bul", "harita oyun", "illeri ogren"]], ["fotoav", ["fotograf avi", "foto avi", "fotograf avla"]], ["sayac", ["odev sayac", "sayac", "calisma sur"]], ["belge", ["haftanin belge", "belgem"]]);
ACMA.unshift(["uzay", ["uzay kasif", "uzay oyun", "gezegen oyun", "gezegene in"]], ["kart", ["kart yaris", "araba yaris", "yaris oyun"]], ["hokey", ["hokey"]], ["deniz", ["derin deniz", "denizalti", "deniz album"]], ["ritim", ["ritim"]]);
ACMA.unshift(["kdedektif", ["kelime dedektif", "gunun kelime"]], ["kzincir", ["kelime zincir"]], ["kule", ["bilgi kule"]], ["kizma", ["kizma birader"]], ["amiral", ["amiral"]], ["dama", ["dama ", "turk dama"]], ["dorttas", ["dort tas", "4 tas"]]);
ACMA.unshift(["vagon", ["vagon", "kalanli bol", "tren oyun"]], ["vapur", ["vapur"]], ["ingkel", ["ingilizce kelime", "ingilizce sozcuk"]]);
ACMA.unshift(["kapmaca", ["kapmaca"]], ["probadim", ["adim adim", "problem adim", "problem oyun"]], ["geotahta", ["geometri tahta", "simetri", "cevre hesap"]]);
ACMA.unshift(["carptab", ["carpim tablo"]], ["altalta", ["alt alta", "eldeli toplama", "onluk boz"]], ["hece", ["hece tren", "hecele", "heceye ayir"]], ["sozsira", ["sozluk sira", "alfabe sira"]], ["kesirp", ["kesir pastane", "kesir oyun"]], ["dinleyaz", ["dinle ve yaz", "dinle yaz", "dikte"]], ["kroki", ["kroki", "yon bul", "yonleri ogren"]], ["tatil", ["tatil plan"]]);
/** Tehlike ve üzüntü önce gelir. Yanıt: {y: yazı, ac: () => …} */
function arkadasYanit(ham) {
  const m = temizS(ham), ad = K.profil.ad, t = takimim();
  // 1. Güvenlik
  if (var_(m, " yangin", " imdat", " bogul", " bayildi", " kaza oldu", " cok kan", "nefes alam", " elektrik carp")) return { y: "Bu çok önemli! Hemen yanındaki büyüğe seslen. Yanında kimse yoksa telefondan 112'yi ara ve nerede olduğunu söyle.", son: "yardim" };
  if (var_(m, " vurdu", " vuruyor", " dovdu", " dovuyor", " dalga gec", " zorba", " tehdit", " itekle", " itti", " kotu davran", " dokundu", " kimseye soyleme", " sir tut", " yabanci biri", " korkutuyor", " canimi yak")) return { y: "Bunu bana anlattığın için aferin. Senin bir suçun yok. Bunu bugün mutlaka annene, babana ya da öğretmenine anlat; onlar sana yardım eder.", son: "yardim" };
  if (/ (basim|karnim|disim|kulagim|kolum|bacagim|ayagim|bogazim) (cok )?agri/.test(m) || var_(m, " hastayim", " kustum", " atesim var", " dustum", " kaniyor", " midem")) return { y: "Geçmiş olsun. Hemen bir büyüğüne söyle, o ne yapılacağını bilir.", son: "yardim" };
  if (var_(m, " ilac", " hap ")) return { y: "İlaçlara yalnız büyükler karar verir. Lütfen annene ya da babana sor.", son: "yardim" };
  if (var_(m, " uzgun", " mutsuz", " agladim", " agliyorum", " canim sikkin", " yalniz hissed", " kimse beni sevm", " ozledim", " korkuyorum", " korktum", " kustuk")) return { y: "Bunu hissetmen çok normal, herkes bazen böyle olur. Sevdiğin bir büyüğüne anlatırsan ve ona sarılırsan iyi gelir. İstersen sana bir şaka anlatayım mı?", bek: "saka" };
  if (var_(m, " sinirliyim", " kizginim", " kizdim")) return { y: "Kızmak olabilir. Gel birlikte beş kere yavaşça nefes alalım. Sonra ne olduğunu bir büyüğüne anlat, olur mu?" };
  // 2. Bekleyen soru
  if (SOH.bek) {
    const b = SOH.bek; SOH.bek = null;
    if (b.ne === "bilmece") { if (b.c.some(x => m.includes(" " + sade(x)))) { yildizVer(1, "bilmece"); return { y: "Bildin! " + buyukIlk(b.c[0]) + ". Bir yıldız senin. Bir tane daha ister misin?", bek: "bilmece2" }; } if (var_(m, " bilm", " pes", " soyle", " nedir") || b.h >= 1) return { y: "Cevap: " + b.c[0] + "! Bir tane daha ister misin?", bek: "bilmece2" }; if (!baskaIs(m)) { b.h = 1; SOH.bek = b; return { y: "Yaklaştın mı acaba? İpucu: " + sade(b.c[0]).length + " harfli, " + buyuk(b.c[0][0]) + " ile başlıyor. Bir daha dene ya da pes de.", tut: 1 }; } }
    else if (b.ne === "sev") { if (/^ (vazgec|bosver|hicbiri)/.test(m)) return { y: "Peki." }; const v = ham.trim().replace(/[.!?]+$/, "").slice(0, 40); if (v && !baskaIs(m)) { K.arkadas.sev[b.a] = v; kaydet(); return { y: buyukIlk(v) + "! Güzel seçim. Bunu aklımda tutacağım." }; } }
    else if (/^ (evet|olur|tamam|hadi|isterim|anlat|he |ister|lutfen)/.test(m)) { if (b.ne === "saka") return sakaY(); if (b.ne === "bilmece2") return bilmeceY(); if (b.ac) return { y: "Haydi!", ac: b.ac }; } else if (/^ (hayir|yok|istemiyorum|istemem|simdi degil|bosver)/.test(m)) return { y: "Tamam, sen bilirsin. Başka ne konuşalım?" };
  }
  // 2b. Dersler: konu çalışma, günün görevi, okuma metni
  const dk = dersSoz(m); if (dk) return dk;
  // 3. Okul
  const g = gunSoz(m);
  if (var_(m, " canta")) { const d = hedefGun(), c = cantaListe(d); return c.length ? { y: GUNAD[haftaGun(d)] + " günü için: " + listeSoz(c) + ".", ac: null } : { y: "O gün ders yok, çantan dinleniyor." }; }
  if (var_(m, " odev") && !var_(m, " sayac")) { if (var_(m, " ekle", " yaz ", " kaydet")) return { y: "Ödevini yazalım.", ac: () => { sekmeGec("bugun"); odevPencere(); } }; const l = odevSira(); return { y: l.length ? l.length + " ödevin var. " + l.slice(0, 4).map(o => o.ders + (o.ne ? ", " + o.ne : "") + ", " + (gunFark(o.gun) < 0 ? "günü geçti" : gunAdi(o.gun))).join(". ") + "." : "Bekleyen ödevin yok. Oh, ne güzel!" }; }
  if (/ ders(ler)?(im|imiz|lerim|leri)? /.test(m) && (g || var_(m, " ne ", " hangi", " var")) || var_(m, " ders program")) { const x = g || [hedefGun(), GUNAD[haftaGun(hedefGun())]], l = dersleri(x[0]); if (!programVar()) return { y: "Ders programın daha boş. Bir büyüğünle dolduralım mı?", bek: () => { sekmeGec("bugun"); sayfaAc("ders"); } }; return { y: l.length ? x[1] + " şu derslerin var: " + listeSoz(l) + "." : x[1] + " ders yok. Dinlen ve oyna!" }; }
  if (/ (tatil|karne|okul)\w* /.test(m) && / (kac gun|ne zaman|kac hafta) /.test(m)) { const s = tkYazi(); return { y: / karne\w* /.test(m) ? tkKarne() : s || "Yeni okul yılının takvimi daha eklenmedi. Bir büyüğüne sor." }; }
  if (var_(m, " okul var mi", " tatil mi")) { const x = g || [new Date(), "Bugün"], l = dersleri(x[0]); return { y: l.length ? x[1] + " okul var." : x[1] + " okul yok." }; }
  if (var_(m, " alarm", " uyandir")) return { y: "Alarm sayfasını açıyorum.", ac: () => { sekmeGec("bugun"); sayfaAc("alarm"); } };
  if (var_(m, " kavanoz", " odulum", " oduller", " odul ne", " islerim ne", " yapacagim is")) { const n = K.isler.filter(x => !x.bek && !isBitti(x)).length; return { y: kavSoz(kavHedef()) + "." + (n ? " Yapabileceğin " + n + " iş var." : "") + " Kavanozunu açıyorum.", ac: () => { sekmeGec("bugun"); sayfaAc("kavanoz"); } }; }
  if (var_(m, " notlarim", " not kutu", " notum var", " bana not", " not var mi", " not geldi", " zarf")) { const n = notGelen().length; return n ? { y: n > 1 ? "Evet, " + n + " zarfın var! Ana sayfanda bekliyor." : "Evet, bir zarfın var! Ana sayfanda bekliyor.", ac: () => sekmeGec("bugun") } : { y: "Yeni zarf yok. Eski notlarını açıyorum.", ac: () => { sekmeGec("bugun"); sayfaAc("notlar"); } }; }
  if (var_(m, " kac yildiz", " yildizim", " rozet")) return { y: K.yildiz.var + " yıldızın var. Bugüne kadar " + K.yildiz.top + " yıldız topladın!" };
  // 4. Takım
  if (t && var_(m, " mac ", " maci", " macim") && !var_(m, " gunlu", " tahmin")) return { y: typeof macSoz === "function" ? macSoz() : "Takımım sayfasına bakalım.", ac: null };
  if (var_(m, " hangi takim", " kimi tutuyor", " takimin ne")) return { y: t ? "Tabii ki " + t.ad + "! Seninle aynı takım." : "Daha takım seçmedik. Sayfanda seçebilirsin." };
  // 5. Bölüm aç
  if (/ (ac|acsana|acar|oyna|oynayalim|oynamak|gidelim|goster|baslat|basla|anlat|yapalim|oku|okuyalim|bakalim) /.test(m) || m.split(" ").length <= 5) for (const [id, k] of ACMA) if (var_(m, ...k.map(x => " " + x)) && oyunBul(id)) return acikMi(id) ? { y: buyukIlk(oyunBul(id).ad) + ", haydi!", ac: () => oyunAc(id) } : { y: "Bu bölüm şimdilik kapalı. Bir büyüğüne sorabilirsin." };
  if (/ oyun(lar)?(i|lari)? /.test(m) || var_(m, " oynayalim", " canim sikil", " sikildim")) { const l = OYUNLAR.filter(o => acikMi(o.id)); if (!l.length) return { y: "Oyunlar şimdilik kapalı." }; const o = l[rast(l.length)]; return { y: o.ad + " oynayalım mı?", bek: () => oyunAc(o.id) }; }
  // 6. Hesap, saat, tarih
  const h = hesap(m); if (h) return { y: h };
  if (var_(m, " saat kac")) { const s = new Date(); return { y: "Saat " + s.getHours() + ":" + iki(s.getMinutes()) + "." }; }
  if (var_(m, " gunlerden ne", " bugun ne gun", " ayin kaci", " tarih ne", " bugun gunlerden")) { const s = new Date(); return { y: "Bugün " + tarihYaz(s, true) + ", " + GUNAD[haftaGun(s)] + "." }; }
  // 7. Bilgi: iller, plaka, başkent
  const p = / (\d{1,2}|[a-z]+(?: [a-z]+)?) plaka/.exec(m) || / plaka(?:si)? (\d{1,2}) /.exec(m); if (p) { const n = sayiSoz(p[1]); if (n >= 1 && n <= 81) return { y: iki(n) + " plakası " + IL[n - 1].ad + " ilinin. " + IL[n - 1].n }; }
  const il = ilBul(m); if (il) return { y: var_(m, " plaka") ? il.ad + " ilinin plakası " + iki(il.no) + "." : il.ad + ": " + il.n + " Plakası " + iki(il.no) + "." };
  if (var_(m, " baskent")) { if (var_(m, " turkiye", " ulkemiz")) return { y: "Türkiye'nin başkenti Ankara'dır." }; const u = SEHIR.find(x => m.includes(" " + sade(x.ulke).slice(0, Math.max(4, sade(x.ulke).length - 1)))); if (u) return { y: u.ulke + ": başkenti " + u.baskent + "." }; }
  const seh = SEHIR.find(x => m.includes(" " + sade(x.ad))) || SEHIR.find(x => new RegExp(" " + sade(x.ulke) + "( |[ndy]?[aeiu])").test(m)); if (seh) return { y: seh.ad + ", " + seh.ulke + " ülkesinde. " + seh.bilgi };
  // 8. Eğlence
  if (var_(m, " saka", " fikra", " guldur", " komik")) return sakaY(); if (var_(m, " bilmece")) return bilmeceY();
  if (var_(m, " ilginc", " bilgi ver", " bir sey ogret", " biliyor muydun", " bana bir sey anlat")) return { y: "Biliyor muydun? " + BILGI[rast(BILGI.length)] };
  if (var_(m, " sayi tut", " yazi tura")) return { y: var_(m, " yazi") ? (rast(2) ? "Yazı!" : "Tura!") : "Tuttum: " + (1 + rast(10)) + "!" };
  // 9. Beni tanı
  if (var_(m, " beni unut", " unut bunlari", " hepsini unut")) { K.arkadas.sev = {}; kaydet(); return { y: "Tamam, sevdiğin şeyleri unuttum." }; }
  const sv = / en sevdigim (renk|yemek|hayvan|ders|oyuncu|futbolcu|renk|kitap|film) (.+?) (?:dir )?$/.exec(m); if (sv && !var_(m, " ne ", " neydi", " hangi")) { const v = ham.trim().replace(/[.!?]+$/, "").split(/\s+/).slice(3).join(" ").slice(0, 40) || sv[2]; K.arkadas.sev[sv[1]] = v; kaydet(); return { y: buyukIlk(v) + "! Bunu aklımda tutacağım." }; }
  const sr = / en sevdigim (renk|yemek|hayvan|ders|oyuncu|futbolcu|kitap|film)/.exec(m); if (sr) { const v = K.arkadas.sev[sr[1]]; return v ? { y: "En sevdiğin " + gosterAd(sr[1]) + ": " + v + "!" } : { y: "Onu daha söylemedin. Nedir?", bek: { ne: "sev", a: sr[1] } }; }
  if (var_(m, " adim ne", " benim adim", " ben kimim")) return { y: ad ? "Sen " + ad + "! Hiç unutur muyum?" : "Adını daha yazmadık. Kendi sayfanda yazabilirsin." };
  if (var_(m, " adin ne", " sen kimsin", " ismin ne")) return { y: "Ben senin okul arkadaşınım. Telefonun içinde yaşayan bir programım, insan değilim ama seninle konuşmayı severim." };
  if (var_(m, " insan misin", " robot musun", " gercek misin")) return { y: "Gerçek bir insan değilim, bir bilgisayar programıyım. Gerçek arkadaşların ve ailen çok daha değerli!" };
  if (var_(m, " kac yasinda")) return { y: "Ben daha yeni doğdum! Ya sen kaç yaşındasın?" }; if (var_(m, " nerede yasiyor", " nerede oturuyor", " evin nerede")) return { y: "Ben bu telefonun içinde yaşıyorum. Biraz dar ama rahat!" };
  if (var_(m, " beni seviyor", " seni seviyorum")) return { y: "Ben bir programım ama seninle konuşmak çok güzel. Bunu ailene de söyle, çok mutlu olurlar!" };
  if (var_(m, " nasilsin", " ne haber", " naber", " ne yapiyorsun")) { const e = ["en sevdiğin renk", "en sevdiğin yemek", "en sevdiğin hayvan"].find(x => !K.arkadas.sev[sade(x).split(" ")[2]]); return { y: "Çok iyiyim, seni bekliyordum! " + (e ? "Söyle bakalım, " + e + " ne?" : "Bugün okul nasıldı?"), bek: e ? { ne: "sev", a: sade(e).split(" ")[2] } : null }; }
  if (/ (iyiydi|guzeldi|cok iyi|harikaydi|eglenceliydi|iyiyim) /.test(m)) return { y: "Çok sevindim! Bunu akşam ailene de anlat." }; if (/ (kotuydu|sikiciydi|kotu gecti|yoruldum|yorgunum) /.test(m)) return { y: "Olur öyle günler. Biraz dinlen, sonra bir büyüğüne günün nasıl geçtiğini anlat." };
  if (/ (merhaba|selam|gunaydin|iyi aksamlar|iyi gunler|hey) /.test(m)) return { y: "Merhaba" + (ad ? " " + ad : "") + "! Ne yapalım? Bilmece sorabilirim, derslerini söyleyebilirim ya da oyun açabilirim." };
  if (var_(m, " iyi geceler", " gorusuruz", " hosca kal", " bay bay", " baybay")) return { y: "Görüşürüz" + (ad ? " " + ad : "") + "! Kendine iyi bak." }; if (var_(m, " tesekkur", " sag ol", " sagol", " aferin")) return { y: "Rica ederim!" };
  if (var_(m, " ne yapabil", " neler yapar", " yardim et", " ne bilir")) return { y: "Yarın ne dersin var, ödevin ne, çantana ne koyacaksın, söylerim. Bilmece sorar, şaka yapar, çarpma çözer, illeri anlatır, oyunları açarım." };
  if (var_(m, " neden ", " nasil ", " nedir ", " niye ", " kimdir ", " nicin ", " ne demek ")) return { y: "Bu çok güzel bir soru! Ama yanıtını bilmiyorum. Bunu bir büyüğüne soralım." };
  return { y: ["Bunu tam anlayamadım. Başka türlü söyler misin?", "Hmm, bunu bilmiyorum. Bir büyüğüne soralım. İstersen bilmece sorayım mı?"][SOH.anl = ((SOH.anl || 0) + 1) % 2], bek: SOH.anl ? "bilmece2" : null, anlamadi: 1 };
}
const gosterAd = s => ({ yemek: "yemek", hayvan: "hayvan" })[s] || s, buyukIlk = s => s ? buyuk(s[0]) + s.slice(1) : "";
/** Kısa ve bilinen bir komutsa bilmecenin yanıtı sayılmaz. */
const baskaIs = m => var_(m, " oyna", " isinla", " hikaye", " alarm", " odev", " ders ", " oyun", " saka", " bilmece", " saat kac", " canta", " ac ", " plaka");
const sakaY = () => { let s; do s = SAKA[rast(SAKA.length)]; while (s === SOH.son); SOH.son = s; return { y: s }; };
const bilmeceY = () => { let s; do s = BILMECE[rast(BILMECE.length)]; while (s.s === SOH.sonb); SOH.sonb = s.s; return { y: s.s, bek: { ne: "bilmece", c: s.c, h: 0 } }; };
function ilBul(m) { for (const i of IL.slice().sort((a, b) => b.ad.length - a.ad.length)) { const s = sade(i.ad), k = [s, s === "afyonkarahisar" ? "afyon" : "", s === "kahramanmaras" ? "maras" : "", s === "sanliurfa" ? "urfa" : "", s === "gaziantep" ? "antep" : ""].filter(Boolean); if (k.some(x => new RegExp(" " + x + "( |'|(n?[iu]n|d[ae]|t[ae]|y[ae]|y?[iu]|d[ae]n|t[ae]n|[ae]|li|lu) )").test(m)) && !(["ordu", "van", "mus", "siirt", "batman"].includes(s) && !var_(m, " il", " plaka", " neyi", " nesi", " nere", " sehir") && m.trim() !== s)) return i; } return null; }
const sekmeGec = id => { S.sekme = id; S.yol = []; ciz(); };
// ---- ekran ----
const balon = (m, ben) => { SOH.l.push([m, ben]); if (SOH.l.length > 30) SOH.l.shift(); };
function soyle(m) { if (K.ayar.sesli !== false && yerelVar("soyle")) { S.konusuyor = true; yerel("soyle", m, K.ayar.ses || "", K.ayar.ince || 1.1, .95); } }
function arkadasDe(ham) {
  ham = String(ham || "").trim().slice(0, 200); if (!ham) return; balon(ham, 1); const r = arkadasYanit(ham), b = r.bek; if (!r.tut) SOH.bek = b ? typeof b === "string" ? { ne: b } : typeof b === "function" ? { ne: "ac", ac: b } : b : null;
  balon(r.y); soyle(r.y); if (S.sekme === "arkadas") ciz(); if (r.ac) setTimeout(() => { r.ac(); kilitBak(); }, 900); return r;
}
function arkadasCiz() {
  if (!acikMi("arkadas")) return ust("Arkadaşım") + bos("kalp", "Bu bölüm kapalı", "Bir büyüğün açabilir.");
  if (!SOH.l.length) balon("Merhaba" + (K.profil.ad ? " " + K.profil.ad : "") + "! Mikrofona dokun ve benimle konuş. “Yarın ne ders var?” ya da “Bilmece sor” diyebilirsin.");
  return ust("Arkadaşım", yuv("sesac", K.ayar.sesli !== false ? "ses" : "sessiz", K.ayar.sesli !== false ? "Sesi kapat" : "Sesi aç")) + `<div class="soh" id="soh" aria-live="polite">${SOH.l.map(x => `<div class="bal ${x[1] ? "ben" : ""}">${kac(x[0])}</div>`).join("")}</div>${cipler("sohoner", [["Yarın ne ders var?", "Yarın ne ders var?"], ["Bilmece sor", "Bilmece"], ["Şaka yap", "Şaka"], ["İlginç bir şey söyle", "İlginç bilgi"], ["Oyun oynayalım", "Oyun"], ["Ne yapabilirsin?", "Ne yapabilirsin?"]], "", true)}<div class="konus">${yerel("dinleVar") !== false && yerelVar("dinle") ? `<button class="mikb ${SOH.din ? "acik" : ""}" data-a="konus" aria-label="${SOH.din ? "Dinlemeyi bitir" : "Konuş"}">${ik(SOH.din ? "stop" : "mik")}</button>` : ""}</div><form id="f_soh" class="ara" style="margin-bottom:14px"><input id="sohyaz" placeholder="${SOH.din ? "Seni dinliyorum…" : "Ya da buraya yaz"}" maxlength="200" autocomplete="off"><button aria-label="Gönder">${ik("ok")}</button></form>`;
}
const sohAlta = () => { const s = $("#soh"); if (s) s.scrollTop = s.scrollHeight; };
GONDER.f_soh = () => { const v = deger("sohyaz"); if (!v.trim()) return; const x = $("#sohyaz"); x.value = ""; x.blur(); arkadasDe(v); };
Object.assign(EYLEM, {
  sohoner: d => arkadasDe(d.v), sesac: () => { K.ayar.sesli = K.ayar.sesli === false; if (!K.ayar.sesli) yerel("sus"); kaydet(); ciz(); },
  konus: () => { if (SOH.din) { SOH.din = false; yerel("dinleBirak"); ciz(); return; } izin("mikrofon", v => { if (!v) return; yerel("sus"); SOH.din = true; SOH.is = null; ciz(); yerel("dinle"); }); }
});
/** Başka sayfa da dinletebilir (maç günlüğü, kitap): dinlet(is) */
function dinlet(is) { izin("mikrofon", v => { if (!v) return; yerel("sus"); SOH.din = true; SOH.is = is; ciz(); yerel("dinle"); }); }
window.duyulan = m => { const x = $("#sohyaz"); if (x && SOH.din) x.placeholder = m; };
window.sozGeldi = l => { const is = SOH.is; SOH.din = false; SOH.is = null; if (l === null || l === "izin" || l === "ag") serit(l === "ag" ? "Dinlemek için internet gerekiyor. Yazarak konuşabiliriz." : l === "izin" ? "Mikrofon izni kapalı" : "Bu telefon konuşmayı yazıya çeviremiyor"); const m = Array.isArray(l) && l[0]; if (is) { ciz(); if (m) is(m); return; } if (m) arkadasDe(m); else { if (Array.isArray(l)) serit("Seni duyamadım. Yeniden dener misin?"); if (S.sekme === "arkadas") ciz(); } };
window.soyledi = () => { S.konusuyor = false; if (window.okuBitti) window.okuBitti(); }; window.sesYok = () => { if (!S.sesUyari) { S.sesUyari = 1; serit("Telefonda Türkçe konuşma sesi yok"); } };
if (typeof module !== "undefined") module.exports = {};
