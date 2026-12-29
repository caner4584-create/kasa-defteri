"use strict";
/* Okul Arkadaşım — bilgi içeriği. İnternetsiz; elle yazıldı ve denetlendi. Emin olunmayan bilgi konmaz. */
const BOLGE = { M: "Marmara", E: "Ege", A: "Akdeniz", I: "İç Anadolu", K: "Karadeniz", D: "Doğu Anadolu", G: "Güneydoğu Anadolu" };
/** Plaka sırasıyla: ad|bölge|neyiyle bilinir */
const IL = `Adana|A|Adana kebabı, şalgam suyu ve pamuk tarlalarıyla bilinir. Seyhan Nehri üstündeki Taşköprü Roma döneminden kalmadır.
Adıyaman|G|Nemrut Dağı'ndaki dev taş heykelleriyle bilinir. İnsanlar güneşin doğuşunu izlemeye çıkar.
Afyonkarahisar|E|Kaymağı, sucuğu, mermeri ve sıcak su kaplıcalarıyla bilinir.
Ağrı|D|Türkiye'nin en yüksek dağı olan Ağrı Dağı buradadır. Yüksekliği 5.137 metredir.
Amasya|K|Elması ve Yeşilırmak kıyısındaki eski ahşap evleriyle bilinir.
Ankara|I|Türkiye'nin başkentidir. Anıtkabir ve Türkiye Büyük Millet Meclisi buradadır.
Antalya|A|Deniziyle, portakalıyla ve Düden Şelalesi'yle bilinir. Aspendos'ta çok eski bir tiyatro vardır.
Artvin|K|Yemyeşil ormanları, Çoruh Nehri ve Karagöl'leriyle bilinir.
Aydın|E|İnciriyle ünlüdür. Kuşadası ve eski Afrodisias kenti buradadır.
Balıkesir|M|Hem Marmara hem Ege Denizi'ne kıyısı vardır. Ayvalık zeytinyağı ve höşmerim tatlısı ünlüdür.
Bilecik|M|Osmanlı Devleti'nin ilk yıllarının geçtiği yerdir. Söğüt ilçesi buradadır.
Bingöl|D|Adını dağlarındaki pek çok küçük gölden alır. Balıyla da bilinir.
Bitlis|D|Nemrut Krater Gölü buradadır: eski bir yanardağın ağzında oluşmuş bir göl. Ahlat'taki Selçuklu mezar taşları da ünlüdür.
Bolu|K|Abant Gölü ve Yedigöller'iyle bilinir. Mengen ilçesi aşçılarıyla ünlüdür.
Burdur|A|Salda Gölü'nün beyaz kumsalı ve ceviz ezmesiyle bilinir.
Bursa|M|Uludağ, İskender kebabı ve kestane şekeriyle bilinir. Karagöz ile Hacivat'ın şehri sayılır.
Çanakkale|M|Çanakkale Savaşı'nın geçtiği yerdir. Çok eski Truva kenti de buradadır.
Çankırı|I|Yer altındaki büyük tuz mağarasıyla bilinir.
Çorum|K|Leblebisiyle ünlüdür. Hititlerin başkenti Hattuşa buradadır.
Denizli|E|Pamukkale'nin bembeyaz basamakları buradadır. Denizli horozu uzun ötüşüyle ünlüdür.
Diyarbakır|G|Kenti çevreleyen uzun siyah taş surları ve kocaman karpuzuyla bilinir.
Edirne|M|Mimar Sinan'ın yaptığı Selimiye Camii ve Kırkpınar yağlı güreşleriyle bilinir.
Elazığ|D|Harput Kalesi, Hazar Gölü ve orcik şekeriyle bilinir.
Erzincan|D|Tulum peyniri, bakır işleri ve Girlevik Şelalesi'yle bilinir.
Erzurum|D|Palandöken'de kayak yapılır. Cağ kebabı ve oltu taşı ünlüdür.
Eskişehir|I|Porsuk Çayı, lületaşı ve çibörekle bilinir. Nasreddin Hoca'nın doğduğu Hortu köyü buradadır.
Gaziantep|G|Baklavası, fıstığı ve Zeugma Mozaik Müzesi'yle bilinir.
Giresun|K|Fındığıyla bilinir. Kirazın adının bu şehrin eski adı Kerasus'tan geldiği anlatılır.
Gümüşhane|K|Pestili, kömesi ve Karaca Mağarası'yla bilinir.
Hakkari|D|Yüksek Cilo Dağları, buzulları ve ters laleleriyle bilinir.
Hatay|A|Künefesi ve zengin yemekleriyle bilinir. Mozaik müzesi dünyanın en büyüklerindendir.
Isparta|A|Gülüyle ünlüdür; gül yağı ve gül suyu yapılır. Eğirdir Gölü buradadır.
Mersin|A|Tantunisi ve narenciyesiyle bilinir. Denizin içindeki Kız Kalesi çok ünlüdür.
İstanbul|M|Türkiye'nin en kalabalık şehridir. İki kıtanın, Asya ile Avrupa'nın üstünde kuruludur.
İzmir|E|Saat Kulesi, boyozu ve Kordon'uyla bilinir. Eski Efes kenti Selçuk ilçesindedir.
Kars|D|Kaşarı, balı ve kazıyla bilinir. Kışın donan Çıldır Gölü'nün üstünde atlı kızakla gezilir. Ani Harabeleri de buradadır.
Kastamonu|K|Taşköprü sarımsağı, Ilgaz Dağı ve eski konaklarıyla bilinir.
Kayseri|I|Mantısı, pastırması ve Erciyes Dağı'yla bilinir. Büyük mimar Sinan burada doğmuştur.
Kırklareli|M|Dupnisa Mağarası ve İğneada'daki longoz ormanlarıyla bilinir.
Kırşehir|I|Ahi Evran'ın şehridir. Neşet Ertaş gibi büyük halk ozanları burada yetişmiştir.
Kocaeli|M|Pişmaniyesi ve büyük fabrikalarıyla bilinir. Merkezi İzmit'tir.
Konya|I|Yüzölçümü en büyük ilimizdir. Mevlana Müzesi ve etli ekmeğiyle bilinir.
Kütahya|E|Çinileriyle ünlüdür: boyanıp fırınlanan süslü tabaklar ve karolar.
Malatya|D|Kayısısıyla ünlüdür. Dünyadaki kuru kayısının büyük bölümü buradan gider.
Manisa|E|Mesir macunu ve çekirdeksiz üzümüyle bilinir. Spil Dağı ve eski Lidya'nın başkenti Sart buradadır.
Kahramanmaraş|A|Dövülerek yenen Maraş dondurması ve biberiyle ünlüdür.
Mardin|G|Sarı taştan işlemeli evleri ve dar sokaklarıyla bilinir.
Muğla|E|Bodrum, Marmaris ve Fethiye buradadır. Çam balıyla da ünlüdür.
Muş|D|İlkbaharda ovası lalelerle kaplanır. Malazgirt Savaşı 1071'de burada yapılmıştır.
Nevşehir|I|Kapadokya'nın peribacaları, yer altı şehirleri ve sıcak hava balonlarıyla bilinir.
Niğde|I|Elması, patatesi ve Aladağlar'ıyla bilinir.
Ordu|K|Fındığı ve bulutların üstündeki yaylalarıyla bilinir. Boztepe'ye teleferikle çıkılır.
Rize|K|Çayıyla ünlüdür. Türkiye'nin en çok yağmur alan ilidir.
Sakarya|M|Sapanca Gölü ve ıslama köftesiyle bilinir. Merkezi Adapazarı'dır.
Samsun|K|Atatürk 19 Mayıs 1919'da buraya çıkarak Kurtuluş Savaşı'nı başlatmıştır. Pidesiyle de bilinir.
Siirt|G|Büryan kebabı, fıstığı ve battaniyesiyle bilinir.
Sinop|K|Türkiye'nin en kuzey ucu İnceburun buradadır. Filozof Diyojen de burada doğmuştur.
Sivas|I|Kangal köpeğiyle ünlüdür. 1919'da Sivas Kongresi burada toplanmıştır.
Tekirdağ|M|Köftesi ve ayçiçeği tarlalarıyla bilinir.
Tokat|K|Tokat kebabı, yazma baskısı ve Ballıca Mağarası'yla bilinir.
Trabzon|K|Sümela Manastırı, Uzungöl ve hamsisiyle bilinir.
Tunceli|D|Munzur Vadisi'nin suları, ormanları ve yaban keçileriyle bilinir.
Şanlıurfa|G|Göbeklitepe buradadır: yaklaşık 11.500 yıllık taş yapılar. Balıklıgöl de ünlüdür.
Uşak|E|Halıları ve tarhanasıyla bilinir. Karun Hazinesi buradaki müzededir.
Van|D|Türkiye'nin en büyük gölü Van Gölü'yle bilinir. İki gözü farklı renkte olabilen Van kedisi çok ünlüdür.
Yozgat|I|Çamlık Millî Parkı buradadır: Türkiye'nin ilk millî parkı.
Zonguldak|K|Taş kömürü madenleri ve Gökgöl Mağarası'yla bilinir.
Aksaray|I|Ihlara Vadisi ve Hasan Dağı'yla bilinir. Tuz Gölü'nün bir bölümü de buradadır.
Bayburt|K|Kalesi ve Çoruh Nehri'yle bilinir. Türkiye'nin en az nüfuslu ilidir.
Karaman|I|Koyunu, elması ve bisküvi fabrikalarıyla bilinir.
Kırıkkale|I|Ankara'nın komşusudur. Kızılırmak buradan geçer.
Batman|G|Petrolüyle bilinir. Dicle kıyısındaki eski Hasankeyf bu ildedir.
Şırnak|G|Cudi Dağı ve şalşepik denen el dokuması kumaşıyla bilinir.
Bartın|K|Amasra'nın iki koyu ve ahşap evleriyle bilinir.
Ardahan|D|Çiçek balı ve kaşarıyla bilinir. Çıldır Gölü'nün bir bölümü buradadır.
Iğdır|D|Ağrı Dağı'nın eteğindedir. Kayısısıyla bilinir.
Yalova|M|Kaplıcaları ve çiçek seralarıyla bilinir. Yüzölçümü en küçük ilimizdir.
Karabük|K|Safranbolu'nun eski evleri ve demir çelik fabrikasıyla bilinir.
Kilis|G|Kilis tavası ve zeytinleriyle bilinir.
Osmaniye|A|Yer fıstığıyla bilinir. Karatepe'de Geç Hitit döneminden kalma taş kabartmalar vardır.
Düzce|K|Fındığı, Melen Çayı'ndaki rafting ve Güzeldere Şelalesi'yle bilinir.`.split("\n").map((s, i) => { const [ad, b, n] = s.split("|"); return { no: i + 1, ad, b, n }; });
/** Büyükşehirler ve merkezler: harita adı ortası için kaydırma gerekmez; ağırlık merkezi hesaplanır. */

