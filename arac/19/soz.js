"use strict";
/* Tatlı Araç — sürüşte günlük konuşma: "benzin bitiyor", "beni eve götür" gibi sözleri bilinen komuta çevirir; "lütfen", "ya", "bakalım" gibi ekleri atar.
   Sayfaya dokunmaz; arac/sinama/soz.js ile node'da sınanır. */
const sozSade = s => String(s || "").toLocaleLowerCase("tr").replace(/[ıİi̇]/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c").replace(/â/g, "a").replace(/[.!?,]/g, " ").replace(/\s+/g, " ").trim();
const SOZ_SON = /[\s,]+(?:lütfen|lutfen|ya|yaa|be|hele|bakalım|bakalim|hadi|haydi|acaba|kanka|kardeşim|abi|abicim|tamam mı|olur mu|bi zahmet|bir zahmet|sana zahmet|zahmet olmazsa|mümkünse|şimdi|simdi|hemen|artık|artik)\s*[.!?]*\s*$/i, SOZ_BAS = /^\s*(?:(?:hey|ey|ya|yaa|şey|sey|lütfen|lutfen|hadi|haydi|peki|şimdi|simdi|tatlı araç|tatli arac)(?=[\s,!.])[\s,!.]+)+(?=\S)/i;
const SOZ_YAKIN = [
  [/^(?:benzin|yakit|mazot|depo|gaz)\w* (?:lazim|bitiyor|bitti|bitmek uzere|azaldi|azaliyor|az kaldi|almam lazim|alalim|almaliyim|bos|bosaldi|doldurmam lazim|dolduralim)$|^benzin(?:ci|lik) (?:bul|var mi|nerede|ariyorum)$/, "benzin istasyonu"],
  [/^(?:karnim|karnimiz) (?:acikti|ac)$|^(?:aciktim|aciktik|cok aciktim|cok aciktik)$|^(?:yemek|bir seyler) (?:yiyelim|yesek|yemek istiyorum|yiyecek yer|yiyecek bir yer)(?: bul| var mi)?$|^nerede (?:yemek )?(?:yiyelim|yesek|yiyebiliriz)$/, "lokanta"],
  [/^(?:tuvaletim|cisim|cocugun tuvaleti|tuvaletimiz) (?:geldi|var)$|^tuvalete (?:gitmem|gitmemiz|girmem) (?:lazim|gerek)$/, "tuvalet"],
  [/^(?:uykum|uykum cok) (?:geldi|var)$|^(?:yoruldum|cok yoruldum|yorulduk)$|^mola (?:verelim|versek|verecek yer|vermem lazim|ver)(?: bul| var mi)?$|^dinlenelim$/, "dinlenme tesisi"],
  [/^lastik\w* (?:patladi|patlak|indi|inik|patlamis|inmis)$/, "lastikçi"], [/^(?:araba|arabam|arac|motor) (?:bozuldu|calismiyor|ariza yapti|hararet yapti|su kaynatti|stop etti)$|^yolda (?:kaldim|kaldik)$/, "tamirci"],
  [/^para (?:cekmem|cekmemiz) lazim$|^para cekecek yer(?: bul| var mi)?$/, "atm"], [/^nereye park (?:etsem|edeyim|edebilirim|edelim|edecegim)$|^(?:park yeri|park edecek yer|otopark)(?: bul| ara| ariyorum| var mi| lazim)$/, "otopark"], [/^(?:arabayi|araba) (?:yikatalim|yikatmam lazim|yikatayim|cok kirli)$/, "oto yıkama"], [/^(?:namaz kilmam lazim|namaz kilacak yer)$/, "cami"]
];
const SOZ_KOMUT = [
  [/^(?:daha (?:cok|ne kadar) var(?: mi)?|cok (?:mu|var mi)(?: kaldi)?|ne kadar kaldi|kac (?:km|kilometre) (?:var|kaldi)|yol\w* ne kadari kaldi|ne kadar yol\w* (?:var|kaldi)|geldik mi|daha gelmedik mi|yaklastik mi)$/, "ne kadar yol kaldı"],
  [/^(?:saat )?(?:kacta|kac gibi|ne zaman) (?:orada|orda|evde|varmis|variriz|varirim|varicaz|varacagiz) ?(?:oluruz|olurum|olacagiz)?$|^varisimiz (?:kacta|ne zaman)$/, "ne zaman varırım"],
  [/^(?:simdi )?(?:nereye|nereden|nerden|ne tarafa) (?:donecegim|donecegiz|donuyorum|donuyoruz|donmem lazim|gidecegim|sapacagim)$|^sag\w* mi sol\w* mi$|^siradaki ne$|^sonraki donus ne(?:rede)?$/, "sıradaki dönüş"],
  [/^(?:kacla|kac ile) (?:gidiyorum|gidiyoruz|gidiyom)$|^hiz\w* (?:ne|ne kadar|kac)$|^(?:cok )?hizli mi(?:yim| gidiyorum)$|^kac basiyorum$/, "hızım kaç"],
  [/^(?:sark\w*|muzig\w*|parca\w*) (?:degistir|gec|atla)$|^(?:baska|sonraki|diger|siradaki|yeni) (?:sarki|parca|muzik)\w*(?: ac| cal| gec| gecelim)?$|^(?:bunu|sunu) (?:gec|atla|degistir)$|^(?:gec|atla|degistir) (?:bunu|sunu)$|^(?:atla|ileri)$|^bunu sevmedim$/, "sonraki"],
  [/^(?:bir )?(?:onceki|evvelki) (?:sarki|parca)\w*(?: ac| cal| don| gec)?$|^(?:sarkiyi )?geri (?:sar|al|don)$|^az onceki sarki\w*(?: ac| cal)?$/, "önceki"],
  [/^(?:muzig\w*|sark\w*|radyo\w*|podcast\w*|sunu|bunu) (?:kes|sustur|susturur musun|kapatir misin|durdurur musun|kapa|kapatsana)$|^(?:kapat|sustur|durdur|kes) (?:sunu|bunu|muzig\w*|sark\w*|radyo\w*)$/, "müziği kapat"],
  [/^(?:muzig\w*|sark\w*|kaldigi yerden) (?:devam ettir|devam etsin|devam|surdur|baslat)$/, "devam et"],
  [/^(?:muzik|bir seyler|sarki|bir sarki) (?:ac|cal|calsana|acsana|dinleyelim|koy)$|^(?:muzik|sarki) (?:acar|calar) misin$/, "müzik çal"],
  [/^yola (?:ciktim|ciktik|cikiyorum|cikiyoruz|cikalim|koyuldum)$|^(?:yolculuk|surus|yolculugu) (?:basliyor|baslasin|baslat)$/, "sürüşü başlat"], [/^(?:geldik|geldim|vardik|yolculuk bitti|yolculugu bitir|indim|iniyorum|park ettim|park ettik)$/, "sürüşü bitir"],
  [/^(?:bunu|sunu|bu ani|o ani|az once olani|son dakikayi|goruntuyu|videoyu) (?:kaydet|sakla|kaydetsene|cek)$|^kaydet (?:bunu|sunu)$/, "bu anı sakla"],
  [/^nereye park (?:ettim|etmistim|ettik|etmistik)$|^(?:arabayi|araci) nere(?:ye|de) (?:biraktim|birakmistim|koydum|park ettim|park etmistim)$|^arabami bul$/, "arabam nerede"],
  [/^(?:disari|disarisi|disarida|hava) (?:kac derece|nasil|soguk mu|sicak mi|yagmurlu mu)$|^(?:yagmur|kar) (?:yagacak mi|yagar mi|var mi|yagiyor mu|gelecek mi)$|^kac derece$|^sicaklik kac$/, "hava"],
  [/^(?:geliyorum|yoldayim|gec kalacagim) (?:de|yaz|diye yaz|diye mesaj at|mesaj at)$|^(?:kacta|ne zaman) (?:gelecegimi|varacagimi) (?:soyle|yaz|haber ver|bildir)\w*$/, "varış saatini paylaş"],
  [/^(?:vazgectim|gitmiyorum|gitmiyoruz|gitmekten vazgectim|vazgectim gitmiyorum|yol tarifi istemiyorum|tarifi istemiyorum)$/, "yol tarifini bitir"], [/^(?:konusma|cok konusma|sus sen|tarif etme|sesli tarif istemiyorum)$/, "sessiz"],
  [/^(?:neler yapiyorsun|ne yapabiliyorsun|sana ne diyebilirim|nasil kullanilir)$/, "ne diyebilirim"]
];
const SOZ_YER = /^(?:biz|ben|siz|oraya|buraya|suraya|sonraki|onceki|geri|ileri|basa|sona|ora|bura|nere\w*)$/;
function sozDuzelt(ham) {
  let s = String(ham || "").replace(SOZ_BAS, ""); for (let i = 0; i < 4 && SOZ_SON.test(s); i++) { const y = s.replace(SOZ_SON, ""); if (!y.trim()) break; s = y; }
  return s.trim() || String(ham || "").trim();
}
/** Bilinen komutu verir; çevrilecek bir şey yoksa ekleri atılmış sözün kendisini. Yer ve kişi adları olduğu gibi kalır. */
function aracSoz(ham) {
  const s = sozDuzelt(ham), q = sozSade(s); if (!q) return s;
  for (const x of SOZ_YAKIN) if (x[0].test(q)) return "en yakın " + x[1]; for (const x of SOZ_KOMUT) if (x[0].test(q)) return x[1];
  const w = s.replace(/[.!?,]+/g, " ").trim().split(/\s+/), k = q.split(" "); if (w.length !== k.length) return s;
  const kes = (b, e) => w.slice(b, k.length - e).join(" "), son = r => { const m = r.exec(q); return m ? m[0].trim().split(" ").length : 0; }; let b = 0, e = 0;
  if (/^(?:beni|bizi)$/.test(k[0]) && (e = son(/ (?:gotur|goturur musun|gotursene|birak|ulastir)$/))) b = 1;
  else e = son(/ (?:nasil (?:giderim|gideriz|gidilir|gidebilirim|gidecegim|varirim)|gitmek (?:istiyorum|istiyoruz|lazim)|gitmem (?:lazim|gerek|gerekiyor)|gitmemiz lazim|gidecegim|gidecegiz|gidiyorum|gidicem|gidicez|gitsek|donelim|donuyorum|donuyoruz|surelim|sur|yol tarifi (?:ver|ac|al|goster|cikar|yap)|rota (?:ciz|olustur|cikar|yap)|yolunu (?:ac|goster|tarif et|bul))$/);
  if (e) { const ad = kes(b, e), a = sozSade(ad); if (!ad || SOZ_YER.test(a)) return s; return ({ evin: "eve", isin: "işe" }[a] || ad) + " git"; }
  if (e = son(/ (?:telefon (?:et|ac)|telefon eder misin|telefonla ara|arasana|ile konusmak istiyorum|ariyoruz|arayalim|ara bakayim)$/)) return kes(0, e) + " ara";
  return s;
}
if (typeof module !== "undefined") module.exports = { aracSoz, sozDuzelt };
