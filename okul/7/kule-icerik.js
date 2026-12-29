"use strict";
/* Bilgi Kulesi soruları. Satır: soru|doğru|yanlış|yanlış|yanlış|açıklama. Kesin, tartışmasız ve zamanla eskimeyen bilgi konur; "en kalabalık", rekor sahibi, görevdeki kişi gibi değişen şey sorulmaz. */
const KUSOR = [["hayvan", "Hayvanlar", `Hangi hayvan yavrusunu karnındaki kesede taşır?|Kanguru|Zürafa|Ayı|Deve|Kanguru yavrusu doğduğunda çok küçüktür, kesede büyür.
Örümceğin kaç bacağı vardır?|8|6|4|10|Örümceklerin sekiz bacağı vardır, bu yüzden böcek sayılmazlar.
Böceklerin kaç bacağı vardır?|6|8|4|12|Karınca, arı ve uğur böceği gibi bütün böceklerin altı bacağı vardır.
Hangisi memeli bir hayvandır?|Yunus|Köpek balığı|Hamsi|Penguen|Yunus akciğerleriyle solur ve yavrusunu sütle besler.
Hangi kuş uçamaz?|Deve kuşu|Serçe|Leylek|Kartal|Deve kuşu uçamaz ama çok hızlı koşar.
Uçabilen memeli hangisidir?|Yarasa|Sincap|Tavşan|Fare|Yarasanın kanatları vardır ve yavrusunu sütle besler.
Kurbağanın yavrusuna ne denir?|İribaş|Tırtıl|Civciv|Oğlak|İribaşlar suda yaşar, büyüdükçe bacakları çıkar.
Keçinin yavrusuna ne denir?|Oğlak|Kuzu|Buzağı|Tay|Kuzu koyunun, buzağı ineğin, tay atın yavrusudur.
Atın yavrusuna ne denir?|Tay|Sıpa|Kuzu|Enik|Sıpa eşeğin, enik köpeğin yavrusudur.
İneğin yavrusuna ne denir?|Buzağı|Oğlak|Palaz|Tay|Yeni doğan inek yavrusuna buzağı denir.
Kelebek olmadan önceki hâlin adı nedir?|Tırtıl|İribaş|Civciv|Solucan|Tırtıl koza ya da kabuk içinde değişir ve kelebek olur.
Arılar bal yapmak için çiçeklerden ne toplar?|Bal özü|Yaprak|Tohum|Dal|Arılar çiçeklerin tatlı bal özünü kovana taşır.
Hangi hayvan suyu hortumuyla çeker?|Fil|Gergedan|Su aygırı|Zebra|Fil suyu hortumuna çeker, sonra ağzına boşaltır.
Karada yaşayan en uzun boylu hayvan hangisidir?|Zürafa|Fil|Deve|At|Zürafa uzun boynuyla yüksek dalların yapraklarına ulaşır.
Dünyanın en büyük hayvanı hangisidir?|Mavi balina|Fil|Köpek balığı|Zürafa|Mavi balina, bilinen bütün hayvanların en büyüğüdür.
Karada yaşayan en büyük hayvan hangisidir?|Afrika fili|Gergedan|Bizon|Kutup ayısı|En büyük hayvan mavi balinadır ama o denizde yaşar.
Hangi hayvan hem suda hem karada yaşayabilir?|Kurbağa|Serçe|Kedi|Hamsi|Kurbağalar iki yaşamlı hayvanlardır.
Hangi hayvanın gövdesi dikenlerle kaplıdır?|Kirpi|Köstebek|Sincap|Porsuk|Kirpi korkunca top gibi yuvarlanır.
Balıklar suda ne ile solur?|Solungaç|Akciğer|Yüzgeç|Pul|Solungaçlar sudaki oksijeni alır.
Hangi kuş gece avlanır?|Baykuş|Serçe|Güvercin|Tavuk|Baykuşun gözleri az ışıkta çok iyi görür.
Penguenler en çok dünyanın hangi yarısında yaşar?|Güney yarısında|Kuzey yarısında|Yalnız çöllerde|Yalnız göllerde|Kutup ayısı kuzeyde, penguenler güneyde yaşar; doğada karşılaşmazlar.
Kutup ayısı nerede yaşar?|Kuzey Kutbu çevresinde|Güney Kutbu'nda|Çölde|Yağmur ormanında|Güney Kutbu'nda ayı yoktur, orada penguenler vardır.
Hangi hayvan evini sırtında taşır?|Salyangoz|Solucan|Karınca|Kertenkele|Salyangozun kabuğu onunla birlikte büyür.
Hangi hayvan yumurtlar?|Tavuk|Kedi|Koyun|Tavşan|Kuşların hepsi yumurtlar; tavuk da bir kuştur.
Kuşların gövdesini ne kaplar?|Tüy|Pul|Kürk|Kabuk|Tüyler kuşu sıcak tutar ve uçmasına yardım eder.
Hangisi sürüngendir?|Kertenkele|Kurbağa|Yunus|Yarasa|Kertenkele, yılan ve kaplumbağa sürüngendir.
Ahtapotun kaç kolu vardır?|8|6|10|4|Ahtapot sekiz koluyla hem tutar hem hareket eder.
Hangi hayvan otçuldur?|Zebra|Aslan|Kurt|Kaplan|Zebra ot yer. Aslan, kurt ve kaplan etçildir.
Hangi hayvan etçildir?|Aslan|İnek|Zürafa|Koyun|Aslan avlanarak beslenir.
Kunduz nereye baraj yapar?|Akarsuya|Ağacın tepesine|Çöle|Mağaraya|Kunduz dalları ve çamuru dizerek suyun önünü keser.
Hangi hayvan rengini değiştirmesiyle tanınır?|Bukalemun|Fil|At|Leylek|Bukalemun, duygusuna ve ortamın ısısına göre renk değiştirir.
Develer hörgüçlerinde ne saklar?|Yağ|Su|Kum|Süt|Hörgüçte su değil yağ vardır; deve bunu enerji için kullanır.
İpek hangi hayvanın kozasından elde edilir?|İpek böceği|Arı|Örümcek|Çekirge|İpek böceğinin kozası tek ve çok uzun bir iplikten oluşur.
Hangi hayvanın üstünde siyah beyaz çizgiler vardır?|Zebra|Eşek|Geyik|Kanguru|Her zebranın çizgileri birbirinden farklıdır.
Leylekler sonbaharda ne yapar?|Sıcak ülkelere göç eder|Kış uykusuna yatar|Deniz altına iner|Tüylerini boyar|Leylekler baharda geri döner.
Hangi hayvan kış uykusuna yatar?|Kirpi|At|Serçe|Koyun|Kirpi kışı yuvasında uyuyarak geçirir, baharda uyanır.
Van kedisi hangi özelliğiyle ünlüdür?|İki gözü farklı renkte olabilir|Kuyruğu yoktur|Çizgilidir|Uçabilir|Van kedilerinin bir gözü mavi, öbürü kehribar rengi olabilir.
Kangal ne tür bir hayvandır?|Köpek|At|Kedi|Koyun|Kangal, Sivas'ın Kangal ilçesinden adını alan çoban köpeğidir.
Koyunun tüyüne ne denir?|Yün|İpek|Pamuk|Keten|Yünden kazak, çorap ve halı yapılır.
Deniz atı aslında ne tür bir hayvandır?|Balık|At|Yengeç|Solucan|Deniz atı dik yüzen küçük bir balıktır.
Karıncalar nasıl yaşar?|Koloni hâlinde|Tek başına|Suyun içinde|Kuş yuvasında|Karıncalar kalabalık topluluklarda iş bölümü yapar.
Dişi aslanda hangisi yoktur?|Yele|Kuyruk|Pençe|Diş|Gür yele yetişkin erkek aslanlarda bulunur.`], ["uzay", "Uzay", `Dünya'ya ısı ve ışık veren yıldız hangisidir?|Güneş|Ay|Mars|Kutup Yıldızı|Güneş bize en yakın yıldızdır.
Güneş'e en yakın gezegen hangisidir?|Merkür|Venüs|Dünya|Mars|Sıra şöyledir: Merkür, Venüs, Dünya, Mars.
Dünya, Güneş'e yakınlıkta kaçıncı gezegendir?|3.|1.|2.|5.|Merkür ve Venüs'ten sonra Dünya gelir.
Güneş sistemindeki en büyük gezegen hangisidir?|Jüpiter|Satürn|Dünya|Neptün|Jüpiter'in içine binden fazla Dünya sığar.
Güneş sisteminde kaç gezegen vardır?|8|7|10|12|Merkür, Venüs, Dünya, Mars, Jüpiter, Satürn, Uranüs, Neptün.
Hangisine Kızıl Gezegen denir?|Mars|Venüs|Satürn|Merkür|Mars'ın toprağında pas gibi kırmızı demir tozu vardır.
Geniş ve parlak halkalarıyla ünlü gezegen hangisidir?|Satürn|Mars|Merkür|Venüs|Satürn'ün halkaları buz ve taş parçalarından oluşur.
Dünya'nın doğal uydusu hangisidir?|Ay|Güneş|Mars|Venüs|Ay, Dünya'nın çevresinde döner.
Dünya kendi çevresinde bir kez ne kadar sürede döner?|Bir günde|Bir haftada|Bir ayda|Bir yılda|Bu dönüş sayesinde gece ve gündüz olur.
Dünya, Güneş'in çevresini ne kadar sürede dolanır?|Bir yılda|Bir günde|Bir haftada|Bir ayda|365 gün ve yaklaşık 6 saat sürer.
Gece ve gündüz neden oluşur?|Dünya kendi çevresinde döndüğü için|Güneş söndüğü için|Ay Güneş'i kapattığı için|Bulutlar geldiği için|Güneş'e dönük yüz gündüz, öbür yüz gecedir.
Ay'a ilk ayak basan insan kimdir?|Neil Armstrong|Yuri Gagarin|Albert Einstein|Galileo Galilei|Neil Armstrong 1969'da Ay'a ilk adımı attı.
Uzaya çıkan ilk insan kimdir?|Yuri Gagarin|Neil Armstrong|Isaac Newton|Thomas Edison|Yuri Gagarin 1961'de Dünya'nın çevresini dolandı.
Uzaya çıkan ilk kadın kimdir?|Valentina Tereşkova|Marie Curie|Sabiha Gökçen|Halide Edip Adıvar|Tereşkova 1963'te uzaya gitti.
Uzaya çıkan ilk Türk vatandaşı kimdir?|Alper Gezeravcı|Vecihi Hürkuş|Sabiha Gökçen|Aziz Sancar|Alper Gezeravcı 2024'te Uluslararası Uzay İstasyonu'na gitti.
Uzayda çalışan insanlara ne denir?|Astronot|Kaptan|Dalgıç|Makinist|Astronotlar uzun ve zorlu bir eğitim alır.
Gökyüzünü yakından görmek için ne kullanılır?|Teleskop|Mikroskop|Termometre|Pusula|Mikroskop ise çok küçük şeyleri büyütür.
Gökyüzünü inceleyen bilim hangisidir?|Astronomi|Biyoloji|Coğrafya|Müzik|Astronomiye gök bilimi de denir.
Ay'ın ışığı nereden gelir?|Güneş'ten|Kendi içinden|Dünya'dan|Bulutlardan|Ay kendi ışığını üretmez, Güneş ışığını yansıtır.
Ay'ın yuvarlak ve tam parlak göründüğü evreye ne denir?|Dolunay|Hilal|Yeni ay|İlk dördün|Dolunayda Ay'ın aydınlık yüzünün tamamını görürüz.
Ay'ın ince bir yay gibi göründüğü hâline ne denir?|Hilal|Dolunay|Son dördün|Tutulma|Bayrağımızda da hilal vardır.
Güneş tutulmasında Güneş'in önüne ne geçer?|Ay|Mars|Bulut|Venüs|Ay, Dünya ile Güneş'in arasına girer.
Güneş tutulmasına çıplak gözle bakmak neden yanlıştır?|Göze zarar verir|Güneş kızar|Ay kaçar|Hava bozulur|Güneş'e hiçbir zaman doğrudan bakılmaz; özel gözlük gerekir.
İçinde yaşadığımız gök adanın adı nedir?|Samanyolu|Andromeda|Büyük Ayı|Orion|Güneş, Samanyolu'ndaki milyarlarca yıldızdan biridir.
Yıldızlar neden gündüz görünmez?|Gökyüzü çok aydınlık olduğu için|Uyudukları için|Söndükleri için|Yere indikleri için|Yıldızlar gündüz de oradadır.
Hangisi bir yıldızdır?|Güneş|Ay|Dünya|Jüpiter|Yıldızlar kendi ışığını üretir.
Hangisi bir gezegendir?|Neptün|Ay|Güneş|Kutup Yıldızı|Neptün, Güneş'e en uzak gezegendir.
Güneş'e en uzak gezegen hangisidir?|Neptün|Mars|Satürn|Venüs|Neptün'ün Güneş çevresinde bir turu yaklaşık 165 yıl sürer.
Dünya'ya uzaktan bakınca neden mavi görünür?|Çoğu suyla kaplı olduğu için|Mavi taşlar olduğu için|Boyandığı için|Çok soğuk olduğu için|Yeryüzünün yaklaşık dörtte üçü sudur.
Kutup Yıldızı bize hangi yönü gösterir?|Kuzey|Güney|Doğu|Batı|Kuzey yarım kürede yaşayanlar yönünü onunla bulabilir.
Uzay istasyonunda bırakılan kalem ne yapar?|Havada süzülür|Hemen yere düşer|Erir|Büyür|Uzay istasyonunda astronotlar da eşyalar da havada süzülür.
Astronotlar uzay boşluğuna çıkarken ne giyer?|Uzay giysisi|Yağmurluk|Mayo|Palto|Giysi hava sağlar, sıcaktan ve soğuktan korur.
Dünya'nın çevresini saran hava katmanına ne denir?|Atmosfer|Okyanus|Yörünge|Kabuk|Atmosfer bizi Güneş'in zararlı ışınlarından da korur.
Gök taşlarının Ay'da açtığı çukurlara ne denir?|Krater|Mağara|Vadi|Göl|Ay'da rüzgâr ve yağmur olmadığı için kraterler çok uzun süre silinmez.
Güneş'in çevresinde dolanan, uzun kuyruklu buzlu gök cismi hangisidir?|Kuyruklu yıldız|Gezegen|Uydu|Bulut|Güneş'e yaklaşınca buzu buharlaşır ve kuyruğu oluşur.
Halley nedir?|Kuyruklu yıldız|Gezegen|Roket|Uzay istasyonu|Halley yaklaşık 76 yılda bir Dünya'dan görülür.
Mars'ta gezen araçlar nasıl araçlardır?|İnsansız keşif araçları|Otobüsler|Bisikletler|Gemiler|Bu araçlar fotoğraf çeker ve toprağı inceler.
Dünya'nın çevresinde dolanan yapay uydular ne işe yarar?|Haberleşme ve hava tahmini|Yağmur yapmaya|Geceyi aydınlatmaya|Rüzgâr estirmeye|Televizyon, yön bulma ve hava tahmini uydulardan yararlanır.
Güneş, Dünya'ya göre nasıldır?|Çok daha büyüktür|Çok daha küçüktür|Aynı boydadır|Biraz küçüktür|Güneş uzakta olduğu için küçük görünür.
Güneş hangi yönden doğar?|Doğu|Batı|Kuzey|Güney|Güneş doğudan doğar, batıdan batar.
Gökyüzünde yıldızların oluşturduğu şekillere ne denir?|Takımyıldızı|Gök kuşağı|Gezegen|Krater|Büyük Ayı ünlü bir takımyıldızıdır.
Ay, Dünya'nın çevresini yaklaşık ne kadar sürede dolanır?|Bir ayda|Bir günde|Bir yılda|Bir saatte|Yaklaşık 27 gün sürer.`], ["turkiye", "Türkiye", `Türkiye'nin başkenti neresidir?|Ankara|İstanbul|İzmir|Bursa|Ankara 13 Ekim 1923'te başkent oldu.
Türkiye Cumhuriyeti ne zaman kuruldu?|29 Ekim 1923|23 Nisan 1920|19 Mayıs 1919|30 Ağustos 1922|Bu yüzden 29 Ekim Cumhuriyet Bayramı'dır.
Türkiye Büyük Millet Meclisi ne zaman açıldı?|23 Nisan 1920|29 Ekim 1923|30 Ağustos 1922|10 Kasım 1938|Atatürk bu günü çocuklara armağan etti.
Türkiye Cumhuriyeti'nin kurucusu ve ilk cumhurbaşkanı kimdir?|Mustafa Kemal Atatürk|İsmet İnönü|Fevzi Çakmak|Kazım Karabekir|İkinci cumhurbaşkanı İsmet İnönü'dür.
Atatürk nerede doğdu?|Selanik|Ankara|Samsun|Sivas|Atatürk 1881'de Selanik'te doğdu.
İstiklal Marşı'nın şairi kimdir?|Mehmet Âkif Ersoy|Orhan Veli Kanık|Yunus Emre|Yahya Kemal Beyatlı|Marşımız 12 Mart 1921'de kabul edildi.
Türkiye'nin kaç ili vardır?|81|67|77|90|Plaka numaraları 01'den 81'e kadar gider.
Türkiye kaç coğrafi bölgeye ayrılır?|7|5|8|10|Marmara, Ege, Akdeniz, Karadeniz, İç Anadolu, Doğu Anadolu ve Güneydoğu Anadolu.
Türkiye'nin en yüksek dağı hangisidir?|Ağrı Dağı|Uludağ|Erciyes Dağı|Kaçkar Dağı|Yüksekliği 5137 metredir.
Türkiye'nin en büyük gölü hangisidir?|Van Gölü|Tuz Gölü|Beyşehir Gölü|Salda Gölü|Van Gölü'nün suyu sodalıdır.
Türkiye'nin kuzeyindeki deniz hangisidir?|Karadeniz|Akdeniz|Ege Denizi|Kızıldeniz|Güneyde Akdeniz, batıda Ege Denizi vardır.
Türkiye'nin güneyindeki deniz hangisidir?|Akdeniz|Karadeniz|Marmara Denizi|Hazar Denizi|Antalya ve Mersin Akdeniz kıyısındadır.
Tamamı Türkiye'nin içinde olan deniz hangisidir?|Marmara Denizi|Ege Denizi|Karadeniz|Akdeniz|Marmara, iki boğazla öbür denizlere bağlanır.
İstanbul Boğazı hangi iki kıtayı ayırır?|Asya ile Avrupa|Asya ile Afrika|Avrupa ile Afrika|Avrupa ile Amerika|İstanbul iki kıtada topraklara sahiptir.
Peribacaları nerededir?|Kapadokya|Pamukkale|Uludağ|Galata|Kapadokya'nın en tanınan yerleri Nevşehir'dedir.
Beyaz basamak basamak havuzlarıyla ünlü yer neresidir?|Pamukkale|Kapadokya|Nemrut Dağı|Sümela|Pamukkale Denizli'dedir.
Nemrut Dağı'ndaki dev taş başlar hangi ildedir?|Adıyaman|İzmir|Rize|Edirne|Bu heykelleri Kommagene Kralı yaptırmıştır.
Efes antik kenti hangi ildedir?|İzmir|Antalya|Muğla|Konya|Efes, İzmir'in Selçuk ilçesindedir.
Mevlana Müzesi hangi şehirdedir?|Konya|Ankara|Bursa|Sivas|Yeşil Kubbe Konya'nın simgesidir.
Çayıyla en ünlü ilimiz hangisidir?|Rize|Adana|Aydın|Konya|Doğu Karadeniz'in bol yağmuru çayı sever.
Kayısısıyla ünlü ilimiz hangisidir?|Malatya|Rize|Trabzon|Edirne|Malatya kayısısı kurutularak dünyaya satılır.
Anıtkabir hangi şehirdedir?|Ankara|İstanbul|Samsun|İzmir|Anıtkabir, Atatürk'ün anıt mezarıdır.
Bayrağımızda hangi şekiller vardır?|Ay ve yıldız|Güneş ve yıldız|İki yıldız|Yalnız ay|Beyaz ay yıldız kırmızı zemin üzerindedir.
23 Nisan hangi bayramdır?|Ulusal Egemenlik ve Çocuk Bayramı|Zafer Bayramı|Cumhuriyet Bayramı|Gençlik ve Spor Bayramı|Meclis 23 Nisan 1920'de açıldı.
30 Ağustos hangi bayramdır?|Zafer Bayramı|Cumhuriyet Bayramı|Çocuk Bayramı|Gençlik ve Spor Bayramı|Büyük Taarruz'un 1922'deki zaferini kutlarız.
Kurtuluş Savaşı'nı başlatmak için Atatürk 19 Mayıs 1919'da nereye çıktı?|Samsun|Trabzon|İzmir|Mersin|19 Mayıs Gençlik ve Spor Bayramı'dır.
Selimiye Camii'ni yapan ünlü mimar kimdir?|Mimar Sinan|Mimar Kemaleddin|Nakkaş Osman|Piri Reis|Mimar Sinan bu camiye ustalık eserim demiştir.
Selimiye Camii hangi şehirdedir?|Edirne|İstanbul|Konya|Bursa|Selimiye, Edirne'nin simgesidir.
İstanbul'u 1453'te fetheden padişah kimdir?|Fatih Sultan Mehmet|Kanuni Sultan Süleyman|Yavuz Sultan Selim|Osman Bey|O gün henüz 21 yaşındaydı.
1513'te ünlü bir dünya haritası çizen Osmanlı denizcisi kimdir?|Piri Reis|Evliya Çelebi|Mimar Sinan|Kâtip Çelebi|Haritanın bir parçası bugün Topkapı Sarayı Müzesi'ndedir.
Seyahatname adlı gezi kitabını kim yazdı?|Evliya Çelebi|Piri Reis|Nasreddin Hoca|Ömer Seyfettin|Evliya Çelebi uzun yıllar gezmiş, gördüklerini yazmıştır.
Göle maya çalan fıkra kahramanı kimdir?|Nasreddin Hoca|Keloğlan|Karagöz|Hacivat|Hoca der ki: Ya tutarsa!
Hacivat'ın gölge oyunundaki arkadaşı kimdir?|Karagöz|Keloğlan|Kavuklu|Pişekâr|Karagöz ile Hacivat deriden kesilmiş figürlerle oynatılır.
Trabzon hangi bölgededir?|Karadeniz|Ege|Akdeniz|İç Anadolu|Sümela Manastırı Trabzon'dadır.
Ankara hangi bölgededir?|İç Anadolu|Marmara|Ege|Karadeniz|Konya, Sivas ve Kayseri de bu bölgededir.
Türkiye'nin tamamı kendi topraklarında akan en uzun nehri hangisidir?|Kızılırmak|Fırat|Dicle|Meriç|Kızılırmak Sivas'ta doğar, Karadeniz'e dökülür.
Çanakkale Boğazı hangi iki denizi birleştirir?|Ege ile Marmara|Karadeniz ile Marmara|Akdeniz ile Karadeniz|Ege ile Karadeniz|Karadeniz ile Marmara'yı İstanbul Boğazı birleştirir.
Göbeklitepe hangi ildedir?|Şanlıurfa|Çorum|Bursa|Antalya|Göbeklitepe'nin taşları yaklaşık 12 bin yıl önce dikildi.
Türk parasının birimi nedir?|Lira|Avro|Dolar|Yen|Bir lira yüz kuruştur.
Dünyanın ilk kadın savaş pilotu kabul edilen Türk kimdir?|Sabiha Gökçen|Halide Edip Adıvar|Afet İnan|Safiye Ali|Sabiha Gökçen, Atatürk'ün manevi kızıydı.
Kız Kulesi hangi şehirdedir?|İstanbul|İzmir|Antalya|Çanakkale|Kız Kulesi, İstanbul Boğazı'nda küçük bir adacığın üstündedir.
Türkiye'nin başkentinin plaka numarası kaçtır?|06|34|35|01|34 İstanbul, 35 İzmir, 01 Adana'dır.`], ["dunya", "Dünya", `Dünyanın en büyük okyanusu hangisidir?|Büyük Okyanus|Atlas Okyanusu|Hint Okyanusu|Arktik Okyanusu|Büyük Okyanus'a Pasifik de denir.
Dünyanın en yüksek dağı hangisidir?|Everest|Ağrı Dağı|Kilimanjaro|Alpler|Everest'in yüksekliği yaklaşık 8849 metredir.
Dünyanın en büyük kıtası hangisidir?|Asya|Avrupa|Afrika|Antarktika|Asya, bütün karaların yaklaşık üçte biridir.
Dünyanın en büyük sıcak çölü hangisidir?|Sahra|Gobi|Kalahari|Atacama|Sahra, Afrika'nın kuzeyindedir.
Güney Kutbu hangi kıtadadır?|Antarktika|Avustralya|Güney Amerika|Afrika|Antarktika'nın neredeyse tamamı buzla kaplıdır.
Fransa'nın başkenti neresidir?|Paris|Londra|Roma|Madrid|Eyfel Kulesi Paris'tedir.
İtalya'nın başkenti neresidir?|Roma|Paris|Atina|Berlin|Kolezyum Roma'dadır.
Japonya'nın başkenti neresidir?|Tokyo|Pekin|Seul|Bangkok|Japonya binlerce adadan oluşur.
Almanya'nın başkenti neresidir?|Berlin|Viyana|Bern|Paris|Viyana Avusturya'nın, Bern İsviçre'nin başkentidir.
İspanya'nın başkenti neresidir?|Madrid|Barselona|Lizbon|Roma|Lizbon Portekiz'in başkentidir.
Mısır'ın başkenti neresidir?|Kahire|Atina|Bağdat|Bakü|Giza piramitleri Kahire'nin yanındadır.
Azerbaycan'ın başkenti neresidir?|Bakü|Tiflis|Tahran|Taşkent|Bakü, Hazar Denizi kıyısındadır.
Yunanistan'ın başkenti neresidir?|Atina|Selanik|Sofya|Roma|Sofya Bulgaristan'ın başkentidir.
Rusya'nın başkenti neresidir?|Moskova|Varşova|Kiev|Bakü|Rusya, yüzölçümü en büyük ülkedir.
Yüzölçümü en büyük ülke hangisidir?|Rusya|Kanada|Çin|Brezilya|Rusya hem Avrupa'da hem Asya'da yer alır.
Amerika Birleşik Devletleri'nin başkenti neresidir?|Vaşington|New York|Los Angeles|Şikago|New York çok kalabalıktır ama başkent değildir.
Kanada'nın başkenti neresidir?|Ottawa|Toronto|Vancouver|Montreal|Kanada'nın bayrağında akçaağaç yaprağı vardır.
Avustralya'nın başkenti neresidir?|Canberra|Sidney|Melbourne|Perth|Başkent, Sidney ile Melbourne arasında kurulmuştur.
Piramitleri ve Sfenks'iyle ünlü ülke hangisidir?|Mısır|Hindistan|Japonya|Fransa|Piramitler firavunlar için yapılmış anıt mezarlardır.
Çok uzun savunma duvarıyla ünlü ülke hangisidir?|Çin|Brezilya|Kanada|Norveç|Çin Seddi, farklı dönemlerde yapılmış duvarlardan oluşur.
Özgürlük Heykeli hangi şehirdedir?|New York|Londra|Paris|Tokyo|Heykel, Fransa'nın Amerika'ya armağanıdır.
Eğik kulesiyle ünlü İtalyan şehri hangisidir?|Pisa|Venedik|Milano|Roma|Kulenin altındaki toprak yumuşak olduğu için eğilmiştir.
Sokaklarının yerinde kanallar olan İtalyan şehri hangisidir?|Venedik|Pisa|Roma|Napoli|Venedik'te gondol denen kayıklarla gezilir.
Tac Mahal hangi ülkededir?|Hindistan|Çin|Mısır|İran|Beyaz mermerden yapılmış bir anıt mezardır.
Kangurular doğada en çok hangi ülkede yaşar?|Avustralya|Hindistan|Almanya|Brezilya|Koala da Avustralya'nın hayvanıdır.
Amazon ormanlarının en büyük bölümü hangi ülkededir?|Brezilya|Mısır|Norveç|Japonya|Amazon, dünyanın en büyük yağmur ormanıdır.
Dünya haritasında üst taraf genellikle hangi yönü gösterir?|Kuzey|Güney|Doğu|Batı|Haritalarda yön okuyla da gösterilir.
Dünya'yı kuzey ve güney diye ikiye ayıran çizginin adı nedir?|Ekvator|Meridyen|Kutup|Yörünge|Ekvator, iki kutba eşit uzaklıktaki hayalî çizgidir.
Dünya'nın küçültülmüş yuvarlak modeline ne denir?|Küre|Harita|Pusula|Atlas|Atlas ise haritalardan oluşan kitaptır.
Dört yanı suyla çevrili kara parçasına ne denir?|Ada|Yarımada|Ova|Vadi|Üç yanı suyla çevriliyse yarımada denir.
Üç yanı suyla çevrili kara parçasına ne denir?|Yarımada|Ada|Ova|Göl|Anadolu da bir yarımadadır.
Yönümüzü bulmak için hangi araç kullanılır?|Pusula|Termometre|Terazi|Mikroskop|Pusulanın iğnesi kuzeyi gösterir.
Kimono hangi ülkenin geleneksel giysisidir?|Japonya|İtalya|Mısır|Meksika|Kimono uzun kollu, kuşaklı bir giysidir.
Lale ve yel değirmenleriyle ünlü ülke hangisidir?|Hollanda|Mısır|Hindistan|Brezilya|Lale, Hollanda'ya Osmanlı topraklarından gitmiştir.
Türkiye'nin batı komşularından biri hangisidir?|Bulgaristan|İran|Irak|Gürcistan|Batıda Yunanistan ve Bulgaristan vardır.
Türkiye'nin doğu komşularından biri hangisidir?|İran|Bulgaristan|Yunanistan|İtalya|İran ile sınırımız yüzyıllardır neredeyse hiç değişmemiştir.
Kutup bölgesinde kardan yapılan kubbe biçimli barınağa ne denir?|İglo|Çadır|Kulübe|Şato|Kar, içerideki sıcağı tutar.
İngiltere'nin başkenti neresidir?|Londra|Dublin|Paris|Oslo|Dublin İrlanda'nın, Oslo Norveç'in başkentidir.
Zürafa ve aslanlar doğada en çok hangi kıtada yaşar?|Afrika|Avrupa|Antarktika|Kuzey Amerika|Afrika'nın geniş otlaklarına savan denir.
Nil Nehri hangi kıtadadır?|Afrika|Asya|Avrupa|Güney Amerika|Nil, Akdeniz'e dökülür.
Pandalar doğada hangi ülkede yaşar?|Çin|Avustralya|Mısır|Meksika|Dev panda en çok bambu yer.
Hangisi bir kıta değildir?|Akdeniz|Asya|Avrupa|Afrika|Akdeniz bir denizdir.`], ["spor", "Spor", `Futbolda bir takım sahaya kaç oyuncuyla çıkar?|11|9|10|12|Onu saha oyuncusu, biri kalecidir.
Basketbolda bir takımın sahada kaç oyuncusu olur?|5|6|7|11|Voleybolda ise altı oyuncu olur.
Voleybolda bir takımın sahada kaç oyuncusu olur?|6|5|7|11|Oyuncular servis sırası değiştikçe yer değiştirir.
Hentbolda kaleciyle birlikte sahada kaç oyuncu olur?|7|5|6|11|Hentbol elle oynanır.
Futbolda topu ceza alanında elle tutabilen oyuncu kimdir?|Kaleci|Kaptan|Forvet|Savunmacı|Kaleci bunu yalnız kendi ceza alanında yapabilir.
Futbolda kırmızı kart gören oyuncu ne yapar?|Oyundan çıkar|Gol atar|Kaleye geçer|Kaptan olur|Sarı kart ise uyarıdır.
Futbol maçında uzatmasız süre kaç dakikadır?|90|60|45|120|Maç 45 dakikalık iki yarıdan oluşur.
Futbolda penaltı atışı kaleye kaç metreden yapılır?|11|5|20|30|Penaltı noktası bu uzaklığı gösterir.
Bir futbolcunun aynı maçta üç gol atmasına ne denir?|Hat-trick|Ofsayt|Taç|Korner|Bu söz İngilizceden gelir.
Olimpiyat bayrağında kaç halka vardır?|5|4|6|7|Halkalar beş kıtanın buluşmasını anlatır.
Yaz Olimpiyatları kaç yılda bir yapılır?|4|1|2|10|Kış Olimpiyatları da dört yılda bir yapılır.
İlk olimpiyatlar hangi ülkede yapıldı?|Yunanistan|Fransa|Çin|İngiltere|Eski Olimpiyatlar Olimpia'da düzenlenirdi.
Yarışta birinci olana hangi renk madalya verilir?|Altın|Gümüş|Bronz|Mavi|İkinciye gümüş, üçüncüye bronz verilir.
İkinci olan sporcuya hangi madalya verilir?|Gümüş|Altın|Bronz|Bakır|Kürsüde sıra altın, gümüş, bronzdur.
Hangi spor fileyle ikiye ayrılmış alanda oynanır?|Voleybol|Futbol|Güreş|Okçuluk|Tenis ve badmintonda da file vardır.
Hangi sporda raket kullanılır?|Tenis|Futbol|Yüzme|Güreş|Masa tenisi ve badminton da raketle oynanır.
Hangi spor suda yapılır?|Yüzme|Güreş|Halter|Okçuluk|Yelken, kürek ve su topu da su sporlarıdır.
Hangi spor karda yapılır?|Kayak|Yüzme|Tenis|Eskrim|Palandöken ve Uludağ kayak merkezleriyle bilinir.
Hangi sporda hedef tahtasına ok atılır?|Okçuluk|Eskrim|Halter|Binicilik|Okçulukta yay gerilip ok bırakılır.
At üstünde yapılan spor hangisidir?|Binicilik|Atletizm|Jimnastik|Kürek|Cirit de at üstünde oynanan geleneksel sporumuzdur.
Kırkpınar'da hangi spor yapılır?|Yağlı güreş|Futbol|Okçuluk|Yüzme|Kırkpınar güreşleri her yıl Edirne'de yapılır.
Yağlı güreşte güreşçilere ne denir?|Pehlivan|Kaleci|Pilot|Binici|Kırkpınar'ı kazanana başpehlivan denir.
Halter sporunda ne yapılır?|Ağırlık kaldırılır|Top sürülür|Ok atılır|Yüzülür|Naim Süleymanoğlu dünyaca ünlü bir haltercimizdi.
Cep Herkülü diye anılan Türk halterci kimdir?|Naim Süleymanoğlu|Yaşar Doğu|Hakan Şükür|Hidayet Türkoğlu|Naim Süleymanoğlu üç olimpiyat altını kazandı.
Satrançta oyunu kazanmak için rakibin hangi taşı sıkıştırılır?|Şah|Vezir|Kale|At|Şah kaçamıyorsa mat olur.
Satrançta L biçiminde giden taş hangisidir?|At|Fil|Kale|Piyon|At, taşların üstünden atlayabilir.
Satranç tahtasında kaç kare vardır?|64|32|100|81|Sekiz sıra ve sekiz sütun vardır: 8 × 8 = 64.
Basketbolda potaya çok uzaktan atılan isabet en çok kaç puandır?|3|1|2|5|Çizginin içinden atılan 2, serbest atış 1 puandır.
Koşu, atlama ve atma dallarının olduğu spor hangisidir?|Atletizm|Tenis|Hentbol|Buz hokeyi|Uzun atlama ve cirit atma da atletizmdir.
Yaklaşık 42 kilometrelik koşuya ne denir?|Maraton|Sprint|Bayrak yarışı|Engelli koşu|Adını eski bir Yunan öyküsündeki Maraton Ovası'ndan alır.
Maçta kuralların uygulanmasını kim sağlar?|Hakem|Antrenör|Taraftar|Spiker|Hakemler tarafsız olmalıdır.
Sporcuları çalıştırıp yetiştiren kişiye ne denir?|Antrenör|Hakem|Seyirci|Sunucu|Antrenöre çalıştırıcı da denir.
Spora başlamadan önce kasları hazırlamak için ne yapılır?|Isınma hareketleri|Uyku|Yemek|Resim|Isınmak bedeni harekete alıştırır.
Rakibi kazanınca iyi bir sporcu ne yapar?|Onu kutlar|Ona küser|Sahayı terk eder|Topu saklar|Saygılı davranmaya centilmenlik denir.
Futbolda top yan çizgiden çıkınca oyun nasıl başlar?|Taç atışıyla|Penaltıyla|Kornerle|Hakem atışıyla|Taç atışı iki elle, başın üstünden yapılır.
Futbolda köşeden yapılan atışa ne denir?|Korner|Taç|Penaltı|Santra|Top savunan oyuncudan kale çizgisi dışına çıkınca korner olur.
Buz hokeyinde topun yerine ne kullanılır?|Pak|Balon|Küp|Halka|Pak, düz ve yuvarlak bir lastiktir.
Bowlingde bir dizide kaç lobut devrilmeye çalışılır?|10|5|7|15|Hepsini tek atışta devirmeye strike denir.
Eskrimde ne kullanılır?|İnce kılıç|Raket|Top|Sopa|Sporcular maske ve koruyucu giysi giyer.
Judo hangi ülkede doğdu?|Japonya|Brezilya|İtalya|Mısır|Karate de Japonya'dan yayılmıştır.
Hangi sporda minder üstünde rakibin sırtı yere getirilmeye çalışılır?|Güreş|Voleybol|Tenis|Kürek|Güreş, ülkemizin en çok olimpiyat madalyası aldığı dallardandır.
Bisiklet sürerken başımıza ne takmalıyız?|Kask|Şapka|Taç|Bone|Kask, düşersek başımızı korur.`], ["bilim", "Bilim", `Su kaç derecede donar?|0|10|50|100|Deniz kıyısında su 0 derecede donar, 100 derecede kaynar.
Su deniz kıyısında kaç derecede kaynar?|100|50|0|200|Yüksek dağlarda su biraz daha düşük sıcaklıkta kaynar.
Buz eriyince neye dönüşür?|Suya|Buhara|Taşa|Kara|Katı hâlden sıvı hâle geçmeye erime denir.
Su ısınıp havaya karışınca ne olur?|Buharlaşır|Donar|Erir|Taşlaşır|Çamaşırlar da bu yüzden kurur.
Bitkiler besinini yaparken hangi ışığa ihtiyaç duyar?|Güneş ışığına|Ay ışığına|Mum ışığına|Yıldız ışığına|Bitkiler bu işi yeşil yapraklarında yapar.
Bitkinin topraktan su alan bölümü hangisidir?|Kök|Çiçek|Yaprak|Meyve|Kök, bitkiyi toprağa da bağlar.
Tohum genellikle bitkinin hangi bölümünün içinde bulunur?|Meyvenin|Yaprağın|Kökün|Gövdenin|Elmayı kesince içinde çekirdeklerini görürüz.
Mıknatıs hangisini çeker?|Demir çivi|Tahta kaşık|Cam bardak|Kâğıt|Mıknatıs demir, nikel ve kobaltı çeker.
Mıknatısın iki ucuna ne ad verilir?|Kutup|Kök|Kenar|Taban|Aynı kutuplar iter, farklı kutuplar çeker.
Attığımız top neden yere düşer?|Yer çekimi olduğu için|Yorulduğu için|Rüzgâr estiği için|Hava ağır olduğu için|Dünya her şeyi merkezine doğru çeker.
Sesi duymamızı sağlayan organ hangisidir?|Kulak|Göz|Burun|Dil|Beş duyu organımız göz, kulak, burun, dil ve deridir.
Tat almamızı sağlayan organ hangisidir?|Dil|Burun|Kulak|Deri|Koku da yemeğin tadını anlamamıza yardım eder.
Kanı bütün vücuda pompalayan organ hangisidir?|Kalp|Mide|Akciğer|Beyin|Kalp gece gündüz çalışan güçlü bir kastır.
Soluk alıp vermemizi sağlayan organ hangisidir?|Akciğer|Mide|Kalp|Böbrek|Göğsümüzde iki akciğerimiz vardır.
Düşünmemizi ve hareketlerimizi yöneten organ hangisidir?|Beyin|Kalp|Mide|Deri|Beynimizi kafatasımız korur.
Vücudumuza biçim veren ve onu ayakta tutan yapı hangisidir?|İskelet|Saç|Tırnak|Ter|Yetişkin bir insanda 206 kemik vardır.
Havanın sıcaklığını ne ile ölçeriz?|Termometre|Terazi|Cetvel|Pusula|Terazi ağırlığı, cetvel uzunluğu ölçer.
Çok küçük canlıları görmek için ne kullanırız?|Mikroskop|Teleskop|Dürbün|Periskop|Teleskop ve dürbün uzaktakileri gösterir.
Gökkuşağı ne zaman oluşur?|Güneş yağmur damlalarına vurunca|Kar yağınca|Rüzgâr esince|Gece olunca|Damlalar ışığı renklerine ayırır.
Hangisi gökkuşağında bulunan bir renktir?|Turuncu|Siyah|Kahverengi|Gri|Kırmızı, turuncu, sarı, yeşil, mavi, lacivert ve mor.
Mavi ile sarı boya karışınca hangi renk olur?|Yeşil|Mor|Turuncu|Kahverengi|Bunu sulu boyayla deneyebilirsin.
Kırmızı ile sarı boya karışınca hangi renk olur?|Turuncu|Yeşil|Mor|Mavi|Kırmızı, sarı ve mavi ana boya renkleridir.
Hangisi temiz ve yenilenen bir enerji kaynağıdır?|Rüzgâr|Kömür|Petrol|Benzin|Güneş ve akarsular da tükenmeyen kaynaklardır.
Şimşeği neden gök gürültüsünden önce görürüz?|Işık sesten hızlı olduğu için|Ses ışıktan hızlı olduğu için|Gözümüz kulaktan önde olduğu için|Bulut sesi sakladığı için|Işık, sesten yüz binlerce kat hızlıdır.
Ampulüyle tanınan, yüzlerce buluşu olan mucit kimdir?|Thomas Edison|Mozart|Kristof Kolomb|Pablo Picasso|Ampulü birçok kişi geliştirdi; Edison kullanışlı hâle getirdi.
Telefonun mucidi olarak tanınan kişi kimdir?|Alexander Graham Bell|Albert Einstein|Leonardo da Vinci|Isaac Newton|Bell, telefonun patentini 1876'da aldı.
Yer çekimi yasasını bulan bilim insanı kimdir?|Isaac Newton|Alexander Graham Bell|Beethoven|Marco Polo|Newton, elmanın düşüşünü düşünerek işe başladığını anlatmıştır.
1903'te motorlu uçakla ilk uçuşu yapan kardeşler kimlerdir?|Wright kardeşler|Grimm kardeşler|Montgolfier kardeşler|Lumière kardeşler|Grimm kardeşler masal derlemiştir.
2015'te Nobel Kimya Ödülü'nü alan Türk bilim insanı kimdir?|Aziz Sancar|Orhan Pamuk|Cahit Arf|Oktay Sinanoğlu|Aziz Sancar, hücrelerin DNA'sını nasıl onardığını araştırdı.
Fosiller bize ne anlatır?|Çok eski canlıları|Yarınki havayı|Yıldızların adını|Paranın değerini|Fosil, eski canlıların taşlaşmış kalıntısı ya da izidir.
Dinozorları nereden biliyoruz?|Fosillerinden|Fotoğraflarından|Ses kayıtlarından|Mektuplarından|Kemikleri, yumurtaları ve ayak izleri bulunmuştur.
Yanardağdan püskürüp akan erimiş kayaya ne denir?|Lav|Buz|Kum|Kil|Yer altındayken ona magma denir.
Yağmur nereden yağar?|Bulutlardan|Yıldızlardan|Ay'dan|Dağlardan|Buhar yükselir, bulut olur ve yağmur olarak döner.
Hangisi suyun katı hâlidir?|Buz|Buhar|Çay|Yağmur|Kar ve dolu da donmuş sudur.
Hangisi suda yüzer?|Tahta parçası|Demir çivi|Taş|Madenî para|Aynı büyüklükte su, tahtadan daha ağırdır; bu yüzden tahta batmaz.
Kâğıt neden yapılır?|Ağaçtan|Kumdan|Taştan|Camdan|Kâğıdı geri dönüştürürsek daha az ağaç kesilir.
Cam neden yapılır?|Kumdan|Ağaçtan|Pamuktan|Sütten|Kum çok yüksek sıcaklıkta eritilerek cam olur.
Geri dönüşüm ne demektir?|Atıklardan yeni ürün yapmak|Çöpü denize atmak|Eve geri gelmek|Her şeyi saklamak|Kâğıt, cam, plastik ve metal ayrı toplanır.
Işığın geçmesine izin veren madde nasıldır?|Saydam|Opak|Ağır|Tatlı|Cam saydam, tahta opaktır; opak madde ışığı geçirmez.
Bir gün kaç saattir?|24|12|10|60|Bir saat de 60 dakikadır.
Ağacın yaşını kesilmiş gövdesinde nereden anlarız?|Halkalarından|Renginden|Kokusundan|Yaprağından|Birçok ağaçta her yıl bir halka oluşur.
Ses boşlukta yayılır mı?|Hayır, yayılmaz|Evet, çok hızlı|Yalnız geceleri|Yalnız kışın|Sesin yayılması için hava, su gibi bir madde gerekir.`], ["sanat", "Müzik ve Sanat", `Yedi temel notanın ilki hangisidir?|Do|Re|Sol|Si|Do, re, mi, fa, sol, la, si.
Mi notasından sonra hangi nota gelir?|Fa|Re|La|Do|Do, re, mi, fa, sol, la, si.
Kaç temel nota vardır?|7|5|10|12|Do, re, mi, fa, sol, la ve si.
Hangisi telli bir çalgıdır?|Bağlama|Davul|Zurna|Flüt|Gitar, keman ve ut da telli çalgılardır.
Hangisi vurmalı bir çalgıdır?|Davul|Keman|Flüt|Bağlama|Vurmalı çalgılara vurarak ses çıkarılır.
Hangisi üflemeli bir çalgıdır?|Flüt|Gitar|Davul|Keman|Ney, zurna ve klarnet de üflemelidir.
Keman nasıl çalınır?|Yay ile|Üfleyerek|Tokmakla|Pedalla|Yay tellere sürtülünce ses çıkar.
Siyah ve beyaz tuşları olan çalgı hangisidir?|Piyano|Keman|Davul|Zurna|Çoğu piyanoda 88 tuş vardır.
Mevlevi müziğiyle anılan, kamıştan yapılan üflemeli çalgı hangisidir?|Ney|Trompet|Davul|Piyano|Ney çalan kişiye neyzen denir.
Halk müziğimizde âşıkların çaldığı telli çalgı hangisidir?|Bağlama|Piyano|Trompet|Arp|Bağlamaya saz da denir.
Karadeniz Bölgesi'nde horonla birlikte çalınan yaylı çalgı hangisidir?|Kemençe|Piyano|Gitar|Arp|Horon, Karadeniz'in hızlı halk oyunudur.
Zeybek en çok hangi bölgemizin halk oyunudur?|Ege|Karadeniz|Doğu Anadolu|Güneydoğu Anadolu|Zeybekte kollar yanlara açılır, ağır adımlar atılır.
Horon hangi bölgemizin halk oyunudur?|Karadeniz|Ege|Akdeniz|İç Anadolu|Oyuncular el ele tutuşup hızlı adımlarla oynar.
Orkestrayı elindeki çubukla yöneten kişiye ne denir?|Şef|Solist|Ressam|Yönetmen|Çubuğun adı batondur.
Müzik eserleri yazan kişiye ne denir?|Besteci|Ressam|Heykeltıraş|Mimar|Bestecilere kompozitör de denir.
Tek başına şarkı söyleyen kişiye ne denir?|Solist|Şef|Besteci|Koro|Birlikte söyleyen topluluğa koro denir.
Birlikte şarkı söyleyen topluluğa ne denir?|Koro|Solist|Kulis|Sergi|Koroda farklı sesler bir araya gelir.
İşitme yetisini kaybettiği hâlde beste yapmayı sürdüren ünlü besteci kimdir?|Beethoven|Mozart|Picasso|Newton|Beethoven Dokuzuncu Senfoni'yi neredeyse hiç duymadan yazdı.
Küçük yaşta beste yapmasıyla ünlü Avusturyalı besteci kimdir?|Mozart|Beethoven|Edison|Van Gogh|Mozart beş yaşında küçük besteler yapıyordu.
Mona Lisa tablosunu kim yaptı?|Leonardo da Vinci|Pablo Picasso|Vincent van Gogh|Osman Hamdi Bey|Tablo Paris'teki Louvre Müzesi'ndedir.
Yıldızlı Gece ve Ayçiçekleri tablolarını kim yaptı?|Vincent van Gogh|Leonardo da Vinci|Mozart|Mimar Sinan|Van Gogh Hollandalı bir ressamdır.
Kaplumbağa Terbiyecisi tablosunun ressamı kimdir?|Osman Hamdi Bey|Pablo Picasso|Şeker Ahmet Paşa|Mimar Sinan|Osman Hamdi Bey müzeciliğimizin de öncüsüdür.
Resim yapan sanatçıya ne denir?|Ressam|Şair|Besteci|Aktör|Şair şiir yazar, besteci müzik yazar.
Heykel yapan sanatçıya ne denir?|Heykeltıraş|Ressam|Yazar|Şarkıcı|Heykel taş, tahta, kil ya da metalden yapılabilir.
Şiir yazan kişiye ne denir?|Şair|Ressam|Dansçı|Şef|Şiirin her satırına dize denir.
Suyun üstünde boyalarla desen yapıp kâğıda geçirme sanatının adı nedir?|Ebru|Çini|Hat|Oya|Ebruda her desen yalnız bir kez olur.
Boyanıp fırınlanan süslü seramik sanatının adı nedir?|Çini|Ebru|Halı|Hat|Kütahya ve İznik çinileriyle ünlüdür.
Güzel yazı yazma sanatının adı nedir?|Hat|Ebru|Çini|Minyatür|Hat sanatçısına hattat denir.
Küçük renkli taşları yan yana dizerek yapılan resme ne denir?|Mozaik|Ebru|Heykel|Fotoğraf|Gaziantep ve Hatay'da ünlü mozaik müzeleri vardır.
Kâğıt katlama sanatının adı nedir?|Origami|Ebru|Mozaik|Karikatür|Origami adı Japoncadan gelir.
Güldüren ve düşündüren çizimlere ne denir?|Karikatür|Harita|Mozaik|Portre|Çizerine karikatürist denir.
Bir kişinin yüzünü gösteren resme ne denir?|Portre|Manzara|Harita|Afiş|Kendi resmini yapana otoportre yaptı denir.
Dağ, deniz, orman gibi yerleri gösteren resme ne denir?|Manzara|Portre|Karikatür|İmza|Manzara resminde doğa anlatılır.
Deriden kesilmiş figürlerin perdeye yansıtıldığı geleneksel oyunumuz hangisidir?|Karagöz|Bale|Opera|Sirk|Perdenin arkasından ışık verilir.
Tiyatroda rol yapan kişiye ne denir?|Oyuncu|Seyirci|Hakem|Besteci|Oyuncular sahneye çıkmadan önce prova yapar.
Tiyatroda oyunun sergilendiği yere ne denir?|Sahne|Gişe|Fuaye|Mutfak|Bilet gişeden alınır.
Parmak ucunda da dans edilen sahne sanatı hangisidir?|Bale|Horon|Güreş|Halay|Kuğu Gölü çok ünlü bir baledir.
Sözleri şarkıyla söylenen sahne eserine ne denir?|Opera|Bale|Roman|Sergi|Operada orkestra da çalar.
Tabloların insanlara gösterildiği etkinliğe ne denir?|Sergi|Maç|Konser|Kermes|Konserde ise müzik dinlenir.
Keloğlan nerede karşımıza çıkar?|Masallarımızda|Haritalarda|Notalarda|Sözlükte yalnız|Keloğlan saf görünür ama çok zekidir.
Tilki ile Karga gibi hayvanların konuştuğu öğretici öykülere ne denir?|Fabl|Şiir|Haber|Mektup|Ezop ve La Fontaine fabllarıyla ünlüdür.
Benim Adım Kırmızı romanıyla da tanınan Nobel ödüllü yazarımız kimdir?|Orhan Pamuk|Aziz Sancar|Yaşar Kemal|Ömer Seyfettin|Orhan Pamuk 2006'da Nobel Edebiyat Ödülü'nü aldı.`], ["bilmece", "Bilmece", `Gündüz kaybolur, gece görünür; saymakla bitmez. Bu nedir?|Yıldızlar|Bulutlar|Ağaçlar|Kuşlar|Yıldızlar gündüz de vardır ama Güneş ışığından görünmez.
İki yakayı el ele tutuşturur, altından su geçer ıslanmaz. Bu nedir?|Köprü|Kayık|Ada|Tünel|İstanbul'daki köprüler Asya ile Avrupa'yı birleştirir.
Kanadı yok uçar, gözü yok ağlar. Bu nedir?|Bulut|Kuş|Uçak|Balık|Bulutun ağlaması yağmurdur.
Sarı saçlı, güneşe bakar; çekirdeği cebime akar. Bu nedir?|Ayçiçeği|Papatya|Limon|Mısır|Ayçiçeğinin genç çiçeği Güneş'i izler.
Yüzü var gözü yok, kolu var eli yok; durmadan söyler vakti. Bu nedir?|Saat|Ayna|Radyo|Koltuk|Saatin kolları akrep ile yelkovandır.
Sırtında evi, yavaş yavaş gider; ardında gümüş bir iz bırakır. Bu nedir?|Salyangoz|Kirpi|Karınca|Deve|Salyangoz kaygan bir iz bırakır.
Uzun kulak, pamuk kuyruk; havucu görünce hop diye atlar. Bu nedir?|Tavşan|Fil|Kedi|Ayı|Tavşanlar arka bacaklarıyla zıplar.
İçi kırmızı, dışı yeşil; yazın sofranın serin gülü. Bu nedir?|Karpuz|Kiraz|Elma|Salatalık|Karpuzun büyük bölümü sudur.
Beyazdır pamuk değil, soğuktur dondurma değil; kışın yere serilir. Bu nedir?|Kar|Kum|Şeker|Süt|Kar taneleri çoğunlukla altı kolludur.
Kalemden çıkar iz olur, ben gelince toz olur. Ben kimim?|Silgi|Cetvel|Kitap|Defter|Silgi kurşun kalemin izini temizler.
Yaprakları var ağaç değil, konuşmadan bilgi verir. Bu nedir?|Kitap|Çiçek|Radyo|Marul|Kitabın sayfalarına yaprak da denir.
Şehirleri var evi yok, denizleri var suyu yok. Bu nedir?|Harita|Masal|Rüya|Pencere|Haritada her yer küçültülerek çizilir.
Sen bakarsan sana bakar, sen gülersen o da güler. Bu nedir?|Ayna|Fotoğraf|Resim|Pencere|Ayna ışığı geri yansıtır.
Yağmurda açılır, güneşte kapanır; elde taşınan küçük çatı. Bu nedir?|Şemsiye|Çiçek|Çadır|Şapka|Şemsiye rüzgârda ters dönebilir.
Yedi renkli bir köprü, üstünden kimse geçemez. Bu nedir?|Gökkuşağı|Nehir|Merdiven|Boğaz Köprüsü|Yağmurdan sonra Güneş'e arkanı dönersen görebilirsin.
Bacası var tütmez, evi suda gezer; düdüğü çalınca el sallanır. Bu nedir?|Vapur|Tren|Uçak|Fabrika|Vapurlar yolcuyu karşı kıyıya taşır.
Altı ay uyur, bal görünce duramaz. Bu nedir?|Ayı|Kedi|Serçe|İnek|Bazı ayılar kışın uzun süre uyur.
Çalışkandır küçücük, kendinden ağır yük taşır; yuvası yer altında. Bu nedir?|Karınca|Kelebek|Sinek|Fare|Karınca kendinden kat kat ağır yük taşıyabilir.
Ağzı açık alamet, içi kızarır kiremit; hamur girer ekmek çıkar. Bu nedir?|Fırın|Dolap|Çanta|Kuyu|Ekmek fırında pişer.
Sekiz bacağı var, dokuma tezgâhı yok; evini ağdan kurar. Bu nedir?|Örümcek|Ahtapot|Arı|Yengeç|Örümcek ağını kendi ürettiği iplikle örer.
Dişleri var ısırmaz, kapıyı açmadan durmaz. Bu nedir?|Anahtar|Tarak|Testere|Çatal|Anahtarın dişleri kilide uyar.
Tek ayakla dikilir, başında şapkası; yağmurdan sonra ormanda çıkar. Bu nedir?|Mantar|Çam|Leylek|Şemsiye|Yabani mantarlara dokunulmaz, zehirli olabilir.
İki teker, bir gidon; pedal çevir, yola kon. Bu nedir?|Bisiklet|Araba|Kaykay|Tren|Bisiklete binerken kask takılır.
Bir ayağı durur, bir ayağı döner; kâğıtta yuvarlak bırakır. Bu nedir?|Pergel|Makas|Cetvel|Kalem|Pergelle çember çizilir.
Ne ayağı var ne kanadı; mektubu saniyede götürür. Bu nedir?|İnternet|Güvercin|Postacı|Kamyon|İnternette bilgi çok hızlı yol alır.
Dalda sarı bir kandil, tadınca yüzünü ekşitir. Bu nedir?|Limon|Muz|Armut|Kayısı|Limon ekşi bir meyvedir.
Başında yeşil püskülü, toprağın altında turuncu külahı. Bu nedir?|Havuç|Domates|Biber|Elma|Havucun yediğimiz yeri köküdür.
Sarı ceketli, soyulunca beyaz; maymunun sevdiği. Bu nedir?|Muz|Limon|Mısır|Ayva|Muz kabuğu soyularak yenir.
Bin bir gözlü bir yastık, suyu içer, sıkınca verir. Bu nedir?|Sünger|Balon|Halı|Elek|Süngerin delikleri suyu tutar.
Bir yastığı var, bin iğnesi; iplik takılmaz, dokunan yanılır. Bu nedir?|Kaktüs|Gül|Minder|Papatya|Kaktüs gövdesinde su saklar.
Bütün gün kapıda bekler, ayakkabını yalar temizler. Bu nedir?|Paspas|Kedi|Zil|Anahtar|Paspas ayakkabının çamurunu alır.
Kapısını açınca ışığı yanar, içi yaz kış serindir. Bu nedir?|Buzdolabı|Fırın|Soba|Gardırop|Buzdolabı yiyeceklerin bozulmasını geciktirir.
İlmek ilmek dokunur, yere serilir; üstüne basarım, küsmez. Bu nedir?|Halı|Perde|Yastık|Kazak|Uşak ve Hereke halılarıyla ünlüdür.
On kardeşiz, hep beşer beşer gezeriz; yazıyı biz tutarız. Biz kimiz?|Parmaklar|Kulaklar|Dişler|Gözler|İki elimizde on parmak vardır.
Dört kardeş sırayla gelir: biri çiçek, biri güneş, biri yaprak, biri kar getirir. Bunlar nedir?|Mevsimler|Aylar|Günler|Yönler|İlkbahar, yaz, sonbahar ve kış.
Yedi kardeş art arda gelir; ikisi tatil sever. Bunlar nedir?|Haftanın günleri|Yılın ayları|Notalar|Mevsimler|Cumartesi ve pazar hafta sonudur.
On iki kardeş; en kısası şubat. Bunlar nedir?|Yılın ayları|Haftanın günleri|Saatler|Mevsimler|Şubat 28, dört yılda bir 29 gün çeker.
Yirmi dokuz kardeşiz; yan yana gelince söz oluruz. Biz kimiz?|Harfler|Sayılar|Notalar|Renkler|Türk alfabesinde 29 harf vardır.
Taşlara çarpa çarpa gider, denize kavuşunca susar. Bu nedir?|Irmak|Tren|Rüzgâr|Araba|Akarsular göle ya da denize dökülür.
Kırmızıda dur, yeşilde geç der; ağzı yok, herkes onu dinler. Bu nedir?|Trafik ışığı|Polis düdüğü|Gökkuşağı|Tabela|Sarı ışık hazırlan demektir.
Bir top yünden doğar, iki şişle büyür; kışın beni sarar. Bu nedir?|Kazak|Şemsiye|Çadır|Mayo|Kazak yünden örülür.
Herkes uyurken uyanır, hu hu diye öter; koca gözlü kuş. Bu nedir?|Baykuş|Horoz|Ördek|Papağan|Baykuş başını çok geriye çevirebilir.`]].map(k => ({ id: k[0], ad: k[1], s: k[2].split("\n").map(x => { const p = x.split("|"); return { s: p[0], d: p[1], y: p.slice(2, 5), n: p[5] }; }) }));
if (typeof module !== "undefined") module.exports = { KUSOR };
