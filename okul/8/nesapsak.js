"use strict";
/* Ne Yapsak?: canı sıkılana ekransız iş önerir. Hepsi güvenli: ateş, kesici alet, yükseğe tırmanma, su kenarı, tek başına dışarı çıkma yoktur.
   Yapılan iş var olan Ödül Kavanozu'na (K.isler, tek seferlik) büyük onayı bekler olarak düşer; ayrı bir yıldız düzeni yoktur. Kayıt: K.bilgi.nesapsak {son: [no], yap: {no: kez}}.
   Satır: ad | ne yapılır | yer: e ev, d dışarı | t tek, b birlikte, h ikisi de | dakika. No = sıra; yeni öneri sona eklenir, sıra değiştirilmez. */
KESIFLER.push({ id: "nesapsak", grup: "plan", ad: "Ne Yapsak?", alt: "Canın sıkılınca ekransız işler", renk: "#FFDCA8", resim: `<path d="M50 12a28 28 0 0 0-16 51c4 3 5 6 5 10h22c0-4 1-7 5-10a28 28 0 0 0-16-51z" fill="#FFF0A8" ${cizg}/><path d="M40 82h20M44 90h12" ${cizg}/><path d="M42 36c0-10 16-10 16 0 0 7-8 6-8 14" fill="none" ${cizg}/><circle cx="50" cy="59" r="3" fill="#1D2540"/>` });
const NYL = `Kâğıt uçak yarışı|Üç farklı uçak katla. Hangisi en uzağa gidiyor, adımla ölç.|e|h|15
Yastık kalesi|Minder ve battaniyeyle bir kale kur, içinde kitap oku.|e|h|30
Gölge tiyatrosu|Lambanın önünde ellerinle kuş, köpek, tavşan yap.|e|h|15
Kelime zinciri|Biri bir kelime söyler, öbürü son harfiyle başlayan bir kelime bulur.|e|b|10
Çorap kuklası|Eşi kaybolmuş bir çoraba yüz çiz, konuştur.|e|h|25
Hazine haritası|Evin planını çiz, sakladığın oyuncağın yerini çarpıyla göster.|e|b|30
Sessiz sinema|Bir hayvanı ya da mesleği sözsüz anlat, bilsinler.|e|b|20
Domino yolu|Domino taşlarını ya da tahta blokları diz, tek dokunuşla devir.|e|h|20
Eski fotoğraflar|Bir büyüğünle aile fotoğraflarına bak, o günü anlattır.|e|b|30
Mektup yaz|Uzaktaki bir akrabana kâğıda mektup yaz.|e|t|25
Kendi çizgi romanın|Bir kâğıdı altıya böl, her karede hikâyenin bir parçasını çiz.|e|t|40
Beş taş|Ceviz büyüklüğünde beş taşla eski oyunu bir büyüğünden öğren.|e|h|15
İsim şehir|Kâğıda sütunlar çiz: isim, şehir, hayvan, bitki, eşya.|e|b|30
Kule yarışı|Karton bardaklarla en yüksek kuleyi kur, sayarak ölç.|e|h|15
Bir dakikan var|Bir dakikada kaç kez zıplarsın, kaç çorap katlarsın? Yaz.|e|h|10
Gözün kapalı bil|Gözünü kapat, eline verilen eşyayı dokunarak bil.|e|b|15
Oyuncak hastanesi|Tozlu oyuncaklarını sil, düzelt, rafa diz.|e|t|30
Paylaşma kutusu|Artık oynamadığın oyuncakları ayır, vermek için büyüğünle konuş.|e|b|40
Kitaplığını sırala|Kitaplarını boya ya da renge göre diz.|e|t|20
Forma tasarla|Kendi takımın için forma ve arma çiz.|e|t|30
Masal değiştir|Bildiğin bir masalı al, sonunu değiştirip anlat.|e|h|15
Ev müzesi|Beş eşya seç, her birine kısa bir müze etiketi yaz.|e|h|40
Kâğıttan orman|Kâğıtları yırtarak ağaç, dağ, bulut yap; başka kâğıda yapıştır.|e|h|35
Tekerleme günü|Üç tekerleme öğren, takılmadan söyle.|e|h|10
Origami tekne|Bir kâğıttan tekne katla, leğende değil masada yarıştır: üfle!|e|h|15
Kendi masa oyunun|Kâğıda kareli bir yol çiz, kuralları sen koy, zarla oyna.|e|h|60
Ayna oyunu|Karşılıklı dur, biri ayna olsun, öbürünün yaptığını yapsın.|e|b|10
Donan heykel|Müzik çalarken dans et, durunca don.|e|b|15
Kâğıt top düşmesin|Kâğıdı buruşturup top yap. Yere düşürmeden kaç vuruş yapabilirsin?|e|h|10
Çorap basketi|Çoraptan top yap, sepete at. On atışta kaç?|e|h|10
Bardak telefonu|İki karton bardak ve iple telefon yap. Deliği büyüğün açsın.|e|b|20
Günlük tut|Bugünün en güzel anını üç cümleyle yaz.|e|t|10
Zaman kapsülü|Bugünün notunu ve bir resmini kutuya koy, bir yıl sonra aç.|e|b|30
Sofrayı kur|Bugün sofrayı sen hazırla, peçeteleri güzel katla.|e|b|15
Bitki bakımı|Evdeki çiçekleri sula, kuru yapraklarını topla.|e|h|10
Kâğıt mozaiği|Renkli kâğıtları küçük küçük yırt, yan yana dizip resim yap.|e|h|30
Boy ölç|Evdeki eşyaların boyunu karışla ve cetvelle ölç, karşılaştır.|e|h|20
Harf avı|Evde A’dan Z’ye her harfle başlayan bir eşya bul.|e|h|25
Aile soyağacı|Anne, baba, dede, nine: ailenin ağacını çiz.|e|b|40
Büyüğünle röportaj|Bir büyüğüne çocukken ne oynadığını sor, cevapları yaz.|e|b|25
Yapboz saati|Bir yapbozu baştan sona bitir.|e|h|45
Parmak kukla sahnesi|Kâğıttan parmak kuklalar yap, küçük bir oyun oyna.|e|h|35
Şarkı yarışması|Biri şarkıyı mırıldansın, öbürleri adını bilsin.|e|b|15
Yirmi soru|Aklından bir şey tut. Evet hayır sorularıyla bilsinler.|e|b|15
Tek ayak|Tek ayak üstünde ne kadar durabilirsin? Say, sonra öbür ayağı dene.|e|h|5
Kendi bayrağın|Hayalindeki ülkenin bayrağını ve adını tasarla.|e|t|20
Adımla tahmin|Odanın boyunu önce tahmin et, sonra adımla say.|e|h|5
Karton robot|Boş kutulardan robot yap. Kesilecek yer varsa büyüğün kessin.|e|b|50
Teşekkür notu|Evdeki birine küçük bir teşekkür notu yaz, yastığına koy.|e|t|10
Sessizlik avı|Gözünü kapat, bir dakika dinle. Kaç ayrı ses duydun?|e|h|5
Yaprak koleksiyonu|Yere düşmüş beş farklı yaprak topla, defterine yapıştır.|d|b|30
Bulut avı|Çimene uzan, bulutları neye benzettiğini söyle.|d|b|15
Kaldırım taşı oyunu|Tebeşirle sek sek çiz, taş at, zıpla.|d|b|25
Kuş say|Parkta on dakika kuş say. Kaç çeşit gördün?|d|b|15
Saklambaç|Sınırları büyüğün belirlesin, klasik saklambaç oyna.|d|b|30
Yakar top|En az üç kişiyle, yumuşak topla oyna.|d|b|30
İp atla|Kaç kez üst üste atlayabilirsin? Üç deneme yap.|d|b|15
Bisiklet turu|Kaskını tak, parkta ya da bisiklet yolunda tur at.|d|b|45
Renk yürüyüşü|Yürürken gökkuşağının her renginden bir şey bul.|d|b|30
Uçurtma uçur|Elektrik tellerinden uzak, açık bir alanda uçurtma uçur.|d|b|60
Piknik|Örtünüzü serin, parkta oturup oynayın. Çöpünüzü toplayın.|d|b|60
Penaltı atışları|On penaltı at, on penaltı kurtar. Skoru yaz.|d|b|20
Taş boyama|Avuç içi kadar düz taşlar bul, evde boya.|d|b|40
Gölge izi|Güneşte gölgeni tebeşirle çiz, bir saat sonra yine bak.|d|b|60
Çiçek ekelim|Bir saksıya toprak koy, tohum ek, her gün bak.|d|b|30
Doğa bingo|Kâğıda dokuz şey yaz: kozalak, karınca, kuş… Buldukça çiz.|d|b|40
Yakan ebe|Ebeleneceğin alanı büyüğünle seç, koş koş koş.|d|b|20
Yıldızlara bak|Akşam bahçeden ya da pencereden en parlak yıldızı bul.|d|b|15
Mahalle haritası|Bakkal, park, okul: yürüdüğünüz yolu eve dönünce çiz.|d|b|45
Frizbi|Birbirinize düşürmeden kaç kez atabilirsiniz?|d|b|20`.split("\n").map((s, i) => { const x = s.split("|"); return { id: i, ad: x[0], alt: x[1], yer: x[2], kim: x[3], dk: Number(x[4]) }; });
const nyB = () => { const b = nesB("nesapsak"); if (!Array.isArray(b.son)) b.son = []; if (!duzNesne(b.yap)) b.yap = {}; return b; }, nyF = () => S.ny || (S.ny = { yer: "", kim: "", dk: 60, i: -1 });
const nySuz = f => NYL.filter(x => (!f.yer || x.yer === f.yer) && (!f.kim || x.kim === "h" || x.kim === f.kim) && x.dk <= f.dk);
/** Son gösterilen 12'yi atlayarak seçer; az seçenek kaldıysa yine de bir öneri verir. */
function nySec() { const f = nyF(), b = nyB(), l = nySuz(f), y = l.filter(x => !b.son.includes(x.id)), s = y.length ? y : l.filter(x => x.id !== f.i), x = (s.length ? s : l)[rast((s.length ? s : l).length)]; f.i = x ? x.id : -1; if (x) { b.son.push(x.id); b.son = b.son.slice(-12); kaydet(); } }
const nyKimle = x => x.yer === "d" ? "Bir büyüğünle" : x.kim === "b" ? "Birlikte" : x.kim === "t" ? "Tek başına" : "Tek ya da birlikte";
SAYFA.nesapsak = { ciz: () => {
  const f = nyF(), x = NYL[f.i], n = Object.keys(nyB().yap).length; return ust("Ne Yapsak?") + bolme("nyyer", [["", "Hepsi"], ["e", "Evde"], ["d", "Dışarıda"]], f.yer) + bolme("nykim", [["", "Fark etmez"], ["t", "Tek"], ["b", "Birlikte"]], f.kim) + bolme("nydk", [[10, "10 dk"], [20, "20 dk"], [60, "Vaktim çok"]], f.dk) +
    (x ? `<div class="kart nyk"><small>${x.yer === "d" ? "Dışarıda" : "Evde"} · ${x.dk} dakika · ${nyKimle(x)}</small><h2>${kac(x.ad)}</h2><p>${kac(x.alt)}</p>${x.yer === "d" ? '<p class="not"><b>Dışarı bir büyüğünle çık.</b></p>' : ""}</div><button class="ana genis" data-a="nyyap">Yaptım!</button><button class="iki genis" data-a="nybir">Başka öner</button>` : nySuz(f).length ? `<button class="ana genis" data-a="nybir">Bana bir iş bul</button><p class="not">Telefonu bırakıp yapacağın bir şey seçeyim.</p>` : bos("ev", "Böyle bir iş yok", "Dışarıya tek başına çıkılmaz. Süreyi ya da kişiyi değiştir.")) + (n ? `<p class="dip">Şimdiye dek ${n} farklı iş yaptın.</p>` : ""); } };