/** Kelime oyunu: eş ve zıt anlamlılar (3. sınıf düzeyi) */
const ES = "siyah-kara,beyaz-ak,kırmızı-al,yaşlı-ihtiyar,öğrenci-talebe,öğretmen-muallim,okul-mektep,doktor-hekim,cevap-yanıt,soru-sual,yıl-sene,kelime-sözcük,cümle-tümce,rüzgâr-yel,konuk-misafir,armağan-hediye,zengin-varlıklı,fakir-yoksul,anı-hatıra,uygar-medeni,yurt-vatan,al-kırmızı,baş-kafa,yürek-kalp,uzak-ırak,cömert-eli açık,sınav-imtihan,deneyim-tecrübe,ulus-millet,özgürlük-hürriyet,barış-sulh,dost-arkadaş,ev-konut,güz-sonbahar,ilkbahar-bahar,neden-sebep,sonuç-netice,istek-arzu,yardım-destek,güç-kuvvet,ileti-mesaj,görev-vazife,sağlık-sıhhat,kural-kaide,yanıt-cevap,çabuk-hızlı,duygu-his,tane-adet,vakit-zaman,bellek-hafıza".split(",").map(x => x.split("-"));
const ZIT = "sıcak-soğuk,uzun-kısa,büyük-küçük,açık-kapalı,ağır-hafif,yeni-eski,hızlı-yavaş,güzel-çirkin,kolay-zor,geniş-dar,kalın-ince,temiz-kirli,dolu-boş,ıslak-kuru,yüksek-alçak,çalışkan-tembel,gece-gündüz,iyi-kötü,uzak-yakın,erken-geç,az-çok,yaşlı-genç,sert-yumuşak,tatlı-acı,ileri-geri,içeri-dışarı,aşağı-yukarı,sağ-sol,ilk-son,cesur-korkak,zengin-fakir,mutlu-üzgün,doğru-yanlış,karanlık-aydınlık,gelmek-gitmek,almak-vermek,gülmek-ağlamak,inmek-çıkmak,başlamak-bitirmek,oturmak-kalkmak,cömert-cimri,taze-bayat,derin-sığ,sessiz-gürültülü,düz-eğri,acemi-usta,alt-üst,ön-arka,pahalı-ucuz,savaş-barış".split(",").map(x => x.split("-"));
/** Kelime Avı konuları: ızgarada aranır (boşluksuz) */
const AVLAR = [["Hayvanlar", "kedi köpek aslan zürafa penguen kartal tavşan sincap yunus kaplumbağa tilki leylek karınca balina"], ["Meyveler", "elma armut kiraz karpuz üzüm çilek portakal muz kayısı incir şeftali vişne kavun nar"], ["Okul", "kalem defter silgi tahta sıra çanta kitap cetvel öğretmen teneffüs harita makas boya tebeşir"], ["Uzay", "dünya güneş roket yıldız mars satürn jüpiter astronot uydu gezegen galaksi teleskop venüs"], ["Spor", "futbol basketbol voleybol yüzme koşu tenis kaleci hakem takım madalya güreş okçuluk jimnastik"], ["Doğa", "orman nehir göl deniz bulut yağmur çiçek yaprak toprak dağ şelale rüzgâr mağara ada"], ["Meslekler", "doktor aşçı pilot itfaiyeci marangoz terzi berber çiftçi mimar ressam kaptan veteriner hemşire"], ["Mutfak", "tencere kaşık çatal tabak bardak ekmek çorba tuz peynir zeytin sofra süt pilav"]].map(x => [x[0], x[1].replace("rüzgâr", "rüzgar").split(" ")]);
const BILMECE = `Kanadı var uçamaz, denizden çıkamaz. Nedir?|balık
Ben giderim o gider, önümde tin tin eder. Nedir?|gölge
Gökte açık pencere, kalaylı bir tencere. Nedir?|ay
Altı mermer üstü mermer, içinde bir gelin oynar. Nedir?|dil
Çarşıdan aldım bir tane, eve geldim bin tane. Nedir?|nar
Bilmece bildirmece, dil üstünde kaydırmaca. Nedir?|dondurma
Yer altında sakallı dede. Nedir?|pırasa
Ağzı var dili yok, nefesi var canı yok. Nedir?|balon
Sıra sıra odalar, birbirini kovalar. Nedir?|tren
Dört ayağı var yürümez, üstüne kitap koyarsın. Nedir?|masa
Her gün gelir geçer, hiç geri dönmez. Nedir?|zaman
Benim bir şeyim var, başkaları benden çok kullanır. Nedir?|ad,isim,adım,ismim
Ne kadar çok alırsan o kadar büyür. Nedir?|çukur
Islandıkça kurutur. Nedir?|havlu
Kat kat ama börek değil, soyanı ağlatır. Nedir?|soğan
İki camlı pencere, burnun üstünde bekler. Nedir?|gözlük
Dişi var ama ısırmaz. Nedir?|tarak,tarağ
Yaz gelir yeşerir, kış gelir soyunur. Nedir?|ağaç`.split("\n").map(x => { const [s, c] = x.split("|"); return { s, c: c.split(",") }; });
const SAKA = ["Öğretmen sormuş: Sinekle filin farkı nedir? Çocuk: Fil, sineğin üstüne konamaz!", "Domates yolda ezilince arkadaşı ne demiş? Hadi kalk ketçap, gidiyoruz!", "Balıklar neden bilgisayardan korkar? Çünkü internet ağdır!", "Matematik kitabı neden üzgünmüş? Çünkü çok problemi varmış!", "İki dağ konuşmuş. Biri demiş ki: Ne haber? Öbürü: Bildiğin gibi, hiç yerimden kıpırdamadım.", "Duvar saate ne demiş? Sen hiç durmaz mısın?", "Kardan adam kahvaltıda ne yer? Kar tanesi gevreği!", "Bir kalem öbürüne ne demiş? Bugün çok sivrisin!", "Sıfır sekize ne demiş? Kemerin çok yakışmış!", "Hangi balık yıldız olur? Denizyıldızı! Ama aslında o balık değildir."];
const BILGI = ["Ahtapotun üç kalbi vardır.", "Zürafanın boynunda, senin boynundaki kadar kemik vardır: yedi tane. Ama onunkiler çok uzundur.", "Işık, Güneş'ten Dünya'ya yaklaşık sekiz dakikada gelir.", "Dünyanın en büyük hayvanı mavi balinadır.", "Bal, ağzı kapalı ve kuru durursa çok uzun yıllar bozulmaz.", "Bir yıl 365 gündür. Dört yılda bir 366 gün olur ve şubat 29 çeker.", "Penguenler uçamaz ama çok iyi yüzer.", "Örümceklerin sekiz, böceklerin altı bacağı vardır.", "Satürn'ün halkaları çoğunlukla buz ve kaya parçalarından oluşur.", "Kartalın gözleri bizimkinden çok daha keskin görür.", "Karıncalar kendi ağırlığının katlarca fazlasını taşıyabilir.", "Dünyadaki suyun çok büyük bölümü tuzludur."];

