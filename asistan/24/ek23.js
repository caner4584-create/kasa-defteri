"use strict";
/* Tatlı Asistan — arayüz 23. Üst yarı saf (sinama/ek23.js sınar): "siler misin, yazsana" gibi rica sonları ve yanlış anlaşılan günlük sözler
   bilinen söze çevrilir. Alt yarı: yardımda arama ve "Anlamadığım sözler" (K.anlamadi). */
const E23RICA = { "aç": "aç", "çal": "çal", "yaz": "yaz", "ekle": "ekle", "sil": "sil", "kaldır": "kaldır", "çıkar": "çıkar", "kapat": "kapat", "kes": "kapat", "durdur": "durdur", "sor": "sor", "söyle": "söyle", "anlat": "anlat", "sustur": "sustur", "temizle": "temizle", "boşalt": "boşalt", "oku": "oku", "göster": "göster", "kur": "kur", "koy": "koy", "kıs": "kıs", "iptal ed": "iptal et" };
const E23SON = /(^|\s)(aç|çal|yaz|ekle|sil|kaldır|çıkar|kapat|kes|durdur|sor|söyle|anlat|sustur|temizle|boşalt|oku|göster|kur|koy|kıs|iptal ed)(?:(?:[aıiuü]?r|er)\s*m[ıiuü]s[ıiuü]n(?:[ıiuü]z)?|s[ae]n[ae]|y?[ıiuü]ver(?:s[ae]n[ae])?)\s*[?.!]*\s*$/i;
const E23IL = "adana|adiyaman|afyon|afyonkarahisar|agri|aksaray|amasya|ankara|antalya|ardahan|artvin|aydin|balikesir|bartin|batman|bayburt|bilecik|bingol|bitlis|bolu|burdur|bursa|canakkale|cankiri|corum|denizli|diyarbakir|duzce|edirne|elazig|erzincan|erzurum|eskisehir|gaziantep|antep|giresun|gumushane|hakkari|hatay|igdir|isparta|istanbul|izmir|kahramanmaras|maras|karabuk|karaman|kars|kastamonu|kayseri|kirikkale|kirklareli|kirsehir|kilis|kocaeli|konya|kutahya|malatya|manisa|mardin|mersin|mugla|mus|nevsehir|nigde|ordu|osmaniye|rize|sakarya|samsun|sanliurfa|urfa|siirt|sinop|sivas|sirnak|tekirdag|tokat|trabzon|tunceli|usak|van|yalova|yozgat|zonguldak";
const E23TK = "besiktas|galatasaray|fenerbahce|trabzonspor|fener|cimbom|bjk|gs|fb|ts", E23AY = "ocag|subat|mart|nisan|mayis|haziran|temmuz|agustos|eylul|ekim|kasim|aralig";
const E23GUN = "((?:bugun|yarin|dun|bu aksam|bu hafta|hafta sonu) )?";
/** [kalıp, karşılık]: karşılık söz ya da (a, A) → söz | {is} | null. A(n): n. ayracın yazılan biçimi. */
const E23L = [
  [/^ hatirlatma(?:lar)? listem? $/, "hatırlatmalarım neler"], [/^ (?:kurulu )?alarm(?:im|lar|larim)? (?:kurulu mu|var mi|acik mi)(?: kurulu)? $|^ kurulu alarm(?:im)? var mi $/, () => ({ is: "alarmNe" })],
  [/^ ((?!yarin |bugun |benim |senin |onun |bizim )\S+(?: \S+)?) icin (\d+) (dakika|dk|saniye) $/, (a, A) => `${a[2]} ${a[3] === "dk" ? "dakika" : a[3]}lik ${A(1)} sayacı kur`], [/^ yarim saat (?:say|tut|geri say) $/, "30 dakika say"],
  [new RegExp("^ (" + E23IL + ") (?:cok )?(?:sicak|soguk|yagmurlu|karli|ruzgarli|gunesli|serin) m[iu](?: bugun)? $"), (a, A) => A(1) + "'da hava nasıl"],
  [/^ (\d[\d.,]* (?:dolar|euro|avro|sterlin|gram altin)) ne (?:ediyor|eder|yapar|yapiyor|tutar) $/, (a, A) => A(1) + " kaç lira"], [/^ (\d+) (?:tane|adet) (\d[\d.,]*) (?:lira|tl)(?:lik|dan)? (?:kac|ne)(?: lira| para| kadar)? (?:eder|yapar|tutar) $/, a => `${a[1]} çarpı ${a[2]}`], [/^ (\d[\d.,]*) arti yuzde (\d[\d.,]*)(?: kac(?: eder)?)? $/, a => `${a[1]}'e yüzde ${a[2]} ekle`],
  [/^ (?:unutma(?:ma|yay)?\S* (?:icin|diye)) (?:bunu |sunu )?(?:yaz|not al|kaydet) (.+) $/, (a, A) => "not al " + A(1)], [/^ not (?:alir|eder|yazar|duser) misin(?:iz)? (.+) $/, (a, A) => "not al " + A(1)], [/^ not(?:larim|larimda|umda)(?: \S+m?da)? (.+) (?:geciyor mu|yaziyor mu) $/, (a, A) => `notlarımda ${A(1)} ara`],
  [/^ (?:(bugun|dun) )?(\d[\d.,]*) (?:lira|tl) (?:lik )?(\S+(?: \S+)?) (?:ictim|yedim|ictik|yedik) $/, (a, A) => `${a[1] === "dun" ? "dün " : ""}${A(3)} ${a[2]} lira harcadım`],
  [new RegExp("^ " + E23GUN + "(" + E23TK + ") " + E23GUN + "(?:kiminle|kimle|kime karsi) (?:oynuyor|oynayacak|oynar|maci var) $"), (a, A) => A(2) + " maçı ne zaman"], [new RegExp("^ " + E23GUN + "(" + E23TK + ") " + E23GUN + "kac kac (?:yendi|bitti|kaldi|yenildi|berabere)(?: kaldi)? $"), (a, A) => A(2) + " maçı kaç kaç bitti"],
  [/^ (sabah|ogle|ikindi|aksam|yatsi) ezani(?:na (?:kac (?:saat|dakika)|ne kadar) (?:var|kaldi)(?: daha)?| okundu mu) $/, (a, A) => A(1) + " ezanı kaçta"],
  [/^ devam et(?:tir)? (?:muzig\S*|muzik|sarkiya|sarkiyi) $/, "müziğe devam et"], [/^ biraz (kis|ac|yukselt) (?:sunu|bunu|sesini) $/, a => a[1] === "kis" ? "sesi kıs" : "sesi aç"],
  [/^ (\S+(?: \S+)?) (?:e|a|ye|ya) (?:kac|ne kadar) (?:kilometre|km)(?: var| kaldi)? $/, (a, A) => A(1) + "'e nasıl giderim"],
  [/^ (?:arabayi |arabami |araci )?(?:(?:buraya|suraya|nereye) )?(?:arabayi |arabami )?park (?:ettim|etmistim|ettik) $|^ (?:arabami|arabayi) nereye (?:park et|birak|koy)\S+ $|^ park yer\S+ (?:kaydet|isaretle) $/, () => ({ is: "park" })],
  [/^ ([a-z]+(?: [a-z]+)?) saati (?:kac|nedir)(?: su an| simdi)? $/, (a, A) => A(1) + "'da saat kaç", "dsaat"],
  [/^ (?:bana )?(?:bir |1 )?(fikra|saka|espri) patlat(?: bana)? $/, "fıkra anlat"], [/^ (?:bana )?(?:bir |1 )?(?:tane )?(bilmece|fikra|atasozu|tekerleme) (sor|soyle|anlat) $/, a => ({ bilmece: "Bilmece sor", fikra: "Fıkra anlat", atasozu: "Atasözü söyle", tekerleme: "Tekerleme söyle" }[a[1]])],
  [/^ (?:bana )?(?:ilginc|guzel|degisik|farkli|hos) (?:bir |1 )?(?:sey|seyler|soz)(?: daha)? (?:soyle|anlat) $/, "atasözü söyle"],
  [/^ (?:ellerine|ellerinize|agzina) saglik $/, "teşekkürler"], [/^ (?:bana )?(?:ne(?:ler)? yapabildigini (?:goster|anlat|soyle)|(?:bir |1 )?ornek(?:ler)? (?:ver|goster|soyle)) $/, "neler yapabilirsin"], [/^ (?:sen )?(?:benim |ben )?hakkimda ne(?:ler)? biliyorsun $|^ beni taniyor musun $/, "aklında ne var"],
  [/^ ((?:.* )?(?:filtre\S*|kombi\S*|klima\S*|lastik\S*|yag\S*|aku\S*|tup\S*|perde\S*|hali\S*|cam\S*|araba\S*|ampul\S*|pil\S*)(?: \S+)?) en son ne zaman (degisti|yapildi|bakildi|yikandi|temizlendi) $/, a => ({ is: "defterSor", m: a[1] + " " + { degisti: "degistirdim", yapildi: "yaptim", bakildi: "baktim", yikandi: "yikadim", temizlendi: "temizledim" }[a[2]] })],
  [/^ (.+?) (?:da|de) (?:ekle|yaz) (?:alisveris )?liste(?:ye|me|mize) $|^ (?:alisveris )?liste(?:ye|me|mize) (.+?) (?:da|de) (?:ekle|yaz) $/, (a, A) => `listeye ${A(a[1] ? 1 : 2)} ekle`], [/^ (\S+(?: \S+)?) (?:almayi|almami) (?:alisveris )?liste(?:ye|me|mize) (?:ekle|yaz) $/, (a, A) => `listeye ${A(1)} ekle`], [/^ (.+?) (?:aldim|aldik) liste(?:den|mden) (?:sil|cikar|kaldir) $/, (a, A) => `listeden ${A(1)} sil`],
  [new RegExp("^ ((\\d{1,2}) (" + E23AY.replace("ocag", "ocak").replace("aralig", "aralik") + ")(?: ?(?:da|de|ta|te))?) (?:ne(?:ler)?|kac) (?:harcadim|harcadik|harcamisim) $"), (a, A) => A(1) + " ne kadar harcadım"], [/^ (?:(?:bu ay )?gecen aya gore|gecen aya gore bu ay) (?:cok mu |fazla mi |az mi |daha (?:cok|az|fazla) (?:mi|mu) |ne kadar )(?:harcadim|harcadik|harcamisim) $/, "bu ay ne kadar harcadım"],
  [/^ (?:bana )?(?:bir|1) radyo (?:ac|cal) $/, "radyoyu aç"], [/^ (?:bana )?(sakin|hafif|hareketli|neseli|romantik|huzunlu|eski|duygusal|slow|oynak)(?: bir| 1)? (?:muzik|sarki|parca)(?:ler|lar)? (?:ac|cal) $/, (a, A) => ({ is: "radyo", ad: A(1) })], [/^ (?:bana )?(\S+ \S+?)(?: (?:ten|tan|den|dan))(?: bir| 1)? (?:sey|seyler|sarki|parca) (?:cal|ac) $/, (a, A) => ({ is: "muzik", ad: A(1) })]
];
/** Emirle başlayıp içerik taşıyan söz (not al …, Ali'ye yaz …): sondaki "yazar mısın" içeriğin parçasıdır, dokunulmaz. */
const E23ICERIK = /^ (?:not (?:al|et)|(?:\S+ ){1,4}(?:at|yaz|gonder)) \S+ \S/;
/** Söz başka bir söze ya da işe çevrilir; ilgisizse null. */
function ek23Coz(q, metin, simdi) {
  let m = E23ICERIK.test(q) ? null : E23SON.exec(metin.toLocaleLowerCase("tr")); if (m) { const f = E23RICA[m[2]], b = metin.slice(0, m.index).trim(); if (b || !/^(?:söyle|sor|anlat|aç|yaz|ekle|oku|göster|kur|koy|kıs)$/.test(f)) return (b + " " + f).trim(); }
  if ((m = new RegExp("(?:^| )(" + E23AY + ")(?:in|un) (\\d{1,2})(?: |$)").exec(q)) && / (?:hatirlat\S*|alarm|kac gun|hangi gun)/.test(q)) { const x = new Soz(metin), g = x.al(new RegExp(" (" + E23AY + ")(?:in|un) (\\d{1,2})(?: ?(?:sinda|sinde|inda|inde|unda|unde|nda|nde|da|de|si|su|i|u))?(?= )")); if (g) return `${g[2]} ${{ ocag: "ocak", subat: "şubat", mayis: "mayıs", agustos: "ağustos", eylul: "eylül", kasim: "kasım", aralig: "aralık" }[g[1]] || g[1]} ${x.metin}`; }
  if (/^ (?:her yil|her sene) .* hatirlat\S* $/.test(q)) { const s = new Soz(metin); s.al(/ (?:her yil|her sene)(?= )/); const g = s.al(new RegExp(" (\\d{1,2}) (" + ZAY.join("|") + ")(?: ?(?:da|de|ta|te))?(?= )")); s.al(/ hatirlat\S*(?= )/); s.al(/ (?:bana|beni)(?= )/); const st = s.al(/ (?:(?:sabah|aksam|gece|oglen) )?(?:saat \d{1,2}(?:[ .:]\d{2})?(?: ?(?:da|de|ta|te|e|a|i|u))?|\d{1,2}(?:[.:]\d{2})? ?(?:da|de|ta|te))(?= )/); const n = g && Number(g[1]), a = g && ZAY.indexOf(g[2]), ad = g && hatirMetni(s.metin); if (ad && new Date(2024, a, n).getMonth() === a && n > 0) return Object.assign({ is: "ozelGun", ad, g: n, a, y: 0, yeni: 1 }, st ? { saat: 1 } : {}); }
  for (const [r, y, ne] of E23L) { const a = r.exec(q); if (!a) continue; const x = typeof y === "string" ? y : y(a, n => sozAsli(metin, a[n] || "")); if (!x || typeof x !== "string") { if (x) return x; continue; } if (ne) { const k = ek23Ic(x, simdi); if (k.is === ne) return k; continue; } return x; }
  return null;
}
const ek23Ic = (x, simdi) => { const e = komutCoz.e23; komutCoz.e23 = true; try { return komutCoz(x, simdi); } finally { komutCoz.e23 = e; } };
if (typeof module !== "undefined") module.exports = { ek23Coz, ek23Ic };