const nyDegis = (a, v) => { const f = nyF(); f[a] = v; if (!nySuz(f).some(x => x.id === f.i)) f.i = -1; ciz(); };
Object.assign(EYLEM, {
  nyyer: d => nyDegis("yer", d.v), nykim: d => nyDegis("kim", d.v), nydk: d => nyDegis("dk", Number(d.v)), nybir: () => { nySec(); ciz(); },
  nyyap: () => { const f = nyF(), x = NYL[f.i], b = nyB(); if (!x) return; b.yap[x.id] = (b.yap[x.id] || 0) + 1; const v = K.isler.some(y => y.bek && y.ad === x.ad), dolu = K.isler.length >= 20 || isBek().filter(y => y.ny).length >= 3; f.i = -1;
    if (!v && !dolu) K.isler.push({ id: Date.now().toString(36) + rast(99), ad: x.ad, y: 1, tek: 1, ny: 1, bek: bugun(), son: "" }); kaydet(); rozetBak(); ciz(); pencere("ny", `<h2>Eline sağlık!</h2><p>${v || dolu ? "Güzel iş çıkardın. Büyüğünün onaylamadığı işler var; önce onlara baksın." : "“" + kac(x.ad) + "” kavanoza yazıldı. Bir büyüğün onaylayınca yıldızın düşecek."}</p><button class="ana genis" data-a="kapat">Tamam</button><button class="iki genis" data-a="nykav">Kavanozuma bak</button>`); }, nykav: () => { pencereKapat(); sayfaAc("kavanoz"); }
});
ROZET.push(["nesapsak", "💡", "Canı sıkılmayan", () => Object.keys(nyB().yap).length >= 10]);