/** Işınlan: elle seçilmiş şehirler. id|şehir|ülke|kod|kıta|başkent|merhaba (okunuş)|enlem|boylam|saat dilimi|gezilecek yer|bilgi|radyo adı|radyo */
const SEHIR = `paris|Paris|Fransa|FR|Avrupa|Paris|Bonjour (bonjur)|48.858|2.294|Europe/Paris|Eyfel Kulesi|Eyfel Kulesi demirden yapılmıştır. Yazın demir ısınıp genleşince birkaç santim uzar.|France Musique|https://icecast.radiofrance.fr/francemusique-midfi.mp3
londra|Londra|Birleşik Krallık|GB|Avrupa|Londra|Hello (helov)|51.501|-0.125|Europe/London|Büyük saat kulesi|İki katlı kırmızı otobüsleriyle ünlüdür. Arabalar yolun solundan gider.|Classic FM|https://media-ssl.musicradio.com/ClassicFMMP3
venedik|Venedik|İtalya|IT|Avrupa|Roma|Ciao (çav)|45.434|12.338|Europe/Rome|San Marco Meydanı|Sokakların yerinde kanallar vardır. İnsanlar tekneyle gezer.|Venice Classic Radio|https://uk2.streamingpulse.com/ssl/vcr1
viyana|Viyana|Avusturya|AT|Avrupa|Viyana|Hallo (halo)|48.208|16.373|Europe/Vienna|Schönbrunn Sarayı|Büyük besteci Mozart uzun yıllar burada yaşadı.|Ö1|https://orf-live.ors-shoutcast.at/oe1-q1a
zurih|Zürih|İsviçre|CH|Avrupa|Bern|Grüezi (grüetsi)|47.369|8.539|Europe/Zurich|Zürih Gölü|İsviçre'de dört resmî dil konuşulur. Çikolatası ve Alp Dağları ünlüdür.|Swiss Classic|https://stream.srg-ssr.ch/m/rsc_de/mp3_128
amsterdam|Amsterdam|Hollanda|NL|Avrupa|Amsterdam|Hallo (halo)|52.374|4.890|Europe/Amsterdam|Kanallar|Şehirde bisiklet, insandan çoktur! Lale bahçeleriyle de ünlüdür.|NPO Klassiek|https://icecast.omroep.nl/radio4-bb-mp3
oslo|Oslo|Norveç|NO|Avrupa|Oslo|Hei (hay)|59.907|10.753|Europe/Oslo|Opera binası|Norveç'in kuzeyinde yazın güneş haftalarca hiç batmaz.|NRK Klassisk|https://lyd.nrk.no/nrk_radio_klassisk_mp3_h
stockholm|Stockholm|İsveç|SE|Avrupa|Stockholm|Hej (hey)|59.325|18.071|Europe/Stockholm|Eski şehir Gamla Stan|On dört adanın üstüne kuruludur. Pippi Uzunçorap'ın yazarı İsveçlidir.|Sveriges Radio P2|https://live1.sr.se/p2-aac-128
helsinki|Helsinki|Finlandiya|FI|Avrupa|Helsinki|Hei (hey)|60.170|24.952|Europe/Helsinki|Beyaz katedral|Finlandiya'da binlerce göl vardır. Kışın bazı göllerin üstünde yürünür.|Yle Klassinen|https://icecast.live.yle.fi/radio/YleKlassinen/icecast.audio
varsova|Varşova|Polonya|PL|Avrupa|Varşova|Cześć (çeşç)|52.248|21.014|Europe/Warsaw|Eski Şehir Meydanı|Dünya'nın Güneş'in çevresinde döndüğünü anlatan Kopernik Polonyalıydı.|RMF Classic|https://rs9-krk2.rmfstream.pl/rmf_classic
budapeste|Budapeşte|Macaristan|HU|Avrupa|Budapeşte|Szia (siya)|47.507|19.045|Europe/Budapest|Parlamento|Zekâ küpünü Macar Ernő Rubik icat etti. Şehri Tuna Nehri ikiye böler.|Bartók Rádió|https://icast.connectmedia.hu/4741/mr3.mp3
atina|Atina|Yunanistan|GR|Avrupa|Atina|Yasu|37.972|23.726|Europe/Athens|Akropolis|Çağımızın ilk Olimpiyat Oyunları 1896'da burada yapıldı.|ERT Trito|https://radiostreaming.ert.gr/ert-trito
dublin|Dublin|İrlanda|IE|Avrupa|Dublin|Dia duit (dia gıç)|53.344|-6.267|Europe/Dublin|Liffey Nehri|İrlanda çok yağmur aldığı için yemyeşildir. Simgelerinden biri arptır.|RTÉ lyric fm|https://icecast.rte.ie/lyric
berlin|Berlin|Almanya|DE|Avrupa|Berlin|Hallo (halo)|52.516|13.378|Europe/Berlin|Brandenburg Kapısı|Şehir uzun yıllar bir duvarla ikiye bölünmüştü. Duvar 1989'da açıldı.|radio3|https://dispatcher.rndfnk.com/rbb/rbbkultur/live/mp3/mid
munih|Münih|Almanya|DE|Avrupa|Berlin|Servus (zervus)|48.137|11.575|Europe/Berlin|Marienplatz|Alp Dağları'na yakındır. Teknik müzesi çocukların en sevdiği yerlerdendir.|BR-Klassik|https://dispatcher.rndfnk.com/br/brklassik/live/mp3/mid
barselona|Barselona|İspanya|ES|Avrupa|Madrid|Hola (ola)|41.404|2.174|Europe/Madrid|Sagrada Família|Sagrada Família kilisesinin yapımı 1882'de başladı. Bazı bölümleri hâlâ yapılıyor.|Catalunya Música|https://shoutcast.ccma.cat/ccma/catalunyamusicaHD.mp3
lizbon|Lizbon|Portekiz|PT|Avrupa|Lizbon|Olá (ola)|38.712|-9.139|Europe/Lisbon|Belém Kulesi|Dik yokuşlarını sarı tramvaylarla çıkarsın.||
prag|Prag|Çekya|CZ|Avrupa|Prag|Ahoj (ahoy)|50.087|14.421|Europe/Prague|Astronomik saat|Altı yüz yıldan eski bir saati var. Saat başı küçük heykeller dolaşır.||
kopenhag|Kopenhag|Danimarka|DK|Avrupa|Kopenhag|Hej (hay)|55.676|12.568|Europe/Copenhagen|Küçük Deniz Kızı heykeli|Lego Danimarka'da icat edildi. Masal yazarı Andersen de burada yaşadı.|Radio Jazz|https://radiojazzcopenhagen.out.airtime.pro/radiojazzcopenhagen_a
kiev|Kiev|Ukrayna|UA|Avrupa|Kiev|Pryvit (privit)|50.450|30.523|Europe/Kiev|Altın kubbeli kiliseler|Ukrayna'nın kocaman ayçiçeği ve buğday tarlaları vardır.|Radio Jazz|https://online.radiojazz.ua/RadioJazz_Gold
reykjavik|Reykjavik|İzlanda|IS|Avrupa|Reykjavik|Halló (halo)|64.146|-21.942|Atlantic/Reykjavik|Kaynaçlar|İzlanda'da hem buzul hem yanardağ vardır. Evler sıcak yer altı suyuyla ısınır.||
newyork|New York|Amerika Birleşik Devletleri|US|Kuzey Amerika|Washington|Hi (hay)|40.758|-73.986|America/New_York|Özgürlük Heykeli|Özgürlük Heykeli Fransa'nın armağanıdır.|WQXR|https://stream.wqxr.org/wqxr
toronto|Toronto|Kanada|CA|Kuzey Amerika|Ottawa|Hello (helov)|43.643|-79.387|America/Toronto|CN Kulesi|Kanada'nın bayrağında akçaağaç yaprağı vardır. Akçaağaç şurubu çok sevilir.|JAZZ.FM91|https://jazzfm91.streamb.live/SB00009
meksiko|Meksiko|Meksika|MX|Kuzey Amerika|Meksiko|Hola (ola)|19.433|-99.133|America/Mexico_City|Büyük meydan Zócalo|Çikolatanın yapıldığı kakao, binlerce yıl önce bu bölgede içilirdi.||
havana|Havana|Küba|CU|Kuzey Amerika|Havana|Hola (ola)|23.137|-82.358|America/Havana|Renkli eski sokaklar|Sokaklarında rengârenk eski arabalar gezer.||
santiago|Santiago|Şili|CL|Güney Amerika|Santiago|Hola (ola)|-33.440|-70.654|America/Santiago|And Dağları|Şili haritada incecik uzun bir şerit gibidir.|Radio Beethoven|https://unlimited5-us.dps.live/beethovenfm/aac/icecast.audio
rio|Rio de Janeiro|Brezilya|BR|Güney Amerika|Brasilia|Olá (ola)|-22.952|-43.210|America/Sao_Paulo|Dağın tepesindeki dev heykel|Brezilya'da dünyanın en büyük yağmur ormanı Amazon vardır.||
lima|Lima|Peru|PE|Güney Amerika|Lima|Hola (ola)|-12.046|-77.043|America/Lima|Büyük Okyanus kıyısı|Patates ilk kez And Dağları'nda, bu ülkenin olduğu yerlerde yetiştirildi. Lamalar da burada yaşar.||
buenosaires|Buenos Aires|Arjantin|AR|Güney Amerika|Buenos Aires|Hola (ola)|-34.608|-58.372|America/Argentina/Buenos_Aires|Renkli La Boca mahallesi|Tango dansı bu şehirde ve komşu ülke Uruguay'da doğdu.||
kahire|Kahire|Mısır|EG|Afrika|Kahire|Merhaba (Arapçası da böyle!)|29.979|31.134|Africa/Cairo|Giza Piramitleri|Büyük Piramit yaklaşık 4.500 yaşındadır. Nil, dünyanın en uzun nehirlerindendir.||
capetown|Cape Town|Güney Afrika|ZA|Afrika|Pretoria, Cape Town ve Bloemfontein|Molo|-33.925|18.424|Africa/Johannesburg|Masa Dağı|Tepesi masa gibi dümdüz bir dağı var. Yakınındaki kumsalda penguenler yaşar.|Fine Music Radio|https://edge.iono.fm/xice/fmr_live_medium.aac
nairobi|Nairobi|Kenya|KE|Afrika|Nairobi|Jambo (cambo)|-1.286|36.817|Africa/Nairobi|Şehrin yanındaki millî park|Şehrin hemen yanında zürafalar ve aslanlar yaşar.||
marakes|Marakeş|Fas|MA|Afrika|Rabat|Merhba|31.626|-7.989|Africa/Casablanca|Büyük meydan|Evleri kızıl renkli olduğu için Kızıl Şehir denir.||
antananarivo|Antananarivo|Madagaskar|MG|Afrika|Antananarivo|Salama|-18.914|47.532|Indian/Antananarivo|Tepelerdeki evler|Lemurlar doğada yalnızca Madagaskar'da yaşar.||
baku|Bakü|Azerbaycan|AZ|Asya|Bakü|Salam|40.366|49.835|Asia/Baku|Kız Kalesi|Dilimiz çok benzer, birçok sözü anlarsın! Hazar, dünyanın en büyük gölüdür.||
tiflis|Tiflis|Gürcistan|GE|Asya|Tiflis|Gamarcoba|41.690|44.808|Asia/Tbilisi|Nehir üstündeki kale|Gürcülerin kendilerine özgü kıvrım kıvrım bir alfabesi vardır.||
taskent|Taşkent|Özbekistan|UZ|Asya|Taşkent|Salom|41.311|69.280|Asia/Tashkent|Süslü metro durakları|Özbekçe Türkçenin akrabasıdır: "bir, ikki, uch" diye sayarlar.||
astana|Astana|Kazakistan|KZ|Asya|Astana|Sälem|51.128|71.430|Asia/Almaty|Bayterek Kulesi|Kazakistan, dünyanın denize kıyısı olmayan en büyük ülkesidir. Elmanın atası buradaki dağlardadır.||
tokyo|Tokyo|Japonya|JP|Asya|Tokyo|Konniçiva|35.659|139.745|Asia/Tokyo|Tokyo Kulesi|Dünyanın en kalabalık kentlerindendir. Hızlı trenler saatte 300 kilometreye ulaşır.||
seul|Seul|Güney Kore|KR|Asya|Seul|Annyeong (annyong)|37.579|126.977|Asia/Seoul|Gyeongbokgung Sarayı|Tekvando Kore'de doğdu. Kore alfabesini bir kral hazırlattı.||
pekin|Pekin|Çin|CN|Asya|Pekin|Nǐ hǎo (ni hao)|39.916|116.397|Asia/Shanghai|Yasak Şehir|Kâğıt ve pusula Çin'de icat edildi. Çin Seddi şehrin kuzeyinden geçer.||
yenidelhi|Yeni Delhi|Hindistan|IN|Asya|Yeni Delhi|Namaste|28.613|77.229|Asia/Kolkata|Hindistan Kapısı|Satranç oyununun atası Hindistan'da doğdu.||
singapur|Singapur|Singapur|SG|Asya|Singapur|Hello (helov)|1.284|103.861|Asia/Singapore|Dev yapay ağaçlar|Hem şehir hem ülkedir. Ekvator'a yakın olduğu için hep sıcaktır.||
sidney|Sidney|Avustralya|AU|Okyanusya|Kanberra|G'day (gıdey)|-33.857|151.215|Australia/Sydney|Opera Binası|Biz kışı yaşarken orada yazdır. Kanguru ve koala Avustralya'da yaşar.||
wellington|Wellington|Yeni Zelanda|NZ|Okyanusya|Wellington|Kia ora (kia ora)|-41.287|174.776|Pacific/Auckland|Rüzgârlı liman|Uçamayan kivi kuşu yalnızca bu ülkede yaşar.|RNZ Concert|https://stream-ice.radionz.co.nz/concert_aac64`.split("\n").map(s => { const [id, ad, ulke, kod, kita, baskent, selam, en, boy, dilim, yer, bilgi, rad, radu] = s.split("|"); return { id, ad, ulke, kod, kita, baskent, selam, en: Number(en), boy: Number(boy), dilim, yer, bilgi, rad, radu }; });
const KITA = ["Avrupa", "Asya", "Afrika", "Kuzey Amerika", "Güney Amerika", "Okyanusya"];
const bayrak = k => k.replace(/./g, c => String.fromCodePoint(127397 + c.charCodeAt(0)));

