"use strict";
/* Tarih Atlası: yıl kaydırılınca devletler değişir. Sınırlar Cliopatria'dan (CC BY 4.0) sadeleştirildi ve yaklaşıktır.
   Hikâyeler elle yazıldı; yazılmamış devletlerde yalnız ad görünür. 1925'te durur. */
KESIFLER.push({ id: "tarih", ad: "Tarih Atlası", alt: "Yılı kaydır, devletler değişsin", renk: "#E9D8B4", resim: `<path d="M18 24l22-8 20 8 22-8v60l-22 8-20-8-22 8z" fill="#FFF6DC" ${cizg}/><path d="M40 16v60M60 24v60" ${cizg}/><path d="M26 44q8-8 12 2M66 40q10 2 8 14" ${cizg} fill="none"/><path d="M48 40l6 6M54 40l-6 6" stroke="#C92A2A" stroke-width="4" stroke-linecap="round"/>` });
/** ad (kaynaktaki) | Türkçesi | renk | hikâye */
const DEVLET = {}; `Sumerian City-States|Sümerler|#D9A441|Yazıyı ilk kullananlardandır. Islak kile çubukla işaret yaparlardı. Tekerleği de çok erken kullandılar.
Early Dynastic Period of Egypt|Eski Mısır|#E8C547|Nil Nehri kıyısında kuruldu. Krallarına firavun denirdi. Resim gibi harflerle yazarlardı.
Middle Kingdom of Egypt|Eski Mısır|#E8C547|Nil her yıl taşar, toprağı bereketlendirirdi. Mısırlılar kediyi çok sever, ona değer verirdi.
New Kingdom of Egypt|Eski Mısır|#E8C547|Ünlü firavun Tutankamon bu dönemde yaşadı. Daha çocukken kral olmuştu!
Indus Valley Civilization|İndus Uygarlığı|#7CC36A|Bundan binlerce yıl önce düz sokaklı, su kanallı kentler kurdular. Yazılarını hâlâ kimse okuyamıyor.
Babylonia|Babil|#C97B4A|Kral Hammurabi kanunlarını koca bir taşa yazdırdı ki herkes bilsin. Matematikte 60'a göre sayarlardı; saatteki 60 dakika buradan gelir.
Assyria|Asur|#A85C5C|Büyük kütüphaneler kurdular. Kitapları kâğıttan değil kilden tabletlerdi.
Neo-Assyrian Empire|Asur|#A85C5C|Büyük kütüphaneler kurdular. Kitapları kâğıttan değil kilden tabletlerdi.
Hittites|Hititler|#D1603D|Anadolu'nun ilk büyük devletlerindendir. Başkentleri Hattuşa bugünkü Çorum'dadır. Mısır'la Kadeş Antlaşması'nı yaptılar; bilinen en eski yazılı barış antlaşmalarındandır.
Neo-Hittite states|Geç Hitit kentleri|#D1603D|Hititlerden sonra kurulan küçük krallıklardır. Taş kabartmaları bugün müzelerimizde.
Mycenaean Greece|Mikenler|#5AA9C9|Denizciydiler. Truva Savaşı masalı bu dönemi anlatır: içi asker dolu tahta atı duymuşsundur!
Kingdom of Urartu|Urartular|#8E6BBF|Van Gölü çevresinde yaşadılar. Van Kalesi'ni ve bugün bile duran su kanallarını yaptılar.
Phrygia|Frigler|#C78BD0|Başkentleri Gordion, Ankara yakınındadır. "Dokunduğu altın olan" Kral Midas'ın masalı onlardan gelir.
Lydia|Lidyalılar|#F2B84B|Metal parayı ilk basanlar onlardır! Başkentleri Sardes bugünkü Manisa'da, Salihli yakınındadır.
Greek City-States|Yunan kentleri|#5AA9C9|Her kent kendi kendini yönetirdi. Olimpiyat Oyunları burada başladı. Batı Anadolu'da da Efes ve Milet gibi kentler vardı.
Carthage|Kartaca|#B86FA0|Kuzey Afrika'nın büyük denizcileri. Komutan Hannibal, fillerle karlı Alp Dağları'nı aştı.
Achaemenid Empire|Persler|#D98C3F|Çok büyük bir devletti. Kral Yolu'nda atlı haberciler mektup taşırdı. Yol, Sardes'e kadar gelirdi.
Macedonian Empire|Büyük İskender'in devleti|#4F8FD9|İskender yirmi yaşında kral oldu, on yılda Makedonya'dan Hindistan'a kadar ulaştı.
Seleucid Empire|Selevkoslar|#6FB0C9|İskender'den sonra komutanları toprakları paylaştı. Antakya'yı onlar kurdu.
Ptolemaic Kingdom|Ptolemaios Mısırı|#E8C547|İskenderiye'de dev bir fener ve ünlü bir kütüphane yaptılar. Son kraliçeleri Kleopatra'ydı.
Xiongnu|Asya Hunları|#3F8F7A|Orta Asya'nın usta atlılarıydı. Büyük hükümdarları Mete Han'dı. Ordusunu onluk birliklere ayırmıştı.
Han Dynasty|Çin (Han)|#C94F4F|Kâğıdı geliştirdiler. İpek Yolu onların döneminde canlandı.
Roman Republic|Roma Cumhuriyeti|#B23A48|Roma'yı seçilmiş yöneticiler yönetirdi. Taş döşeli uzun yollar yaptılar; bazıları bugün de duruyor.
Roman Empire|Roma İmparatorluğu|#B23A48|Akdeniz'in dört yanı Roma'nındı. Aspendos Tiyatrosu ve Efes'teki Celsus Kütüphanesi bu dönemden kaldı.
Western Roman Empire|Batı Roma|#C46A6A|Roma ikiye ayrılınca batı yarısı burası oldu. 476'da yıkıldı.
Eastern Roman Empire|Doğu Roma (Bizans)|#9B4DCA|Başkenti Konstantinopolis, yani bugünkü İstanbul'du. Ayasofya'yı onlar yaptı.
Byzantine Empire|Doğu Roma (Bizans)|#9B4DCA|Başkenti Konstantinopolis, yani bugünkü İstanbul'du. Ayasofya'yı onlar yaptı. 1453'e kadar sürdü.
Hunnic Empire|Avrupa Hunları|#3F8F7A|Hükümdarları Attila'ydı. Atlı okçuları çok hızlıydı, bütün Avrupa onları konuşurdu.
Sasanian Empire|Sasaniler|#D98C3F|İran'da kurulu büyük bir devletti. Satranç Hindistan'dan onlara geldi, "şah mat" sözü Farsçadır.
Göktürk Khaganate|Göktürkler|#2F9E8F|"Türk" adını devlet adı olarak kullanan ilk devlettir. Sonraki Göktürkler Orhun Yazıtları'nı taşlara yazdırdı.
Western Göktürks|Batı Göktürkler|#2F9E8F|Göktürkler ikiye ayrılınca batıda kalanlar. İpek Yolu'nun büyük bölümü ellerindeydi.
Eastern Göktürks|Doğu Göktürkler|#46B5A5|Göktürkler ikiye ayrılınca doğuda kalanlar. Başkentleri Orhun Vadisi çevresindeydi.
Uyghur Khaganate|Uygurlar|#46B5A5|Kentler kuran, yerleşik yaşama geçen Türklerdendir. Kendi alfabeleri vardı.
Khazaria|Hazarlar|#5BA35B|Hazar Denizi adını onlardan alır. Topraklarında farklı inançlardan insanlar bir arada yaşardı.
Tang Dynasty|Çin (Tang)|#C94F4F|Şiirin ve ipeğin altın çağıydı. Baskı yoluyla kitap yapmaya başladılar.
Umayyad Caliphate|Emeviler|#7A9E3F|İspanya'dan Orta Asya'ya uzanan büyük bir devletti. Başkenti Şam'dı.
Abbasid Caliphate|Abbasiler|#4C8C4A|Başkentleri Bağdat'tı. Bilgelik Evi'nde kitaplar çevrilir, yıldızlar incelenirdi. Harezmî matematiği burada geliştirdi.
Kingdom of the Franks|Franklar|#6C8EDB|Kralları Büyük Karl çok geniş bir ülke kurdu. Fransa'nın adı onlardan gelir.
Kara-Khanids|Karahanlılar|#2F9E8F|Orta Asya'da kurulan Müslüman Türk devletidir. Kutadgu Bilig adlı ünlü kitap onların döneminde yazıldı.
Eastern Kara-Khanids|Doğu Karahanlılar|#2F9E8F|Kaşgarlı Mahmud, ilk büyük Türkçe sözlüğü bu dönemde hazırladı.
Ghaznavid Empire|Gazneliler|#C9A23F|Gazneli Mahmut'un sarayında bilginler ve şairler toplanırdı. Orduda filler de vardı.
Great Seljuk Empire|Büyük Selçuklular|#2B7FB8|1071'de Sultan Alparslan Malazgirt Savaşı'nı kazandı ve Anadolu'nun kapısı Türklere açıldı.
Sultanate of Rum|Anadolu Selçukluları|#2B7FB8|Başkentleri Konya'ydı. Tüccarlar güvenle konaklasın diye yollara kervansaraylar yaptılar.
Danishmendids|Danişmentliler|#6FA85B|Sivas, Tokat ve Amasya çevresinde kurulan Türk beyliğidir. Anadolu'nun ilk medreselerinden birini yaptılar.
Khwarezmid Dynasty|Harezmşahlar|#8FA63F|Orta Asya'nın zengin ticaret kentlerini yönettiler. Moğollar gelince dağıldılar.
Ayyubid Sultanate|Eyyubiler|#B5A642|Kurucusu Selahaddin Eyyubi'ydi. Düşmanlarına bile iyi davranmasıyla anılır.
Mongol Empire|Moğollar|#7D6BB5|Cengiz Han kurdu. Atlı habercileri günde çok uzun yol alırdı. Tarihin en geniş kara devleti oldu.
Yuan Dynasty|Çin (Moğol dönemi)|#7D6BB5|Kubilay Han yönetti. Gezgin Marco Polo anılarında onun sarayını anlatır.
Golden Horde|Altın Orda|#A68A3F|Volga Nehri çevresinde kurulan devlet. Halkının çoğu Türkçe konuşurdu.
Ilkhanate|İlhanlılar|#9C7FC0|Moğolların İran'daki koluydu. Tebriz ve Meraga'da gözlemevi ve kütüphane kurdular.
Mamluk Sultanate|Memlükler|#C7A23C|Mısır'ı yönettiler. 1260'ta Moğol ordusunu durdurdular.
Mali Empire|Mali İmparatorluğu|#E0B030|Hükümdarı Mansa Musa çok zengindi: yolculuğunda o kadar altın dağıttı ki altının değeri düştü!
Beylik of Karaman|Karamanoğulları|#C06C3E|Karamanoğlu Mehmet Bey 1277'de her yerde Türkçe konuşulmasını istedi. Karaman'da her yıl 13 Mayıs'ta Türk Dil Bayramı kutlanır.
Beylik of Saruhan|Saruhanoğulları|#E08A5A|Manisa ve çevresini yöneten Türk beyliğidir. Manisa Ulu Camii onlardan kaldı.
Beylik of Isfendiyar|Candaroğulları|#8CB05A|Kastamonu ve Sinop çevresini yönettiler. Limanları ve bakır madenleri vardı.
Germiyanids|Germiyanoğulları|#B08CC0|Merkezleri Kütahya'ydı. Topraklarının bir bölümünü düğün hediyesi olarak Osmanlılara verdiler.
Ottoman Empire|Osmanlı Devleti|#C8102E|Osman Bey Söğüt'te küçük bir beylik olarak kurdu. 1453'te Fatih Sultan Mehmet İstanbul'u aldı. Üç kıtaya yayıldı, altı yüz yıldan uzun sürdü.
Timurid Empire|Timurlular|#4F9FB0|Timur kurdu. Torunu Uluğ Bey Semerkant'ta kocaman bir gözlemevi yaptırdı, binden çok yıldızın yerini ölçtü.
Ming Dynasty|Çin (Ming)|#C94F4F|Bugün gördüğümüz Çin Seddi'nin büyük bölümünü onlar yaptı. Mavi beyaz porselenleri ünlüdür.
Aq Qoyunlu|Akkoyunlular|#DDD3B8|Hükümdarları Uzun Hasan'dı. Diyarbakır ve Tebriz başkentleri oldu.
Qara Qoyunlu|Karakoyunlular|#6B6460|Van Gölü ve Tebriz çevresinde yaşayan Türkmenlerin devletiydi.
Crimean Khanate|Kırım Hanlığı|#4DA3A8|Karadeniz'in kuzeyindeydi, uzun süre Osmanlı'ya bağlı kaldı. Atlıları çok hızlıydı.
Inca Empire|İnkalar|#D9822B|And Dağları'nda yaşadılar. Yazı yerine düğümlü iplerle hesap tuttular. Dağın tepesine Machu Picchu kentini yaptılar.
Aztec Triple Alliance|Aztekler|#7DAA3C|Başkentlerini gölün ortasına kurdular. Kakaodan içecek yaparlardı.
Safavid Dynasty|Safeviler|#3F9C6B|İran'da kuruldular. İsfahan'daki mavi çinili meydan onların eseridir.
Mughal Empire|Babürlüler|#5FA777|Babür Şah Hindistan'da kurdu. Bembeyaz Tac Mahal'i onlar yaptı.
Spanish Empire|İspanya İmparatorluğu|#E3A93C|Kristof Kolomb 1492'de İspanya için denize açıldı ve Amerika'ya ulaştı.
Portuguese Empire|Portekiz İmparatorluğu|#6BAF5B|Denizcileri Afrika'nın çevresinden dolaşıp Hindistan'a ulaştı.
Tsardom of Russia|Rus Çarlığı|#6E8FB5|Çar Petro, ülkesini değiştirmek için Avrupa'da gemi yapmayı öğrendi.
Russian Empire|Rusya İmparatorluğu|#6E8FB5|O kadar genişti ki bir yanda sabahken öbür yanda akşam olurdu.
Qing Dynasty|Çin (Qing)|#D9A03F|Çin'in son imparatorluk ailesiydi. Son imparator tahta çıktığında daha iki yaşındaydı.
British Colonial Empire|Britanya İmparatorluğu|#D66A8C|Bir ada ülkesiydi ama dünyanın dört yanında toprakları vardı. Trenin ve buharlı makinenin yaygınlaştığı yerdir.
British Raj|Britanya yönetimindeki Hindistan|#D98FA8|Hindistan 1947'de bağımsız oldu. Gandi, şiddet kullanmadan hak aramayı savundu.
United States of America|Amerika Birleşik Devletleri|#5B84C4|1776'da bağımsızlığını ilan etti. Bayrağındaki her yıldız bir eyaleti gösterir.
Empire of Japan|Japonya|#E07A5F|Uzun süre kapılarını dışarıya kapatmıştı. Sonra açıldı ve hızla demiryolları kurdu.
Tokugawa Shogunate|Japonya (Tokugawa)|#E07A5F|Samuraylar bu dönemde de vardı. Ülke iki yüz yıldan uzun süre barış içinde kaldı.
German Empire|Alman İmparatorluğu|#8A8F6A|Küçük Alman devletleri 1871'de birleşti. Araba burada icat edildi.
Austria-Hungary|Avusturya-Macaristan|#C9B25A|İki ülke, tek hükümdarla yönetilirdi. Viyana müziğiyle ünlüydü.
Union of Soviet Socialist Republics|Sovyetler Birliği|#C75146|1922'de kuruldu, 1991'de dağıldı. Uzaya ilk insanı, Yuri Gagarin'i gönderdi.
Republic of Turkey|Türkiye Cumhuriyeti|#E30A17|Mustafa Kemal Atatürk ve arkadaşları Kurtuluş Savaşı'nı kazandı. 29 Ekim 1923'te Cumhuriyet ilan edildi. Başkentimiz Ankara oldu.`.split("\n").forEach(s => { const [k, ad, r, h] = s.split("|"); DEVLET[k] = { ad, r, h }; });
/** Hikâyesi olmayanların adı kurala göre Türkçeleşir. */
const TAD = { "House of Habsburg": "Habsburglar", "House of Jagiellon": "Lehistan-Litvanya", "Kalmar Union": "Kalmar Birliği", "House of Oldenburg": "Danimarka", "Denmark-Norway": "Danimarka-Norveç", "Nogai Horde": "Nogaylar", "Hafsid Dynasty": "Hafsiler", "Kingdom of Portugal": "Portekiz Krallığı", "Crown of Castile": "Kastilya Krallığı", "Crown of Aragon": "Aragon Krallığı", "French Third Republic": "Fransa", "Rashidun Caliphate": "Dört Halife Devleti", "Akkadian Empire": "Akadlar", Gothia: "Gotlar", "Latin Empire": "Latin İmparatorluğu", "Holy Roman Empire": "Kutsal Roma İmparatorluğu", "Holy Roman Empire Minor States": "Alman devletçikleri", "Republic of Venice": "Venedik Cumhuriyeti", "Kingdom of France": "Fransa Krallığı", "Kingdom of England": "İngiltere Krallığı", "Kingdom of Hungary": "Macaristan Krallığı", "Kingdom of Poland": "Polonya Krallığı", "Fatimid Caliphate": "Fatımiler", "Parthian Empire": "Partlar", "Median Kingdom": "Medler", Scythia: "İskitler", Mitanni: "Mitanni", "Kingdom of Armenia": "Ermeni Krallığı", "Kingdom of Georgia": "Gürcü Krallığı", "Nicaean Empire": "İznik İmparatorluğu", "Jalayirid Sultanate": "Celayirliler", "Samanid Empire": "Samaniler", "Buyid Dynasty": "Büveyhiler", Tulunids: "Tolunoğulları", "Zengid Dynasty": "Zengiler", "Seljuk Dynasty": "Selçuklular", "Oghuz Turks": "Oğuzlar", "Kimek-Kipchak confederation": "Kıpçaklar", "Avar Khaganate": "Avarlar", "Kazakh Khanate": "Kazak Hanlığı", "Qajar Dynasty": "Kaçarlar", "Afsharid Iran": "Afşarlar", "Kievan Rus'": "Kiev Knezliği", Etruscans: "Etrüskler", "Neo-Babylonian Empire": "Babil", "Polish-Lithuanian Commonwealth": "Lehistan-Litvanya", "Austrian Empire": "Avusturya İmparatorluğu", "Swedish Empire": "İsveç İmparatorluğu", "Kingdom of Spain": "İspanya Krallığı", "Crimean Khanate": "Kırım Hanlığı", "Dutch Republic": "Hollanda Cumhuriyeti", "Kingdom of Italy": "İtalya Krallığı", "Kingdom of Greece": "Yunanistan Krallığı", "Kingdom of Egypt": "Mısır Krallığı", "Republic of China": "Çin Cumhuriyeti", "Umayyad": "Emeviler", "Chagatai Khanate": "Çağatay Hanlığı", "Khanate of Bukhara": "Buhara Hanlığı", "Khanate of Khiva": "Hive Hanlığı", "Khanate of Kokand": "Hokand Hanlığı", "Khanate of Kazan": "Kazan Hanlığı", "Khanate of Sibir": "Sibir Hanlığı", "Türgesh": "Türgişler", "Yenisei Kyrgyz": "Yenisey Kırgızları", "Kingdom of Pontus": "Pontus Krallığı", "Kingdom of Cappadocia": "Kapadokya Krallığı", Galatia: "Galatlar", "Greek Dark Ages": "Yunan kentleri", "Kara-Khitans": "Karahıtaylar", "Indo-Scythians": "İskitler", "Kushan Empire": "Kuşanlar", "First Bulgarian Empire": "Bulgar Devleti", "Second Bulgarian Empire": "Bulgar Devleti", "Almohad Caliphate": "Muvahhidler", "Almoravid Dynasty": "Murabıtlar", "Caliphate of Córdoba": "Endülüs Emevileri", "Emirate of Córdoba": "Endülüs Emevileri", "French Africa": "Fransız Afrikası", "British Africa": "Britanya Afrikası", "Italian Africa": "İtalyan Afrikası", "Kingdom of Kush": "Kuş Krallığı", Elam: "Elam", "Twenty-first Dynasty of Egypt": "Eski Mısır", "Twenty-second Dynasty of Egypt": "Eski Mısır", "Twenty-third Dynasty of Egypt": "Eski Mısır", "Twenty-sixth Dynasty of Egypt": "Eski Mısır" };
const TKURAL = [[/^Kingdom of (?:the )?(.+)$/, "$1 Krallığı"], [/^Principality of (.+)$/, "$1 Prensliği"], [/^(?:Grand )?Duchy of (.+)$/, "$1 Dükalığı"], [/^Khanate of (.+)$/, "$1 Hanlığı"], [/^Sultanate of (.+)$/, "$1 Sultanlığı"], [/^Emirate of (.+)$/, "$1 Emirliği"], [/^Republic of (.+)$/, "$1 Cumhuriyeti"], [/^(.+) Dynasty$/, "$1 Hanedanı"], [/^(.+) Empire$/, "$1 İmparatorluğu"], [/^(.+) Sultanate$/, "$1 Sultanlığı"], [/^(.+) Khanate$/, "$1 Hanlığı"], [/^(.+) Khaganate$/, "$1 Kağanlığı"], [/^(.+) Kingdom$/, "$1 Krallığı"], [/^(.+) Republic$/, "$1 Cumhuriyeti"]];
const devAd = k => { if (DEVLET[k]) return DEVLET[k].ad; if (TAD[k]) return TAD[k]; for (const [r, y] of TKURAL) if (r.test(k)) return k.replace(r, y); return k; };
const devRenk = k => { if (DEVLET[k]) return DEVLET[k].r; let h = 7; for (let i = 0; i < k.length; i++) h = h * 31 + k.charCodeAt(i) >>> 0; return `hsl(${h % 360},32%,76%)`; };
const adliMi = k => !!(DEVLET[k] || TAD[k] || devAd(k) !== k);
/** 180. boylamı aşan halka haritayı boydan boya çizmesin: doğuya taşınır */
const kaydir = h => { for (let i = 2; i < h.length; i += 2) if (Math.abs(h[i] - h[i - 2]) > 3000) return h.map((v, j) => j % 2 || v > 0 ? v : v + 3600); return h; };
const yilYaz = y => y < 0 ? "MÖ " + -y : String(y);
let TAR = null; const T = { i: 9, x: 34, y: 39, b: 0, sec: null }, okunan = () => Object.keys(K.tarih).length;
const tarV = () => TAR.y[T.i];
function noktaIcinde(h, x, y) { let c = false; for (let i = 0, j = h.length - 2; i < h.length; j = i, i += 2) if (h[i + 1] > y !== h[j + 1] > y && x < (h[j] - h[i]) * (y - h[i + 1]) / (h[j + 1] - h[i + 1]) + h[i]) c = !c; return c; }
/** Üst üste binenlerde en küçük olan seçilir (liste büyükten küçüğe). */
const devBul = (boy, en) => { const l = tarV()[1]; for (let i = l.length - 1; i >= 0; i--) if (l[i][1].some(h => noktaIcinde(h, boy * 10, en * 10))) return l[i][0]; return null; };
function tarCiz() {
  const c = $("#tark"); if (!c || !TAR || !DNY) return; const { g, w, h } = tuval(c); if (!T.b) T.b = w / 52; T.w = w; T.h = h; const o = T.b, kx = o * .8, X = v => (v / 10 - T.x) * kx + w / 2, Y1 = v => (T.y - v / 10) * o + h / 2;
  g.fillStyle = "#CFE3F3"; g.fillRect(0, 0, w, h); g.lineJoin = "round"; const yol = r => { g.beginPath(); r.forEach(q => { for (let i = 0; i < q.length; i += 2) { const a = X(q[i]), b = Y1(q[i + 1]); if (i) g.lineTo(a, b); else g.moveTo(a, b); } g.closePath(); }); };
  g.fillStyle = "#F7F2E4"; (T.dny || (T.dny = DNY.map(u => [u[0], u[1].map(kaydir)]))).forEach(u => { yol(u[1]); g.fill(); });
  const l = tarV()[1]; l.forEach(d => { yol(d[1]); g.fillStyle = devRenk(TAR.ad[d[0]]); g.globalAlpha = .88; g.fill(); g.globalAlpha = 1; g.strokeStyle = "#1D2540"; g.lineWidth = T.sec === d[0] ? 4 : 1; g.stroke(); });
  const kon = []; l.forEach(d => { if (!adliMi(TAR.ad[d[0]])) return; let en = null, eb = 0; d[1].forEach(q => { let a = 1e9, b = -1e9, e = 1e9, f = -1e9; for (let i = 0; i < q.length; i += 2) { a = Math.min(a, q[i]); b = Math.max(b, q[i]); e = Math.min(e, q[i + 1]); f = Math.max(f, q[i + 1]); } const s = (b - a) * (f - e); if (s > eb) { eb = s; en = [a, b, e, f, q]; } }); if (!en) return; const gw = (en[1] - en[0]) / 10 * kx, ad = devAd(TAR.ad[d[0]]), bil = !!DEVLET[TAR.ad[d[0]]]; let mx = 0, my = 0; const q = en[4]; for (let i = 0; i < q.length; i += 2) { mx += q[i]; my += q[i + 1]; } mx /= q.length / 2; my /= q.length / 2; if (!noktaIcinde(q, mx, my)) { mx = (en[0] + en[1]) / 2; my = (en[2] + en[3]) / 2; } const x = X(mx), y = Y1(my), p = bil ? 14 : 11; g.font = (bil ? "800 " : "600 ") + p + "px Roboto,system-ui,sans-serif"; const tw = g.measureText(ad).width; if (tw > gw * 1.25 && !(bil && gw > 26) || x < 0 || x > w || y < 10 || y > h - 4) return; if (kon.some(z => Math.abs(z[0] - x) < (z[2] + tw) / 2 + 4 && Math.abs(z[1] - y) < 16)) return; kon.push([x, y, tw]); g.textAlign = "center"; g.lineWidth = 3.5; g.strokeStyle = "rgba(255,255,255,.9)"; g.strokeText(ad, x, y); g.fillStyle = "#1D2540"; g.fillText(ad, x, y); });
}
function tarBagla() {
  const c = $("#tark"); if (!c) return; const el = new Map(); let bas = null, oyn = false, ara = 0;
  const sin = () => { T.b = Math.max(T.w / 340, Math.min(60, T.b)); T.x = Math.max(-170, Math.min(175, T.x)); T.y = Math.max(-50, Math.min(75, T.y)); }, uz = () => { const l = Array.from(el.values()); return Math.hypot(l[0][0] - l[1][0], l[0][1] - l[1][1]); };
  c.onpointerdown = e => { el.set(e.pointerId, [e.clientX, e.clientY]); try { c.setPointerCapture(e.pointerId); } catch (x) {} if (el.size === 1) { bas = [e.clientX, e.clientY]; oyn = false; } else { ara = uz(); oyn = true; } };
  c.onpointermove = e => { const s = el.get(e.pointerId); if (!s) return; const dx = e.clientX - s[0], dy = e.clientY - s[1]; if (!oyn && Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) < 8) return; oyn = true; el.set(e.pointerId, [e.clientX, e.clientY]); if (el.size === 2) { const y = uz(); T.b *= y / (ara || y); ara = y; } else { T.x -= dx / (T.b * .8); T.y += dy / T.b; } sin(); cancelAnimationFrame(T.f); T.f = requestAnimationFrame(tarCiz); };
  c.onpointerup = c.onpointercancel = e => { const v = el.has(e.pointerId); el.delete(e.pointerId); if (el.size === 1) ara = 0; if (!v || oyn || e.type === "pointercancel" || el.size) return; const r = c.getBoundingClientRect(), d = devBul((e.clientX - r.left - T.w / 2) / (T.b * .8) + T.x, T.y - (e.clientY - r.top - T.h / 2) / T.b); T.sec = d; tarKart(); tarCiz(); };
}
function tarKart() {
  const el = $("#tarkart"); if (!el) return; if (T.sec == null) { el.innerHTML = `<p class="not">Bir devlete dokun, hikâyesini oku. Kalın yazılı olanların hikâyesi var.</p>`; return; }
  const k = TAR.ad[T.sec], d = DEVLET[k], ad = devAd(k); if (d && !K.tarih[d.ad]) { K.tarih[d.ad] = bugun(); yildizVer(1, "tarih"); serit(d.ad + " ile tanıştın! 1 yıldız senin."); }
  el.innerHTML = `<div class="bilgi"><h2 style="font-size:1.2rem">${kac(ad)}</h2>${d ? yuv("ses1", "ses", "Oku", `data-v="${kac(ad + ". " + d.h)}"`) : ""}</div><p>${d ? kac(d.h) : "Bu devletin hikâyesi daha yazılmadı. Merak ettiysen bir büyüğünle araştırabilirsin."}</p>`;
}
const DONEM = y => y < -1200 ? "Hititlerin ve firavunların zamanı" : y < -330 ? "Lidyalılar, Persler ve eski kentler" : y < 0 ? "İskender'den Roma'ya" : y < 476 ? "Roma zamanı" : y < 1000 ? "Bizans ve Göktürkler" : y < 1300 ? "Selçuklular zamanı" : y < 1600 ? "Osmanlı büyüyor" : y < 1900 ? "Keşifler ve makineler" : y < 1924 ? "Büyük değişim" : "Cumhuriyet";
SAYFA.tarih = {
  tam: true, acildi: () => { const son = () => { if (ustSayfa() && ustSayfa().ad === "tarih") { ciz(); } }; if (!TAR || !DNY) Promise.all([harita("tarih"), DNY || harita("dunya")]).then(v => { TAR = v[0]; TAR.y.forEach(y => y[1].forEach(d => { d[1] = d[1].map(kaydir); })); DNY = v[1]; T.i = TAR.y.findIndex(y => y[0] === 1453); T.sec = null; son(); }).catch(() => serit("Harita açılamadı")); else son(); },
  ciz: () => !TAR ? ust("Tarih Atlası") + `<div class="bek"><i class="don"></i>Harita açılıyor</div>` : ust("Tarih Atlası", yuv("tarbil", "bilgi", "Bilgi")) + `<div style="flex:1;min-height:0;position:relative;border:2px solid var(--murek);border-radius:16px;overflow:hidden"><canvas id="tark" style="display:block;touch-action:none"></canvas><div style="position:absolute;right:6px;top:6px"><button class="yu" data-a="taryak" data-v="1.5" aria-label="Yakınlaş" style="background:var(--kart);border:2px solid var(--murek);margin-bottom:6px">${ik("arti")}</button><button class="yu" data-a="taryak" data-v="0.67" aria-label="Uzaklaş" style="background:var(--kart);border:2px solid var(--murek)">${ik("eksi")}</button></div></div><div class="bilgi" style="margin-top:6px"><button class="yu" data-a="taryil" data-v="-1" aria-label="Önceki yıl">${ik("geri")}</button><div style="text-align:center"><b id="taryaz" style="font-size:1.7rem">${yilYaz(tarV()[0])}</b><br><small id="tardon">${DONEM(tarV()[0])}</small></div><button class="yu" data-a="taryil" data-v="1" aria-label="Sonraki yıl" style="transform:scaleX(-1)">${ik("geri")}</button></div><input type="range" id="tarcub" min="0" max="${TAR.y.length - 1}" value="${T.i}" aria-label="Yıl" style="width:100%;height:40px;accent-color:#2B4BA8"><div id="tarkart" class="kart" style="margin:4px 0 12px;padding:10px 14px;height:148px;overflow-y:auto;flex:none"></div>`,
  yenilendi: () => { if (!TAR) return; tarCiz(); tarBagla(); tarKart(); }
};
window.addEventListener("resize", () => { if ($("#tark")) tarCiz(); });
function yilSec(i) { T.i = Math.max(0, Math.min(TAR.y.length - 1, i)); if (T.sec != null && !tarV()[1].some(d => d[0] === T.sec)) { T.sec = null; tarKart(); } $("#taryaz").textContent = yilYaz(tarV()[0]); $("#tardon").textContent = DONEM(tarV()[0]); $("#tarcub").value = T.i; cancelAnimationFrame(T.f); T.f = requestAnimationFrame(tarCiz); }
GIRDI.tarcub = x => yilSec(Number(x.value));
Object.assign(EYLEM, { taryil: d => yilSec(T.i + Number(d.v)), taryak: d => { T.b = Math.max(T.w / 340, Math.min(60, T.b * Number(d.v))); tarCiz(); }, tarbil: () => pencere("tarbil", `<h2>Tarih Atlası</h2><p>MÖ, "milattan önce" demek. MÖ yıllar büyüdükçe daha eskiye gidersin.</p><p style="margin-top:8px">Eski haritalarda sınırlar kesin bilinmez, bu yüzden buradaki çizgiler yaklaşıktır. Beyaz yerlerde de insanlar yaşardı.</p><p style="margin-top:8px">Tanıştığın devletler: <b>${okunan()}</b></p><p class="not">Sınırlar: Cliopatria, Seshat Global History Databank, CC BY 4.0. Sadeleştirildi.</p><button class="ana genis" data-a="kapat">Tamam</button>`) });
ROZET.push(["tarih10", "🏺", "Tarih gezgini", () => okunan() >= 10]);
if (typeof module !== "undefined") module.exports = { DEVLET };
