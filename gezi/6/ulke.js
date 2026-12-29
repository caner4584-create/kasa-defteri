"use strict";
/* Gezide işe yarayanlar. Acil numara ve priz: Wikipedia'nın "List of emergency telephone numbers" ve "Mains electricity by country" sayfaları, 28.12.2026. */
const ULKE_T = "28.12.2026";
/** ülke: [polis, ambulans, itfaiye] ya da [hepsi] */
const ACIL = {
  TR: ["112"], KK: ["155", "112", "199"], GE: ["112"], AZ: ["102", "103", "101"], BA: ["122", "124", "123"], RS: ["192", "194", "193"], MK: ["192", "194", "193"], AL: ["129", "127", "128"], XK: ["192", "194", "193"], ME: ["122", "124", "123"], MD: ["112"], GR: ["112"], BG: ["112"], RO: ["112"], HU: ["112"], AT: ["133", "144", "122"], CZ: ["112"], PL: ["112"], DE: ["110", "112", "112"], NL: ["112"], BE: ["101", "112", "112"], FR: ["17", "15", "18"], IT: ["112"], ES: ["112"], PT: ["112"], CH: ["117", "144", "118"], GB: ["999"], IE: ["112"], DK: ["112"], SE: ["112"], NO: ["112", "113", "110"], FI: ["112"], IS: ["112"], HR: ["112"], SI: ["113", "112", "112"], MT: ["112"], EE: ["112"],
  EG: ["122", "123", "180"], MA: ["19", "15", "15"], TN: ["197", "190", "198"], JO: ["911"], AE: ["999", "998", "997"], QA: ["999"], OM: ["9999"], KZ: ["112"], UZ: ["102", "103", "101"], KG: ["112"], LK: ["119", "110", "110"], MV: ["911"], TH: ["191", "1669", "199"], MY: ["999"], ID: ["112"], SG: ["999", "995", "995"], VN: ["113", "115", "114"], KH: ["117", "119", "118"], PH: ["911"], JP: ["110", "119", "119"], KR: ["112", "119", "119"], CN: ["110", "120", "119"], HK: ["999"], MN: ["102", "103", "101"], TZ: ["112", "115", "114"], KE: ["999"], ZA: ["10111", "10177", "10177"], MU: ["112", "114", "115"], SC: ["999"], US: ["911"], MX: ["911"], CU: ["106", "104", "105"], DO: ["911"], BR: ["190", "192", "193"], AR: ["911"], CO: ["123"], PE: ["105", "106", "116"], CL: ["133", "131", "132"], PA: ["911"], AU: ["000"], NZ: ["111"], NP: ["100", "102", "101"]
};
/** Türk vatandaşları için Dışişleri Konsolosluk Çağrı Merkezi (mfa.gov.tr iletişim sayfası, 28.12.2026). */
const KONSOLOS = "+903122922929";
const PRIZ = { TR: "CF", KK: "G", GE: "CF", AZ: "CF", BA: "CF", RS: "CF", MK: "CF", AL: "CF", XK: "CF", ME: "CF", MD: "CF", GR: "CF", BG: "CF", RO: "CF", HU: "CF", AT: "CF", CZ: "CE", PL: "CE", DE: "CF", NL: "CF", BE: "CE", FR: "CE", IT: "CFL", ES: "CF", PT: "CEF", CH: "CJ", GB: "G", IE: "G", DK: "CEFK", SE: "CF", NO: "CF", FI: "CF", IS: "CF", HR: "CF", SI: "CF", MT: "G", EE: "CF", EG: "CF", MA: "CE", TN: "CE", JO: "BCDFGJ", AE: "G", QA: "DFGL", OM: "G", KZ: "CF", UZ: "CEF", KG: "CF", LK: "DGM", MV: "DGJKL", TH: "ABCO", MY: "CGM", ID: "CF", SG: "CGM", VN: "ABCF", KH: "ACG", PH: "ABC", JP: "AB", KR: "CF", CN: "AI", HK: "GDM", MN: "CEF", TZ: "DG", KE: "G", ZA: "CMN", MU: "CEG", SC: "G", US: "AB", MX: "AB", CU: "ABCL", DO: "ABC", BR: "CN", AR: "CI", CO: "AB", PE: "ABC", CL: "CFL", PA: "AB", AU: "I", NZ: "I", NP: "CDM" };
/** Gerilimi 100-127 volt olanlar: 230 voltluk ısıtıcı, saç kurutma makinesi çalışmaz. BR ve CU'da yere göre değişir. */
const DUSUK_VOLT = "JP US MX CU DO CO PA BR".split(" ");
/** ülke → konuşulan dil(ler) */
const DIL = { GE: "ka", AZ: "az", BA: "bs", RS: "sr", MK: "mk", AL: "sq", XK: "sq sr", ME: "sr", MD: "ro", GR: "el", BG: "bg", RO: "ro", HU: "hu", AT: "de", CZ: "cs", PL: "pl", DE: "de", NL: "nl", BE: "nl fr", FR: "fr", IT: "it", ES: "es", PT: "pt", CH: "de fr it", GB: "en", IE: "en", DK: "da", SE: "sv", NO: "no", FI: "fi", IS: "is", HR: "hr", SI: "sl", MT: "mt en", EE: "et", EG: "ar", MA: "ar fr", TN: "ar fr", JO: "ar", AE: "ar en", QA: "ar en", OM: "ar", KZ: "kk ru", UZ: "uz", KG: "ky ru", LK: "si en", MV: "en", TH: "th", MY: "ms en", ID: "id", SG: "en zh", VN: "vi", KH: "km", PH: "fil en", JP: "ja", KR: "ko", CN: "zh", HK: "zh en", MN: "mn", TZ: "sw en", KE: "sw en", ZA: "en", MU: "fr en", SC: "fr en", US: "en", MX: "es", CU: "es", DO: "es", BR: "pt", AR: "es", CO: "es", PE: "es", CL: "es", PA: "es", AU: "en", NZ: "en", NP: "ne" };
const SOZ_AD = ["Merhaba", "Teşekkürler", "Lütfen", "Evet", "Hayır", "Ne kadar?", "Yardım edin!"];
/** dil: [Türkçe adı, seslendirme kodu, [yazılışı, okunuşu] × 7] — sıra SOZ_AD ile aynı. Latin harfli dillerde de Türkçe okunuş verildi. */
const SOZ = {
  en: ["İngilizce", "en-GB", ["Hello", "helo"], ["Thank you", "tenk yu"], ["Please", "pliiz"], ["Yes", "yes"], ["No", "nou"], ["How much?", "hau maç"], ["Help!", "help"]],
  de: ["Almanca", "de-DE", ["Hallo", "halo"], ["Danke", "danke"], ["Bitte", "bite"], ["Ja", "ya"], ["Nein", "nayn"], ["Wie viel kostet das?", "vi fiil kostet das"], ["Hilfe!", "hilfe"]],
  fr: ["Fransızca", "fr-FR", ["Bonjour", "bonjur"], ["Merci", "mersi"], ["S'il vous plaît", "sil vu ple"], ["Oui", "vi"], ["Non", "non"], ["C'est combien ?", "se konbyen"], ["Au secours !", "o sökur"]],
  it: ["İtalyanca", "it-IT", ["Ciao", "çav"], ["Grazie", "gratsye"], ["Per favore", "per favore"], ["Sì", "si"], ["No", "no"], ["Quanto costa?", "kuanto kosta"], ["Aiuto!", "ayuto"]],
  es: ["İspanyolca", "es-ES", ["Hola", "ola"], ["Gracias", "grasyas"], ["Por favor", "por favor"], ["Sí", "si"], ["No", "no"], ["¿Cuánto cuesta?", "kuanto kuesta"], ["¡Socorro!", "sokorro"]],
  pt: ["Portekizce", "pt-PT", ["Olá", "ola"], ["Obrigado / Obrigada", "obrigadu, kadın söylerse obrigada"], ["Por favor", "pur favor"], ["Sim", "sin"], ["Não", "nau"], ["Quanto custa?", "kuantu kuşta"], ["Socorro!", "sukorru"]],
  nl: ["Felemenkçe", "nl-NL", ["Hallo", "halo"], ["Dank u", "dank ü"], ["Alstublieft", "alstüblift"], ["Ja", "ya"], ["Nee", "ney"], ["Hoeveel kost het?", "huvel kost het"], ["Help!", "help"]],
  el: ["Yunanca", "el-GR", ["Γεια σας", "yasas"], ["Ευχαριστώ", "efharisto"], ["Παρακαλώ", "parakalo"], ["Ναι", "ne"], ["Όχι", "ohi"], ["Πόσο κάνει;", "poso kani"], ["Βοήθεια!", "voithia"]],
  bg: ["Bulgarca", "bg-BG", ["Здравейте", "zdraveyte"], ["Благодаря", "blagodarya"], ["Моля", "molya"], ["Да", "da"], ["Не", "ne"], ["Колко струва?", "kolko struva"], ["Помощ!", "pomoşt"]],
  ro: ["Rumence", "ro-RO", ["Bună ziua", "buna ziva"], ["Mulțumesc", "multsumesk"], ["Vă rog", "va rog"], ["Da", "da"], ["Nu", "nu"], ["Cât costă?", "kıt kosta"], ["Ajutor!", "ajutor"]],
  hu: ["Macarca", "hu-HU", ["Jó napot", "yo napot"], ["Köszönöm", "kösönöm"], ["Kérem", "kerem"], ["Igen", "igen"], ["Nem", "nem"], ["Mennyibe kerül?", "mennyibe kerül"], ["Segítség!", "şegitşeg"]],
  cs: ["Çekçe", "cs-CZ", ["Dobrý den", "dobri den"], ["Děkuji", "dyekuyi"], ["Prosím", "prosim"], ["Ano", "ano"], ["Ne", "ne"], ["Kolik to stojí?", "kolik to stoyi"], ["Pomoc!", "pomots"]],
  pl: ["Lehçe", "pl-PL", ["Dzień dobry", "cen dobri"], ["Dziękuję", "cenkuye"], ["Proszę", "proşe"], ["Tak", "tak"], ["Nie", "nye"], ["Ile to kosztuje?", "ile to koştuye"], ["Pomocy!", "pomotsi"]],
  bs: ["Boşnakça", "bs-BA", ["Dobar dan", "dobar dan"], ["Hvala", "hvala"], ["Molim", "molim"], ["Da", "da"], ["Ne", "ne"], ["Koliko košta?", "koliko koşta"], ["Upomoć!", "upomoç"]],
  hr: ["Hırvatça", "hr-HR", ["Dobar dan", "dobar dan"], ["Hvala", "hvala"], ["Molim", "molim"], ["Da", "da"], ["Ne", "ne"], ["Koliko košta?", "koliko koşta"], ["Upomoć!", "upomoç"]],
  sr: ["Sırpça", "sr-RS", ["Добар дан", "dobar dan"], ["Хвала", "hvala"], ["Молим", "molim"], ["Да", "da"], ["Не", "ne"], ["Колико кошта?", "koliko koşta"], ["Упомоћ!", "upomoç"]],
  mk: ["Makedonca", "mk-MK", ["Добар ден", "dobar den"], ["Благодарам", "blagodaram"], ["Ве молам", "ve molam"], ["Да", "da"], ["Не", "ne"], ["Колку чини?", "kolku çini"], ["Помош!", "pomoş"]],
  sq: ["Arnavutça", "sq-AL", ["Përshëndetje", "pırşındetye"], ["Faleminderit", "faleminderit"], ["Ju lutem", "yu lutem"], ["Po", "po"], ["Jo", "yo"], ["Sa kushton?", "sa kuşton"], ["Ndihmë!", "ndihmı"]],
  ka: ["Gürcüce", "ka-GE", ["გამარჯობა", "gamarcoba"], ["მადლობა", "madloba"], ["თუ შეიძლება", "tu şeidzleba"], ["დიახ", "diah"], ["არა", "ara"], ["რა ღირს?", "ra ğirs"], ["დამეხმარეთ!", "damehmaret"]],
  az: ["Azerbaycanca", "az-AZ", ["Salam", "salam"], ["Təşəkkür edirəm", "teşekkür edirem"], ["Zəhmət olmasa", "zehmet olmasa"], ["Bəli", "beli"], ["Xeyr", "heyr"], ["Neçəyədir?", "neçeyedir"], ["Kömək edin!", "kömek edin"]],
  da: ["Danca", "da-DK", ["Hej", "hay"], ["Tak", "tak"], ["Vær så venlig", "ver so venli"], ["Ja", "ya"], ["Nej", "nay"], ["Hvad koster det?", "va koster de"], ["Hjælp!", "yelp"]],
  sv: ["İsveççe", "sv-SE", ["Hej", "hey"], ["Tack", "tak"], ["Snälla", "snella"], ["Ja", "ya"], ["Nej", "ney"], ["Vad kostar det?", "va kostar de"], ["Hjälp!", "yelp"]],
  no: ["Norveççe", "nb-NO", ["Hei", "hay"], ["Takk", "takk"], ["Vær så snill", "ver so snill"], ["Ja", "ya"], ["Nei", "nay"], ["Hva koster det?", "va koster de"], ["Hjelp!", "yelp"]],
  fi: ["Fince", "fi-FI", ["Hei", "hey"], ["Kiitos", "kiitos"], ["Ole hyvä", "ole hüva"], ["Kyllä", "küllä"], ["Ei", "ey"], ["Paljonko maksaa?", "palyonko maksaa"], ["Apua!", "apua"]],
  is: ["İzlandaca", "is-IS", ["Halló", "halo"], ["Takk", "tahk"], ["Vinsamlegast", "vinsamlegast"], ["Já", "yau"], ["Nei", "ney"], ["Hvað kostar þetta?", "kvat kostar tetta"], ["Hjálp!", "hyaulp"]],
  sl: ["Slovence", "sl-SI", ["Dober dan", "dober dan"], ["Hvala", "hvala"], ["Prosim", "prosim"], ["Da", "da"], ["Ne", "ne"], ["Koliko stane?", "koliko stane"], ["Na pomoč!", "na pomoç"]],
  et: ["Estonca", "et-EE", ["Tere", "tere"], ["Aitäh", "aytah"], ["Palun", "palun"], ["Jah", "yah"], ["Ei", "ey"], ["Kui palju maksab?", "kui palyu maksab"], ["Appi!", "appi"]],
  mt: ["Maltaca", "mt-MT", ["Bonġu", "boncu"], ["Grazzi", "gratsi"], ["Jekk jogħġbok", "yek yocbok"], ["Iva", "iva"], ["Le", "le"], ["Kemm?", "kem"], ["Għajnuna!", "aynuna"]],
  ru: ["Rusça", "ru-RU", ["Здравствуйте", "zdrastvuyte"], ["Спасибо", "spasiba"], ["Пожалуйста", "pajalusta"], ["Да", "da"], ["Нет", "nyet"], ["Сколько стоит?", "skolka stoit"], ["Помогите!", "pamagite"]],
  ar: ["Arapça", "ar", ["مرحبا", "merhaba"], ["شكرا", "şukran"], ["من فضلك", "min fadlak"], ["نعم", "naam"], ["لا", "la"], ["بكم هذا؟", "bikem haza"], ["النجدة!", "en necde"]],
  kk: ["Kazakça", "kk-KZ", ["Сәлеметсіз бе", "salemetsiz be"], ["Рақмет", "rahmet"], ["Өтінемін", "ötinemin"], ["Иә", "iya"], ["Жоқ", "jok"], ["Қанша тұрады?", "kanşa turadı"], ["Көмектесіңіз!", "kömektesingiz"]],
  uz: ["Özbekçe", "uz-UZ", ["Assalomu alaykum", "assalomu aleykum"], ["Rahmat", "rahmat"], ["Iltimos", "iltimos"], ["Ha", "ha"], ["Yoʻq", "yok"], ["Qancha turadi?", "kança turadi"], ["Yordam bering!", "yordam bering"]],
  ky: ["Kırgızca", "ky-KG", ["Саламатсызбы", "salamatsızbı"], ["Рахмат", "rahmat"], ["Суранам", "suranam"], ["Ооба", "ooba"], ["Жок", "cok"], ["Канча турат?", "kança turat"], ["Жардам бергиле!", "cardam bergile"]],
  si: ["Seylanca", "si-LK", ["ආයුබෝවන්", "ayubovan"], ["ස්තූතියි", "istutiyi"], ["කරුණාකර", "karunakara"], ["ඔව්", "ov"], ["නැහැ", "neha"], ["කීයද?", "kiyada"], ["උදව් කරන්න!", "udav karanna"]],
  th: ["Tayca", "th-TH", ["สวัสดี", "savatdi"], ["ขอบคุณ", "kop kun"], ["กรุณา", "karuna"], ["ใช่", "çay"], ["ไม่", "may"], ["เท่าไหร่", "tao ray"], ["ช่วยด้วย!", "çuay duay"]],
  ms: ["Malayca", "ms-MY", ["Helo", "helo"], ["Terima kasih", "terima kasih"], ["Tolong", "tolong"], ["Ya", "ya"], ["Tidak", "tidak"], ["Berapa harganya?", "berapa hargan-ya"], ["Tolong!", "tolong"]],
  id: ["Endonezce", "id-ID", ["Halo", "halo"], ["Terima kasih", "terima kasih"], ["Tolong", "tolong"], ["Ya", "ya"], ["Tidak", "tidak"], ["Berapa harganya?", "berapa hargan-ya"], ["Tolong!", "tolong"]],
  vi: ["Vietnamca", "vi-VN", ["Xin chào", "sin çao"], ["Cảm ơn", "kam ın"], ["Làm ơn", "lam ın"], ["Vâng", "vıng"], ["Không", "khom"], ["Bao nhiêu tiền?", "bao niyu tiyen"], ["Cứu với!", "kıu voy"]],
  km: ["Kmerce", "km-KH", ["សួស្តី", "suosdey"], ["អរគុណ", "orkun"], ["សូម", "som"], ["បាទ / ចាស", "bat, kadın söylerse çaa"], ["ទេ", "tee"], ["ថ្លៃប៉ុន្មាន?", "tlay ponman"], ["ជួយផង!", "çuy pong"]],
  fil: ["Filipince", "fil-PH", ["Kumusta", "kumusta"], ["Salamat", "salamat"], ["Paki", "paki"], ["Oo", "o-o"], ["Hindi", "hindi"], ["Magkano?", "magkano"], ["Saklolo!", "saklolo"]],
  ja: ["Japonca", "ja-JP", ["こんにちは", "konniçiva"], ["ありがとうございます", "arigatoo gozaymas"], ["お願いします", "onegay şimas"], ["はい", "hay"], ["いいえ", "iie"], ["いくらですか？", "ikura des ka"], ["助けて！", "taskete"]],
  ko: ["Korece", "ko-KR", ["안녕하세요", "annyonghaseyo"], ["감사합니다", "kamsahamnida"], ["부탁합니다", "putakhamnida"], ["네", "ne"], ["아니요", "aniyo"], ["얼마예요?", "olmayeyo"], ["도와주세요!", "tovacuseyo"]],
  zh: ["Çince", "zh-CN", ["你好", "ni hao"], ["谢谢", "şiye şiye"], ["请", "çing"], ["是", "şı"], ["不是", "bu şı"], ["多少钱？", "duo şao çiyen"], ["救命！", "ciyu ming"]],
  mn: ["Moğolca", "mn-MN", ["Сайн байна уу", "sayn bayn uu"], ["Баярлалаа", "bayarlalaa"], ["Гуйя", "guyya"], ["Тийм", "tiym"], ["Үгүй", "ügüy"], ["Ямар үнэтэй вэ?", "yamar ünetey ve"], ["Туслаарай!", "tuslaaray"]],
  sw: ["Svahili", "sw-KE", ["Jambo", "cambo"], ["Asante", "asante"], ["Tafadhali", "tafazali"], ["Ndiyo", "ndiyo"], ["Hapana", "hapana"], ["Bei gani?", "bey gani"], ["Msaada!", "msaada"]],
  ne: ["Nepalce", "ne-NP", ["नमस्ते", "namaste"], ["धन्यवाद", "danyabad"], ["कृपया", "kripaya"], ["हो", "ho"], ["होइन", "hoyna"], ["कति हो?", "kati ho"], ["मद्दत गर्नुहोस्!", "maddat garnuhos"]]
};
if (typeof module !== "undefined") module.exports = { ACIL, PRIZ, DUSUK_VOLT, DIL, SOZ, SOZ_AD };
