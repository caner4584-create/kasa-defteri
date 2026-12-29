"use strict";
/* Ne yapmalı sayfaları ve "Tuzak mı, gerçek mi?" alıştırması. */
const NEYAP = [
  ["tikladim", "Bağlantıya tıkladım, bilgi vermedim", ["Sayfayı kapat. Bir şey indirdiyse açma, İndirilenler klasöründen sil.", "Açılan sayfa bildirim izni istediyse ve verdiysen tarayıcının ayarlarından kaldır.", "Yalnız sayfayı açmak çoğu zaman zarar vermez. Yine de birkaç gün hesaplarına göz at."]],
  ["kart", "Kart bilgimi girdim", ["Bankanın uygulamasını kendin açıp kartı hemen kapat. Yapamıyorsan kartının arkasındaki numarayı ara.", "Bankaya “kart bilgim çalındı” de, son işlemlere birlikte bakın ve tanımadıklarına itiraz et.", "Kartın yenilenmesini iste. Gelen onay kodlarını kimseye söyleme."]],
  ["sifre", "Şifremi ya da gelen kodu verdim", ["O hesabın şifresini hemen değiştir. Aynı şifreyi kullandığın başka hesapları da değiştir.", "Hesabın ayarlarından bütün cihazlardaki oturumları kapat ve iki adımlı girişi aç.", "Banka şifresiyse önce bankayı ara. e-Devlet şifresini PTT'den ya da e-Devlet'ten yenile.", "WhatsApp hesabını aldılarsa numaranla yeniden giriş yap, yakınlarına “benden para isteyen olursa inanma” diye haber ver."]],
  ["uygulama", "Gönderdikleri uygulamayı kurdum", ["Telefonu uçak moduna al, uygulamayı sil. Silinmiyorsa önce Ayarlar'da cihaz yöneticisi ve erişilebilirlik izinlerini kapat.", "Başka bir telefondan bankanı ara, hesabını ve kartlarını geçici olarak kapattır.", "Şifrelerini başka bir cihazdan değiştir. Emin olamıyorsan telefonu fabrika ayarlarına döndürt."]],
  ["para", "Para gönderdim", ["Hemen bankanı ara, işlemi “dolandırıldım” diye bildir. İlk dakikalar çok önemli.", "112'yi ara ya da en yakın polis merkezine git. Savcılığa suç duyurusunda bulun.", "Mesajları, dekontu ve numarayı silme, ekran görüntülerini sakla."]],
  ["genel", "Tuzağa düşmemek için", ["Mesajdaki bağlantı yerine kurumun uygulamasını kendin aç.", "Telefonuna gelen kodu arayan hiç kimseye söyleme. Banka çalışanı bile olsa.", "Acele ettiren, korkutan ya da “kimseye söyleme” diyen mesajda dur ve bir yakınına sor.", "Uygulamayı yalnız Google Play'den kur."]]
];
/** [mesaj, tuzak mı, açıklama]. Adresler uydurma ya da örnektir. */
const SINAV = [
  ["Kargonuz adres eksikliğinden teslim edilemedi. 24 saat içinde güncelleyin: ptt-teslimat.example/adres", true, "PTT'nin adresi ptt.gov.tr. Kargo firması adresini bağlantıdan güncelletmez."],
  ["Doğrulama kodunuz 481920. Bu kodu kimseyle paylaşmayın.", false, "Kendin istediysen olağan bir kod mesajı. İstemediysen biri hesabına girmeye çalışıyor olabilir, kodu kimseye söyleme."],
  ["Anne telefonum bozuldu, bu yeni numaram. Acil 8.000 TL lazım, IBAN atıyorum.", true, "Yakınını eski numarasından ara. Sesini duymadan para gönderme."],
  ["Siparişin yola çıktı. Takip için Trendyol uygulamasındaki Siparişlerim'e bak.", false, "Bağlantı, ödeme ya da bilgi istemiyor. Yine de siparişi uygulamadan denetle."],
  ["2026 kart aidatı iadeniz hazır: 1.450 TL. Son gün bugün! banka-iade.example", true, "Aidat iadesi için bağlantıya kart bilgisi girilmez. “Son gün” seni aceleye getirmek için."],
  ["Ben Komiser Yılmaz, adınıza hat açılmış. Kimseye söylemeden altınlarınızı görevliye teslim edin.", true, "Polis hiçbir zaman para ya da altın istemez. Kapat ve 112'yi ara."],
  ["Randevunuz yarın 10.30'da. İptal için e-Devlet'ten ya da 182'den işlem yapabilirsiniz.", false, "Bağlantıya yönlendirmiyor, bilinen kanalları gösteriyor."],
  ["Evden video beğenerek günlük 3.000 TL kazan! Telegram'dan yaz.", true, "Önce küçük bir ödeme yapıp güven kazanır, sonra “yükseltme” diye para isterler."],
  ["Hesabınız askıya alındı. Açmak için giriş yapın: instagrarn.example", true, "“m” yerine “rn” yazılmış. Bu tür adresler göze gerçek gibi görünür."],
  ["Bankanızdan arıyoruz, ekranınızı görebilmemiz için AnyDesk kurar mısınız?", true, "Hiçbir banka uzaktan bağlanma programı kurdurmaz."]
];
