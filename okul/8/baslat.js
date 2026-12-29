"use strict";
/* En son yüklenir: sekmeler ve açılış. */
const temizle = () => { for (const a of NESNELER) K[a] = (Array.isArray(K[a]) ? K[a] : []).filter(duzNesne); for (let i = 0; i < 7; i++) { const g = "g" + i; K.ders[g] = (Array.isArray(K.ders[g]) ? K.ders[g] : []).filter(x => typeof x === "string"); } K.canta.her = K.canta.her.filter(x => typeof x === "string"); for (const a in K.canta.derse) if (!Array.isArray(K.canta.derse[a])) delete K.canta.derse[a]; K.canta.tam = K.canta.tam.filter(x => typeof x === "string"); K.alarm.atla = K.alarm.atla.filter(x => Array.isArray(x) && gunCoz(x[0]) && gunCoz(x[1])); K.alarm.gun = K.alarm.gun.filter(x => x >= 0 && x < 7); if (!/^\d{1,2}:\d{2}$/.test(K.alarm.saat)) K.alarm.saat = "07:15"; for (const a in K.bilgi.carpim) if (!duzNesne(K.bilgi.carpim[a])) delete K.bilgi.carpim[a]; K.odev = K.odev.filter(o => o.id && o.ders && gunCoz(o.gun)); K.odul = K.odul.filter(o => o.id && o.ad && o.f > 0); notTemizle(); kavTemizle(); mucitTemizle(); sarkiTemizle(); resimTemizle(); takvimTemizle(); kodTemizle(); kasabaTemizle(); GTEMIZ.forEach(f => f()); if (!Number.isFinite(K.yildiz.var)) K.yildiz.var = 0; K.anne.kapali = K.anne.kapali.filter(x => typeof x === "string"); K.aile = K.aile.filter(x => typeof x === "string" && /^aile[a-z0-9]+$/.test(x)); };
Tatli.baslat({
  id: "okul", ad: "Okul Arkadaşım", tema: "acik", varsayilan: VARSAYILAN, sayfalar: SAYFA,
  sekmeler: [
    { id: "bugun", ad: "Bugün", ikon: "ev", ciz: () => K.kur ? anaCiz() : kurCiz() }, { id: "oyun", ad: "Oyunlar", ikon: "oyun", ciz: oyunlarCiz }, { id: "kesif", ad: "Keşfet", ikon: "kesif", ciz: kesifCiz },
    { id: "arkadas", ad: "Arkadaşım", ikon: "sohbet", tam: true, ciz: arkadasCiz, acildi: () => sohAlta(), yenilendi: () => sohAlta(), kapandi: () => { yerel("sus"); if (SOH.din) { SOH.din = false; yerel("dinleBirak"); } } }],
  ikon: { ileri: "M4 13h12.200l-5.600 5.600L12 20l8-8-8-8-1.400 1.400L16.200 11H4z", ses: "M3 9v6h4l5 5V4L7 9zm13.500 3a4.500 4.500 0 0 0-2.500-4v8a4.500 4.500 0 0 0 2.500-4zM14 3.200v2.100a7 7 0 0 1 0 13.400v2.100a9 9 0 0 0 0-17.600z", sessiz: "M3 9v6h4l5 5V4L7 9zm18.500.900-1.400-1.400-2.100 2.100-2.100-2.100-1.400 1.400 2.100 2.100-2.100 2.100 1.400 1.400 2.100-2.100 2.100 2.100 1.400-1.400-2.100-2.100z", ev: "M12 3 2 12h3v8h5v-6h4v6h5v-8h3z", oyun: "M7 6h10a5 5 0 0 1 5 5l-1 6a3 3 0 0 1-5.300 1L14 16h-4l-1.700 2A3 3 0 0 1 3 17l-1-6a5 5 0 0 1 5-5zm0 3v2H5v2h2v2h2v-2h2v-2H9V9zm8.500 1a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400zm2.500 2.500a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400z", kesif: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.500 5.500-2.700 6.300-6.300 2.700 2.700-6.300zM12 10.900a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200z", sohbet: "M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3 6.500V11h2V9.500zm4 0V11h2V9.500zm4 0V11h2V9.500z" },
  yedek: () => K.kur, yedekGeldi: () => { temizle(); const f = K.profil.foto; if (f && !S.fotoVar) K.profil.foto = 0; renkler(); alarmKur(); aksamKur(); notKur(); },
  basla: () => { S.fotoVar = K.profil.foto > 0; temizle(); moralBak(); anneOku(); renkler(); kahResim(); alarmKur(); aksamKur(); notKur(); gelenOku(); if (K.kur) yerel("sesTemizle", JSON.stringify(K.mektup.filter(n => n.ses).map(n => n.ses))); rozetBak(); },
  niyet: n => { if (n === "alarm") { if (yerel("alarmCaliyor") !== false) caliyorAc(); } else if ((n === "canta" || n === "not") && K.kur) { S.sekme = "bugun"; S.yol = []; ciz(); } },
  mesgul: () => S.yol.some(y => (SAYFA[y.ad] || {}).tam) || SOH.din, yenilik: { 2: [
    ["Sekiz yeni oyun", "Kale Savunması, Bowling, Mini Golf, Kaptan, Satranç Kulübü, Dosya Kapanmadı, Çılgın Düzenek ve Piksel Futbol."],
    ["Yol Arkadaşı", "Keşfet’te, Plaka Avı’nın yanında. İki şehri seç, yolun yakınındaki yerleri dinle."],
    ["Büyüğünden Not", "Anne Baba Köşesi’nden not yazılır, çocuğun ana sayfasında zarf olarak çıkar."]], 3: [
    ["Derslerim ve Günün Görevi", "Beş derste 40 konu: önce kısa anlatım, sonra alıştırma. Okuma Köşesi’nde 16 metin var."],
    ["Kasabam", "Yıldız topladıkça yeni parçalar açılır, kendi kasabanı kurarsın."],
    ["Yeni oyunlar ve atölyeler", "Kod Ustası, Zekâ Köşesi, Düello, Müzik, Resim, Gizli Mesaj, Küçük Mucit ve Ne Yapsak?"],
    ["Ödül Kavanozu ve Takvimim", "İşini yap, büyüğün onaylasın, kavanoz dolsun. Takvimde tatile kaç gün kaldığını gör."],
    ["Sesli not", "Büyükler nota sesini ekleyebilir. WhatsApp’tan gelen yazı ya da ses, Paylaş ile not olur."]], 4: [
    ["Beş yeni macera", "Uzay Kâşifi, Kart Yarışı, Masa Hokeyi, Derin Deniz ve Ritim Ustası."],
    ["Aile masası", "Kızma Birader, Amiral Battı, Dama ve Dört Taş. Birlikte ya da telefona karşı oyna."],
    ["Kelime ve bilgi", "Kelime Dedektifi, Kelime Zinciri, Bilgi Kulesi ve Haritada Bul."],
    ["Benim köşem", "Dostum Pati, Kahraman Dolabı ve Çıkartma Albümü Keşfet’te."],
    ["Günlüğüm ve Ödev Sayacı", "Kendi kilidi olan günlük, çiçek açtıran çalışma sayacı, Fotoğraf Avı ve Haftanın Belgesi."]], 5: [
    ["Yedi yeni ders oyunu", "Alt Alta, Çarpım Tablom, Kesir Pastanesi, Hece Treni, Sözlük Sırası, Dinle ve Yaz, Kroki Kâşifi."],
    ["Tatil Planım", "Keşfet’te. Tatil günlerini kendin planla, istersen dönem tekrarı yap."],
    ["Takılınca yol açılır", "Bir bölümü üç kez deneyince sıradaki bölüm de açılır."],
    ["Ödevler", "Ödevi düzeltebilir, istediğin güne yazabilir, sildiğini geri alabilirsin."],
    ["Tablette daha geniş", "Ana sayfa iki sütun, oyunlar beş sütun."]], 6: [
    ["Bilgiler gözden geçirildi", "Gezi, deney, deniz, tarih ve okuma metinleri yeniden okundu, yanlışlar düzeltildi."],
    ["Oyuna başlamak kolay", "Kale, Hokey, Futbol, Kaptan, Satranç ve Düzenek ilk adımda ne yapacağını gösterir."]], 7: [
    ["Vagon Doldur ve Vapur Saati", "İki yeni oyun: yolcuları vagonlara paylaştır, kalanı bul; saate bak, doğru vapura bin."],
    ["İngilizce Kelimelerim", "Altı temadan sözcükler ve kısa cümleler: resimle öğren, eşleştir, harflerini diz."],
    ["Sana göre çalışma", "Alıştırmalar takıldığın yerden, kolaydan başlar. Anne Baba Köşesi’nde “Bu hafta nerede takıldı?” özeti var."],
    ["Oyunu bulmak kolay", "Oyunlar sayfasında bugünün önerisi, tür seçimi ve denemediklerin."]], 8: [
    ["Sekiz yeni öykü", "Okuma Köşesi’nde. İstersen süreni tut, okumalarını Okuma Defterim’de gör."],
    ["Adım Adım Problem ve Geometri Tahtası", "Problemi parçalara ayırıp resimle çöz. Simetriyi tamamla, çevreyi bul, şekilleri ayır."],
    ["Çarpım Kapmaca", "Tek tablette iki kişi, sırayla: çarpımı bul, kareyi kap."]] }
});
if (yerel("alarmCaliyor") === true) caliyorAc();
setInterval(sureSay, 5000); document.addEventListener("click", () => setTimeout(kilitBak, 0)); kilitBak();