/** Takımlar: id, ad, [ana renk, ikinci renk], ESPN no. Arma kullanılmaz. */
const TAKIM = [["bjk", "Beşiktaş", "#17181A", "#FFFFFF", 1895], ["gs", "Galatasaray", "#A6192E", "#FFB81C", 432], ["fb", "Fenerbahçe", "#14284F", "#FFE000", 436], ["ts", "Trabzonspor", "#7A1F3D", "#4FA8DC", 997], ["goz", "Göztepe", "#C8102E", "#FFD100", 789], ["sam", "Samsunspor", "#C8102E", "#FFFFFF", 11429], ["bas", "Başakşehir", "#1B2B52", "#F26A21", 7914], ["kon", "Konyaspor", "#0B7A3E", "#FFFFFF", 7648], ["koc", "Kocaelispor", "#0A7D3C", "#111111", 995], ["kas", "Kasımpaşa", "#1C3F94", "#FFFFFF", 6870], ["gen", "Gençlerbirliği", "#C8102E", "#111111", 996], ["gfk", "Gaziantep FK", "#C8102E", "#111111", 20070], ["eyp", "Eyüpspor", "#5B2A86", "#FFD100", 20729], ["riz", "Çaykur Rizespor", "#0B7A3E", "#1C6FB8", 7656], ["ala", "Alanyaspor", "#E36F1E", "#0B7A3E", 9078], ["mil", "Türkiye Millî Takımı", "#C8102E", "#FFFFFF", 465]].map(x => ({ id: x[0], ad: x[1], a: x[2], b: x[3], no: x[4] }));