// ---- yardımda arama ve anlamadığı sözler (K.anlamadi: [{m, z}], yeni önce, en çok 20; yalnız telefonda) ------------------------------------
const e23Dizi = () => Array.isArray(K.anlamadi) ? K.anlamadi : K.anlamadi = [];
const e23Onar = () => { K.anlamadi = e23Dizi().filter(x => x && typeof x.m === "string" && x.m.trim()).slice(0, 20); };
/** Anlaşılmayan sözü saklar. Geçmiş tutma kapalıysa saklamaz. */
function anlamadiEkle(m) { m = String(m || "").trim(); if (!m || m.length > 120 || K.gecmisTut === false) return; const s = ogrSade(m); K.anlamadi = [{ m, z: Date.now() }].concat(e23Dizi().filter(x => ogrSade(x.m) !== s)).slice(0, 20); kaydet(); }
/** Hâlâ anlaşılmayanlar: sonradan öğretilen ya da yeni sürümde anlaşılan söz listede görünmez. */
const anlamadiklari = () => e23Dizi().filter(x => !ozelBul(x.m) && !ogrenBul(x.m) && komutCoz(x.m, Date.now()).is === "bilinmiyor");
/** Örneklerde arama: konu adı ya da cümle. Bütün sözcükler tutmazsa en yakın cümleler gelir. */
function ornekAra(m) {
  const ay = t => zSade(t).split(/[^a-z0-9]+/).filter(Boolean), w = ay(m), tut = t => { const v = ay(t); return w.every(x => v.some(y => y.startsWith(x) || x.length > 3 && y.length > 3 && ekliMi(x, y) >= 2)); }; if (!w.length) return null;
  const l = ORNEK.map(o => [o[0], o[1], tut(o[0]) ? o[2] : o[2].filter(tut)]).filter(o => o[2].length); if (l.length) return { l }; const yk = t => { const v = ay(t); return w.every(x => x.length > 3 && v.some(y => [-1, 0, 1].some(f => harfFarki(x, y.slice(0, x.length + f)) <= 1))); }, T = ORNEK.reduce((a, o) => a.concat(yk(o[0]) ? o[2] : o[2].filter(yk)), []), y = T.length ? T.slice(0, 12) : oneriBul(m, ORNEK.reduce((a, o) => a.concat(o[2]), []), 5); return { l: [], y };
}
function yardimGovde() {
  const a = ornekAra(S.yardS || ""), d = l => l.map(ornekD).join("");
  if (a) return a.l.length ? a.l.map(o => `<div class="orn"><b>${ik(o[1])}${o[0]}</b>${d(o[2])}</div>`).join("") : a.y.length ? `<div class="orn"><b>${ik("yildiz")}Buna yakın olanlar</b>${d(a.y)}</div>` : bos("ara", "Örnek bulunamadı", "Başka bir sözcük yaz: müzik, para, hava, liste.");
  const l = anlamadiklari(); return (l.length ? `<div class="grp">${satir("anlamadiac", "kalem", "Anlamadığım sözler", l.length + " söz. Ne demek istediğini göster")}</div>` : "") + ornekH();
}
const anlamadiP = { ciz: () => { const l = anlamadiklari(); return `${ust("Anlamadığım sözler", l.length ? yuv("anlamadisil", "cop", "Hepsini sil") : "")}<p class="not" style="padding-top:0">Söyleyip de yanıt alamadıkların. Yalnız bu telefonda durur. Öğretirsen bir daha sormam.</p>${l.length ? l.map(x => { const o = oneriBul(x.m, oneriAday(), 2); return `<div class="grp e23a"><div class="sat"><span><b>“${kac(x.m)}”</b><small>${kac(zYaz(x.z))}</small></span>${yuv("anlamadibir", "cop", x.m + " sil", `data-v="${kac(x.m)}"`)}</div><div class="orn">${o.length ? `<b>Bunu mu demek istedin?</b>${o.map(ornekD).join("")}` : ""}<button class="e23o" data-a="ogretac" data-v="${kac(x.m)}">Ben öğreteyim</button></div></div>`; }).join("") : bos("kalem", "Burada bir şey yok", K.gecmisTut === false ? "Geçmiş tutma Ayarlar'da kapalı olduğu için saklamıyorum." : "Anlamadığım bir söz olursa öneriyle birlikte burada çıkar.")}`; } };
const e23Sil = (f, yazi) => { const e = K.anlamadi; K.anlamadi = f(e23Dizi()); kaydet(); ciz(); serit(yazi, "Geri al", () => { K.anlamadi = e.concat(e23Dizi().filter(x => !e.includes(x))).slice(0, 20); kaydet(); ciz(); }); };
const EK23_TIK = { anlamadiac: () => sayfaAc("anlamadi"), anlamadisil: () => e23Sil(() => [], "Hepsi silindi"), anlamadibir: d => e23Sil(l => l.filter(x => x.m !== d.v), "Silindi") };
const EK23_GIRDI = { yd_ara: x => { S.yardS = x.value; const e = $("#yd_g"); if (e) e.innerHTML = yardimGovde(); } };
/** "geri al": son yanıtın "Geri al" düğmesine basar; düğme yoksa bir şey yapılmadığını söyler. */
function e23GeriAl(m) {
  if (!/^ (?:bunu |onu |sunu |son isi |islemi )?geri al(?:ir misin|sana)? $/.test(new Soz(sozDuzelt(m)).q)) return false; const l = S.m.filter(x => !x.b), y = l[l.length - 1], d = y && y.d.find(x => x[1] === "Geri al"), n = S.m.length;
  if (!d || !EYLEM[d[0]]) { de("Geri alacak bir şey bulamadım."); return true; } EYLEM[d[0]]({ a: d[0], v: d[2] === undefined ? "" : String(d[2]) }); if (S.m.length === n) de("Geri aldım."); return true;
}