const DERSLER = ["Türkçe", "Matematik", "Hayat Bilgisi", "Fen Bilimleri", "İngilizce", "Görsel Sanatlar", "Müzik", "Beden Eğitimi ve Oyun", "Serbest Etkinlik"];
const DRENK = { "Türkçe": "#D9480F", "Matematik": "#1C5FBF", "Hayat Bilgisi": "#2B8A3E", "Fen Bilimleri": "#087F8C", "İngilizce": "#A61E4D", "Görsel Sanatlar": "#9C36B5", "Müzik": "#B7791F", "Beden Eğitimi ve Oyun": "#C92A2A", "Serbest Etkinlik": "#495057" };
const DCANTA = { "Türkçe": ["Türkçe kitabı ve defteri"], "Matematik": ["Matematik kitabı ve defteri", "Cetvel"], "Hayat Bilgisi": ["Hayat Bilgisi kitabı"], "Fen Bilimleri": ["Fen kitabı ve defteri"], "İngilizce": ["İngilizce kitabı"], "Görsel Sanatlar": ["Resim defteri", "Boyalar"], "Müzik": ["Müzik defteri"], "Beden Eğitimi ve Oyun": ["Eşofman", "Spor ayakkabısı"] };
if (typeof module !== "undefined") module.exports = { IL, ES, ZIT, AVLAR, BILMECE, SEHIR, KITA, TAKIM, DERSLER };
