"use strict";
/* Söylenen cümleyi işe çevirir: komutCoz(metin, simdi) → {is, …}. Saf; ekran, ağ ve telefon işi yok (uyg.js yapar). Sınaması sinama/komut.js. */
const kEk = s => s.replace(/\s+/g, " ").trim();
/** Ekli sözcük bir ada uyuyor mu: "markete"~"market", "migrosta"~"migros", "yemeğe"~"yemek". 0–3 puan. */
function ekliMi(soz, ad) {
  if (!soz || !ad) return 0; if (soz === ad) return 3; if (ad.length < 3) return 0;
  if (soz.startsWith(ad) && soz.length - ad.length <= 6) return 2;
  const k = ad.slice(0, -1); if (ad.length >= 4 && soz.startsWith(k) && soz.length - ad.length <= 5 && /[kptc]$/.test(ad) && /^[gbdc]/.test(soz.slice(k.length))) return 2;
  if (ad.length >= 5 && soz.length >= 4 && ad.startsWith(soz)) return 1; return 0;
}
/** Cümlenin içinde geçen adı bulur (kişi, kategori, yer, uygulama). l: [{ad,…}]. Dönen {o, i, n, puan} (i: sözcük sırası, n: kaç sözcük) ya da null. */
function adBul(metin, l) {
  const w = zSade(metin).split(/[^a-z0-9]+/).filter(Boolean); let en = null;
  for (const o of l) { const a = zSade(o.ad).split(/[^a-z0-9]+/).filter(x => x.length > 1 || /\d/.test(x)); if (!a.length) continue;
    for (let i = 0; i < w.length; i++) { let n = 0, p = 0; while (n < a.length && i + n < w.length) { const e = ekliMi(w[i + n], a[n]); if (!e || (e < 3 && n < a.length - 1 && w[i + n + 1] && ekliMi(w[i + n + 1], a[n + 1]) && e < 2)) break; p += e; n++; }
      if (!n) continue; const tam = n === a.length, bir = w.slice(i, i + a.length).join("") === a.join(""), puan = p * 10 + (tam ? 15 : 0) + (bir ? 5 : 0) - (a.length - n) * 6 - i * 0.1 + n; if (!en || puan > en.puan) en = { o, i, n, puan, tam }; } }
  return en;
}
/* Kişi adına gelen ekler: aramada -i ("Berk'i"), mesajda -e ("Berk'e"). Bunun dışındaki fazlalık başka bir addır ("Berkay"). */
const HAL = { ara: /^(?:y?[iu]|n[iu]|m[iu]?|[iu]m[iu]?)$/, mesaj: /^(?:y?[ea]|n[ea]|m[ea]|[iu]m[ea]?)$/ }, EKS = /^(?:e|a|ye|ya|i|u|yi|yu|ne|na|nin|in|un|nun)$/;
/** "Ahmet'e yoldayım" → {l: uyan kişiler, kalan metin, kesin}. kesin değilse kişi yalnız benziyor, sorulmadan aranmaz. */
function kisiAyir(metin, l, hal) {
  const w = kEk(metin).split(" "), q = w.map(zSade), ek = x => hal ? HAL[hal].test(x) : HAL.ara.test(x) || HAL.mesaj.test(x); let en = 0, k = [];
  for (const o of l) { const a = zSade(o.ad).split(/[^a-z0-9]+/).filter(Boolean); let b = 0;
    for (let st = 0; st < a.length; st++) { let n = 0; while (st + n < a.length && n < q.length) { if (q[n] === a[st + n]) { n++; continue; } if (q[n].startsWith(a[st + n]) && a[st + n].length > 1 && ek(q[n].slice(a[st + n].length)) && !EKS.test(q[n + 1] || "")) n++; break; } if (n > b) b = n; }
    if (b && b >= en) { if (b > en) k = []; en = b; k.push({ o, tam: b === a.length }); } }
  if (k.length) { const t = k.filter(x => x.tam); let j = en; if (EKS.test(q[j] || "")) j++; const kalan = w.slice(j).join(" "); return { l: (t.length ? t : k).map(x => x.o), kalan, kesin: hal !== "ara" || !kalan }; }
  const b = adBul(w.slice(0, 3).join(" "), l); if (!b || b.i !== 0 || b.puan < 15) return null; let j = b.n; if (EKS.test(q[j] || "")) j++; return { l: [b.o], kalan: w.slice(j).join(" "), kesin: false };
}
/** "aramayı" → "ara", "ödemeyi" → "öde", "toplantıyı" → "toplantı". */
function hatirMetni(s) {
  s = kEk(s).replace(/^(bana|beni|lütfen|ve|da|de|bir|şunu|şu)\s+/i, "").replace(/\s+(diye|bana|lütfen|için|konusunda)$/i, "").replace(/^(bana|beni)\s+/i, "");
  s = s.replace(/(\S) (y?[iıuü])(?= |$)/g, "$1'$2"); // "Ahmet i" → "Ahmet'i"
  const w = s.split(" "); let x = w[w.length - 1] || ""; const q = zSade(x);
  if (/m[ae]yi$/.test(q) && x.length > 5) x = x.slice(0, -4); else if (/m[ae]m$/.test(zSade(w[w.length - 2] || "")) && /^gerektigini$/.test(q)) { w.pop(); x = w[w.length - 1].slice(0, -3); } else if (/m[ae]m$/.test(q) && x.length > 5 && /^(hatirlat|lazim)?$/.test("")) x = x.slice(0, -3);
  else if (/[aeiou]y[iu]$/.test(q) && x.length > 5) x = x.slice(0, -2);
  w[w.length - 1] = x; s = w.join(" "); return s ? s.charAt(0).toLocaleUpperCase("tr") + s.slice(1) : "";
}
const KAY = "(ocak|subat|mart|nisan|mayis|haziran|temmuz|agustos|eylul|ekim|kasim|aralik)";
/** Geçmişe bakan dönem: {b, s, ad}. Bulunamazsa bu ay. */
function donemAl(s, simdi) {
  const d = new Date(simdi), G = n => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime(), A = n => new Date(d.getFullYear(), d.getMonth() + n, 1).getTime(), hb = -((d.getDay() + 6) % 7); let m;
  if (s.al(/ (?:evvelsi|onceki) gun(?:ku)?(?= )/)) return { b: G(-2), s: G(-1), ad: "evvelsi gün" };
  if (s.al(/ dun(?:ku)?(?= )/)) return { b: G(-1), s: G(0), ad: "dün" }; if (s.al(/ bugun(?:ku)?(?= )/)) return { b: G(0), s: G(1), ad: "bugün" };
  if (s.al(/ (?:gecen|onceki) hafta(?:ki)?(?= )/)) return { b: G(hb - 7), s: G(hb), ad: "geçen hafta" }; if (s.al(/ bu hafta(?:ki)?(?= )/)) return { b: G(hb), s: G(hb + 7), ad: "bu hafta" };
  if (s.al(/ (?:gecen|onceki) ay(?:ki)?(?= )/)) return { b: A(-1), s: A(0), ad: "geçen ay" };
  if ((m = s.al(new RegExp(" (gecen|onceki|bu) (?:yil|sene) " + KAY + "(?: ?(?:da|de|ta|te))?(?: ayi(?:nda|n)?)?(?= )")))) { const y = d.getFullYear() - (m[1] === "bu" ? 0 : 1), a = ZAY.indexOf(m[2]); return { b: new Date(y, a, 1).getTime(), s: new Date(y, a + 1, 1).getTime(), ad: y + " " + new Date(y, a, 1).toLocaleDateString("tr-TR", { month: "long" }) + " ayında" }; }
  if (s.al(/ (?:gecen|onceki) (?:yil|sene)(?:ki)?(?= )/)) return { b: new Date(d.getFullYear() - 1, 0, 1).getTime(), s: new Date(d.getFullYear(), 0, 1).getTime(), ad: "geçen yıl", yil: true }; if (s.al(/ bu (?:yil|sene)(?:ki)?(?= )/)) return { b: new Date(d.getFullYear(), 0, 1).getTime(), s: new Date(d.getFullYear() + 1, 0, 1).getTime(), ad: "bu yıl" };
  if ((m = s.al(/ son (\d{1,3}) (gun|hafta|ay)(?:de|da|luk|lik)?(?= )/))) { const n = Number(m[1]); return m[2] === "ay" ? { b: new Date(d.getFullYear(), d.getMonth() - n, d.getDate()).getTime(), s: G(1), ad: "son " + n + " ayda" } : { b: G(1 - n * (m[2] === "hafta" ? 7 : 1)), s: G(1), ad: "son " + n + (m[2] === "hafta" ? " haftada" : " günde") }; }
  if (s.al(/ son (?:bir )?(?:hafta)(?:da)?(?= )/)) return { b: G(-6), s: G(1), ad: "son 7 günde" };
  if ((m = s.al(new RegExp(" (\\d{1,2}) " + KAY + "(?: ?(?:da|de|ta|te|dan|den|tan|ten|gunu|gununde|(?:in|un)da|(?:in|un)dan))?( beri| itibaren| sonra(?:sinda|si)?)?(?= )")))) {
    const a = ZAY.indexOf(m[2]), n = Number(m[1]); let y = d.getFullYear(), g = new Date(y, a, n); if (g.getTime() > simdi) g = new Date(--y, a, n);
    if (g.getDate() === n) { const ad = g.toLocaleDateString("tr-TR", { day: "numeric", month: "long" }); return m[3] ? { b: g.getTime(), s: G(1), ad: ad + (m[1] && " gününden beri") } : { b: g.getTime(), s: new Date(y, a, n + 1).getTime(), ad: ad + " günü" }; }
  }
  if ((m = s.al(/ (?:bu )?ayin (\d{1,2})(?: (?:i|u|si|su)?(?:nde|nda|inde|unda|unde|sinde|sinda))?(?= )/))) { for (let i = 0; i < 4; i++) { const g = new Date(d.getFullYear(), d.getMonth() - i, Number(m[1])); if (g.getDate() === Number(m[1]) && g.getTime() <= simdi) return { b: g.getTime(), s: new Date(g.getFullYear(), g.getMonth(), g.getDate() + 1).getTime(), ad: g.toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) + " günü" }; } }
  if ((m = s.al(new RegExp(" " + KAY + "(?:da|de|ta|te)?(?: (?:da|de|ta|te))?(?: ayi(?:nda|n)?)?(?= )")))) { const a = ZAY.indexOf(m[1]); let y = d.getFullYear(); if (a > d.getMonth()) y--; const ad = new Date(y, a, 1).toLocaleDateString("tr-TR", { month: "long" }); return { b: new Date(y, a, 1).getTime(), s: new Date(y, a + 1, 1).getTime(), ad: ad + " ayında" }; }
  s.al(/ bu ay(?:ki)?(?= )/); return { b: A(0), s: A(1), ad: "bu ay", ay: true };
}
// ---- hesap ------------------------------------------------------------------------------------------------------------------
/** "25 kere 4", "1200 ün yüzde 20 si", "150 artı 30 eksi 5" → {n, yaz} ya da null. */
function hesapla(metin) {
  let q = " " + zSade(new Soz(metin).metin) + " ", m; const N = "(\\d[\\d.]*(?:,\\d+)?)", s = x => Number(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(x) || x.includes(",") ? x.replace(/\./g, "").replace(",", ".") : x), Y = n => n.toLocaleString("tr-TR", { maximumFractionDigits: 6 });
  q = q.replace(/ (?:tl|lira|kac eder|liraya|liranin|liradan|kac yapar|kac|eder mi|eder|yapar|ne kadar|nedir|hesapla|topla|sonucu|esittir|kactir|ne eder|ne yapar|(?:toplama|carpma|bolme|cikarma|hesap|islem) yap)(?= )/g, "").replace(/ virgul (?=\d)/g, ",");
  if ((m = new RegExp("^ " + N + "(?: (?:in|un|nin|nun|si|su))? yuzde " + N + "(?: (?:i|u|si|su|ini|unu|sini|sunu))? $").exec(q))) return { n: s(m[1]) * s(m[2]) / 100, yaz: Y(s(m[1])) + " × %" + Y(s(m[2])) };
  if ((m = new RegExp("^ " + N + "(?: (?:e|a|ye|ya))? yuzde " + N + " (zam|ekle|arti|kdv ekle|kdv|fazlasi|indirim|iskonto|dus|cikar|eksi|eksigi)(?: yap(?:ilirsa|arsam)?)? $").exec(q))) { const e = /indirim|iskonto|dus|cikar|eksi/.test(m[3]); return { n: s(m[1]) * (1 + (e ? -1 : 1) * s(m[2]) / 100), yaz: Y(s(m[1])) + (e ? " − %" : " + %") + Y(s(m[2])) }; }
  if ((m = new RegExp("^ (?:karekok|kare kok|kok)(?: u)? " + N + "(?: (?:in|un|nin|nun))? $").exec(q) || new RegExp("^ " + N + "(?: (?:in|un|nin|nun|un))? (?:karekoku|kare koku|koku) $").exec(q))) return s(m[1]) < 0 ? null : { n: Math.sqrt(s(m[1])), yaz: "√" + Y(s(m[1])) };
  if ((m = new RegExp("^ " + N + "(?: (?:in|un|nin|nun))? (karesi|kupu) $").exec(q))) return { n: Math.pow(s(m[1]), m[2] === "kupu" ? 3 : 2), yaz: Y(s(m[1])) + (m[2] === "kupu" ? "³" : "²") };
  if ((m = new RegExp("^ " + N + " " + N + "(?: (?:in|un|nin|nun))? yuzde(?: si)? $").exec(q.replace(/ yuzde kaci(?:dir)? /, " yuzde "))) && / yuzde kaci/.test(" " + zSade(new Soz(metin).metin) + " ") && s(m[2])) return { n: s(m[1]) / s(m[2]) * 100, yaz: Y(s(m[1])) + " ÷ " + Y(s(m[2])) + " × 100", yuzde: true };
  if ((m = new RegExp("^ yuzde " + N + " (indirim|iskonto|zam|kdv)[a-z]* " + N + " $").exec(q))) { const e = /indirim|iskonto/.test(m[2]); return { n: s(m[3]) * (1 + (e ? -1 : 1) * s(m[1]) / 100), yaz: Y(s(m[3])) + (e ? " − %" : " + %") + Y(s(m[1])) }; }
  q = q.replace(/ uzeri /g, " ^ ").replace(/ (?:arti|ile) /g, " + ").replace(/ eksi /g, " - ").replace(/ (?:kere|carpi|kez|x|×) /g, " * ").replace(/ (?:bolu|÷) /g, " / ").replace(/([+*/×÷^-])/g, " $1 ").replace(/×/g, "*").replace(/÷/g, "/").replace(/ x /g, " * ").replace(/\s+/g, " ").trim();
  if (!/[+*/^-]/.test(q)) return null; const t = q.split(" "); if (t.length < 3 || t.length % 2 === 0) return null; const sy = [], op = [], O = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 };
  const yap = () => { const b = sy.pop(), a = sy.pop(), o = op.pop(); sy.push(o === "+" ? a + b : o === "-" ? a - b : o === "*" ? a * b : o === "^" ? Math.pow(a, b) : a / b); };
  for (let i = 0; i < t.length; i++) { if (i % 2) { if (!O[t[i]]) return null; while (op.length && O[op[op.length - 1]] >= O[t[i]]) yap(); op.push(t[i]); } else { if (!/^\d[\d.]*(,\d+)?$/.test(t[i])) return null; sy.push(s(t[i])); } }
  while (op.length) yap(); const n = sy[0]; return { n, yaz: t.map((x, i) => i % 2 ? { "*": "×", "/": "÷", "-": "−", "+": "+", "^": "^" }[x] : Y(s(x))).join(" ") };
}
const PARA = [["dolar", "usd", "Dolar"], ["euro|avro", "eur", "Euro"], ["sterlin", "gbp", "Sterlin"], ["(?:gram )?altin", "altin", "Gram altın"], ["ons", "xau", "Ons altın"], ["bitcoin", "btc", "Bitcoin"], ["ethereum", "eth", "Ethereum"], ["gumus", "gumus", "Gram gümüş"]];
// ---- arayüz 5: "yapma" denenler, konum, şarkı, internette arama ---------------------------------------------------------------
const YAPMA_KESIN = "(?:kapatma|kapama|silme|durdurma|kaldirma|susturma|gonderme|yollama|kurma|baslatma|kisma|yakma|sondurme|cikarma|degistirme|duraklatma|bitirme)", YAPMA_BELKI = "(?:acma|arama|yazma|ekleme|alma|calma|atma|etme|yapma)";
/** "feneri kapatma", "kimseyi arama": yapma denmiştir, iş yapılmaz. Not, mesaj ve hatırlatma sözünün içindeki "-ma" buraya girmez. */
function yapmaMi(q) {
  const w = q.trim().split(" "); if (w.length < 2 || w.length > 5 || / (?:kalkan\w*|reklam\w*|yaz|soyle|ilet|diye|hatirlat|animsat|nedir|nasil|ne demek) /.test(q) || /^ not (?:al|et|ekle|yaz) /.test(q)) return false;
  const son = w[w.length - 1].replace(/(?:yin|yiniz|sin|sana)$/, ""), on = w[w.length - 2]; if (new RegExp("^" + YAPMA_KESIN + "$").test(son)) return true; if (!new RegExp("^" + YAPMA_BELKI + "$").test(son)) return false;
  return /^(?:[iu]|y[iu]|n[iu]|[ae]|y[ae]|n[ae]|kimseyi|hickimseyi|not|mesaj|sms|alarm|sayac|iptal|telefon|sakin|muzik|sarki|radyo|hicbir sey|sey|bunu|sunu|onu)$/.test(on) || /(?:[^aeiou][iu]|[aeiou]y[iu]|[aeiou]n[iu]|[^aeiou][ae]|[aeiou]y[ae])$/.test(on) && on.length > 3;
}
const SARKI = "(?:sarki|turku|parca|album|sarkilar|turkuler|parcalar)(?:si|su|sini|sunu|sindan|sundan|lari|leri|larini|lerini|larindan|lerinden|yi|yu|ni|nu|i|u)?", CALFIIL = "(?:ac|cal|dinlet|dinle|oynat|soyle|baslat)(?:ar misin|er misin|sana|sene|ir misin)?";
function zorCoz(s, q, metin) {
  let m;
  if (yapmaMi(q)) return { is: "kalsin" };
  // ---- konum: "konumumu gönder", "Ayşe'ye konum at", "neredeyim"
  if (/^ (?:ben )?(?:su an(?:da)? )?(?:neredeyim|nerdeyim|konumum(?: ne| nerede| nedir| neresi)?|konumumu (?:goster|soyle|bul)|bulundugum yer(?: neresi)?|burasi neresi)(?: (?:ben|simdi|acaba))? $/.test(q)) return { is: "konum", goster: true, ham: "" };
  if (/ konum(?:umu|u|unu|umuzu|um)? /.test(q) && / (?:gonder|yolla|at|paylas|ilet)(?:ir misin|ar misin|er misin|sana|sene)?(?: lutfen)? $/.test(q) && !/ (?:ayar|servis|izn)/.test(q)) {
    const sms = / sms /.test(q); s.al(/ (?:gonder|yolla|at|paylas|ilet)(?:ir misin|ar misin|er misin|sana|sene)?(?: lutfen)? $/); s.al(/ (?:canli )?konum(?:umu|u|unu|umuzu|um)?(?= )/); let i = 0; while (i++ < 3 && s.al(/ (?:whatsapp(?:tan)?|whatsapp tan|mesaj(?: olarak| ile)?|sms(?: ile| olarak)?|benim|simdiki|su anki|bulundugum|bir)(?= )/));
    return { is: "konum", ham: kEk(s.metin), sms };
  }
  // ---- "internette … ara": içindeki söz başka komuta benzese de aramadır
  if (/^ (?:internette|internetten|google ?da|google ?dan|webde|nette) .+ (?:ara|arat|bul|bak)(?:r misin|ar misin|sana)? $/.test(q)) { s.al(/^ (?:internette|internetten|google ?da|google ?dan|webde|nette)(?= )/); s.al(/ (?:ara|arat|bul|bak)(?:r misin|ar misin|sana)? $/); return { is: "web", m: kEk(s.metin.replace(/\s(?:ı|i|u|ü|yı|yi|yu|yü)$/u, "")) }; }
  // ---- şarkı: "Tarkan şarkısı aç", "Barış Manço'dan bir şarkı çal" (uygulama adı geçiyorsa uygAraCoz bakar)
  if ((m = new RegExp(" " + SARKI + " " + CALFIIL + " $").exec(q)) && !/ (?:radyo\w*|fm|podcast\w*|zil\w*|sonraki|siradaki|onceki|baska|ayni|hatirlat\w*|liste\w*|alarm\w*|bildirim\w*|not) /.test(q) && !(typeof uygAraCoz === "function" && uygAraCoz(metin))) {
    s.al(new RegExp(" " + SARKI + " " + CALFIIL + " $")); const turku = /^ turku/.test(m[0]);
    const ad = kEk(s.metin.split(" ").filter(w => !/^(?:bana|bize|bir|biraz|su|bu|o|guzel|hareketli|eski|yeni|soyle|hadi|birkac|tane|iki|uc|dan|den|tan|ten|in|un|nin|nun|si|su|i|u|yi|yu)$/.test(zSade(w))).join(" "));
    return ad ? { is: "muzik", ad: ad + (turku ? " türküleri" : "") } : { is: "radyo", ad: turku ? "Türkü" : "" };
  }
  return null;
}
const DUR = /^ (?:bana|lutfen|hadi|haydi|sey|ya|bir|asistan|tatli asistan|hey|peki|simdi|acaba|canim|rica etsem) /;

/** "yarın 10'da toptancıyı ara": arama hemen yapılamaz, hatırlatma olur. Yalın gün ya da dilim adı ("Cuma'yı ara") kişi adı sayılır. */
function sonraAra(metin, q, simdi) {
  const g = / (?:aramam|aramamiz|telefon etmem) (?:lazim|gerek|gerekiyor|sart) $/.test(q);
  if (!g && (!/ (?:ara|arar misin|arasana|arayalim|telefon et|telefon ac) $/.test(q) || !/ (?:yarin|obur gun|haftaya|gelecek hafta|bu aksam) | gunu | \S+ (?:saat|gun|hafta) sonra | (?:dakika|dk) sonra | (?:saat|sabah|aksam|gece|ogleden sonra) \d| \d{1,2}(?:[.:]\d\d)? (?:de|da|te|ta) | bucukta /.test(q))) return null;
  const s = new Soz(metin); s.al(/ (?:aramam|aramamiz|telefon etmem) (?:lazim|gerek|gerekiyor|sart) $/) || s.al(/ (?:ara|arar misin|arasana|arayalim|telefon et|telefon ac) $/);
  const z = zamanAl(s, simdi); if (!g && (!z || z.olmaz || !(z.z > simdi + 6e4))) return null; return s.bos ? null : { is: "hatirlat", m: hatirMetni(s.metin + " ara"), z: z && !z.olmaz ? z : null };
}
/* "radyoyu kapattım", "bugün işe gittim": yapılmış işi anlatır, komut değildir. Soru ("ne zaman gittim") ve kayıt (harcama, defter) sözlerine dokunmaz. */
const GECMIS = / (?:ac|kapat|yak|sondur|kur|git|don|dinle|izle|cal|ara|gonder|at|cek|bak)(?:t|d)[iu](?:m|k|n|ler|lar)? $/, GEC_IS = ["yol", "radyo", "fener", "alarm", "ara", "muzik", "uygAc", "zaman", "mesaj", "wa", "kamera", "ac", "video", "sayac", "medya", "ses", "sesKapat", "sessiz"];
function komutCoz(metin, simdi) {
  if (!komutCoz.gec && !komutCoz.ic && GECMIS.test(" " + zSade(metin).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim() + " ")) { komutCoz.gec = true; try { const r = komutCoz(metin, simdi); return GEC_IS.includes(r.is) && !((r.is === "mesaj" || r.is === "wa") && / (?:(?:mesaj|whatsapp\S*|not|haber) (?:at|yaz|gonder|yolla|cek)|yaz|gonder) \S/.test(" " + zSade(metin) + " ")) ? { is: "bilinmiyor", m: String(metin).trim() } : r; } finally { komutCoz.gec = false; } }
  if (typeof sozDuzelt === "function") metin = sozDuzelt(metin);
  const s = new Soz(metin); let m; while (DUR.test(s.q) && !/^ (?:simdi|bir) /.test(s.q)) s.al(DUR); const q = s.q, V = r => r.test(q); if (s.bos) return { is: "bos" };
  if (typeof ek23Coz === "function" && !komutCoz.ic && !komutCoz.e23) { const y = ek23Coz(q, metin, simdi); if (y && y.is) return y; if (y && y !== metin) { const r = ek23Ic(y, simdi); if (r.is !== "bilinmiyor" && r.is !== "bos") return r; } }
  if (!komutCoz.ic && typeof hazirCoz === "function") { const y = hazirCoz(q, metin, simdi) || yeniUygCoz(q); if (y) return y; }
  if (typeof ek20Coz === "function") { const y = ek20Coz(q, metin, simdi); if (y) return y; }
  if (typeof ek18Coz === "function") { const y = ek18Coz(q, metin, simdi); if (y) return y; }
  if (typeof gunlukCoz === "function" && !komutCoz.ic) { const y = gunlukCoz(q, metin); if (y && y.is) return y; if (y && y !== metin) { komutCoz.ic = true; try { const r = komutCoz(y, simdi); if (r.is !== "bilinmiyor" && r.is !== "bos") return r; } finally { komutCoz.ic = false; } } }
  if (typeof akilCoz === "function") { const y = akilCoz(s, q, metin); if (y) return y; }
  { const z = zorCoz(s, q, metin); if (z) return z; }
  // ---- "Ahmet'e … yaz": içindeki söz başka bir komuta benzese de mesajdır
  if (/ (?:yaz|yolla|gonder|ilet|mesaj (?:at|gonder|yaz|yolla))(?:ar misin|er misin|sana|sene)? $/.test(q) && !/ borc /.test(q) && (/^ (?!liste|not|cuzdan|defter|harcama|gider|gelir)(?:[^\d\s]+ ){1,3}(?:e|a|ye|ya|ne|na) \S+ /.test(q) || /^ (?:anne|baba|abi|abla|kardesi|esi|hanimi|kari|koca|oglu|kizi|teyze|amca|dayi|hala|dede|nine|babaanne|anneanne|patronu|ustam?)m[ea] \S+ /.test(q))) { const r = mesajCoz(s, q); if (r) return r; }
  // ---- durdurma ve küçük konuşma
  if (/^ (?:sus|dur|kes|yeter|sessiz ol|konusma|tamam sus) $/.test(q)) return { is: "sus" }; if (/^ (?:iptal|vazgec|vazgectim|bosver|gerek yok) $/.test(q)) return { is: "vazgec" };
  if (/^ (?:evet|olur|tamam|onayla|ekle|gonder|yolla|ara|dogru|aynen)(?: lutfen)? $/.test(q)) return { is: "evet" }; if (/^ (?:hayir|yok|olmaz|istemiyorum|gonderme)(?: lutfen)? $/.test(q)) return { is: "hayir" };
  if (/^ (?:merhaba|selam|selamun aleykum|alo|hey|naber|ne haber)(?: asistan)? $/.test(q)) return { is: "selam" }; if (/ gunaydin /.test(q) || / (?:gunum nasil|bugun ne var|bugun neler var|gunun ozeti|ozet ver|ozetle|bana ozet) /.test(q) || /^ ozet $/.test(q)) return { is: "ozet" };
  if (/ iyi geceler /.test(q)) return { is: "geceler" }; if (/ (?:tesekkur|sag ol|sagol|eyvallah|eline saglik)/.test(q)) return { is: "tesekkur" }; if (/ (?:nasilsin|iyi misin|ne yapiyorsun) /.test(q)) return { is: "nasilsin" }; if (/ (?:adin ne|sen kimsin|kimsin|ismin ne) /.test(q)) return { is: "kimsin" };
  if (/ (?:ne yapabilir|neler yapabilir|ne yapiyorsun|yardim et|komutlar(?!im)|ne sorabilirim|neler sorabilirim)/.test(q) || /^ yardim $/.test(q)) return { is: "yardim" };
  if (/^ (?:gule gule|gorusuruz|gorusmek uzere|hosca kal|bay bay|bay|kendine iyi bak)(?: asistan)? $/.test(q)) return { is: "veda" }; if ((m = /^ (iyi gunler|iyi aksamlar|hayirli isler|kolay gelsin|hayirli geceler|iyi calismalar|hayirli sabahlar|iyi sabahlar)(?: asistan)? $/.exec(q))) return { is: "dilek", m: m[1] };
  // ---- arayüz 6: öbür uygulamaların yeni kapı komutları (kapi2.js); "radyoyu 20 dakika sonra kapat" hemen kapatmasın diye önce
  if (typeof kapi2Coz === "function") { const y = kapi2Coz(s, q, metin, simdi); if (y) return y; }
  // ---- arayüz 4: yeni.js
  if (typeof yeniCoz === "function" && !V(/ (?:hatirlat|animsat|unutturma)/)) { const y = yeniCoz(s, q, metin, simdi); if (y) return y; }
  // ---- hatırlatma ("yarın haber ver" de hatırlatmadır; "5 dakika sonra haber ver" sayaçtır)
  if (V(/ (?:hatirlat|animsat|unutturma)/) || V(/ haber ver(?:ir misin)? $/) && !V(/ (?:dakika|saniye|dk|saat)\S* (?:sonra|icinde) | son dakika | haberler/)) {
    if (V(/ hatirlat(?:ma|ici)(?:lar|lari|larim|larimi|m|mi|larda)?(?: (?:neler|ne|var|varmi|mi|goster|listele|oku|soyle|hangileri))+ /) || /^ (?:butun |tum )?hatirlat(?:ma|ici)(?:lar|larim|larimi|lari) $/.test(q) || V(/ ne(?:yi|leri) hatirlat/)) return { is: "hatirListe" };
    if ((m = / hatirlat(?:ma|ici)\S* (?:.* )?(?:sil|iptal|kapat|kaldir|vazgec)/.exec(q))) { s.al(/ (?:sil|iptal et|iptal|kapat|kaldir|vazgec)\S*(?= )/); s.al(/ hatirlat(?:ma|ici)\S*(?= )/); return { is: "hatirSil", f: kEk(s.metin.replace(/(^|\s)(?:ı|i|u|ü|yı|yi|yu|yü)(?=\s|$)/gu, " ")) }; }
    const z = zamanAl(s, simdi); s.al(/ (?:hatirlatir misin|hatirlatici(?: kur| ekle| olustur)?|hatirlatma(?: kur| ekle| olustur| yap)?|hatirlatsana|hatirlat|animsat|unutturma|(?:bana )?haber ver(?:ir misin)?)(?: (?:bana|lutfen|olur mu))?(?= )/); return { is: "hatirlat", m: hatirMetni(s.metin), z };
  }
  if (V(/ (?:yapilacaklarim|ajandam|ne isim var|islerim ne)/)) return { is: "hatirListe" };
  { const u = uygAraCoz(metin); if (u) return u; }
  // ---- sonradan öğrenilenler: ekstra.js
  if (!V(/ liste(?:m|si|sine|ye|den|me|de|deki|mde|mdeki|sinde|sindeki)? |^ not | not (?:al|et|ekle) |notlar| harcadim | odedim | harcama| gider | cuzdan| alarm| uyandir| (?:ekle|yaz) $/)) { const e = puanCoz(s, q) || ekstraCoz(s, q, metin, simdi); if (e) return e; }
  // ---- sayaç ve alarm
  if (V(/ (?:sayac|zamanlayici|geri sayim|kronometre)/) || V(/ (?:dakika|saniye|dk) (?:say|tut) /) || V(/ (?:dakika|saniye|dk|saat)\S* (?:sonra|icinde) (?:bana )?(?:haber ver|seslen|uyar|cal) /) && !V(/ gun | hafta /)) { m = / (\d+(?:[.,]\d+)?)( bucuk)? (saniye|sn|dakika|dk|saat)(?:lik|lik)? (?:(\d+) (saniye|sn|dakika|dk) )?/.exec(q.replace(/(dakika|saniye|saat)(?:lik|ligina|ya|ye|e)(?= )/g, "$1")); const c = / yarim saat/.test(q) ? 1800 : / ceyrek saat/.test(q) ? 900 : m ? (Number(m[1].replace(",", ".")) + (m[2] ? 0.5 : 0)) * BIRIM[m[3]] / 1000 + (m[4] ? Number(m[4]) * BIRIM[m[5]] / 1000 : 0) : 0; return { is: "sayac", sn: Math.round(c), ad: s.metin.split(" ").filter(w => !/^(?:\d[\d.,]*|bucuk|yarim|ceyrek|saniye\w*|sn|dakika\w*|dk|saat\w*|sayac\w*|zamanlayici\w*|geri|sayim\w*|kronometre\w*|kur\w*|baslat\w*|say|tut|ac|bir|icin|koy|ayarla|sonra|icinde|bana|haber|ver|seslen|uyar|cal|yeni|tane|lutfen|misin|daha|bana|hadi)$/.test(zSade(w))).join(" ") }; }
  if (V(/ (?:alarm|uyandir|kaldir beni|beni kaldir)/) || V(/ beni (?:\S+ ){1,4}kaldir /)) { if (V(/ alarm(?:lar|larim|larimi|lari)?(?: (?:goster|neler|ne|var|listele|kacta|ac))+ /) && !/\d/.test(q)) return { is: "alarmAc" }; let z = zamanAl(s, simdi); if (!z && (m = / (\d{1,2})(?: (\d{2}))? (?:e|a|ye|ya) /.exec(s.q))) z = zamanAl(new Soz("saat " + m[1] + (m[2] ? "." + m[2] : "")), simdi); if (z && z.tah && !z.sure && / uyandir| kaldir/.test(q)) { const h = new Date(z.z); if (h.getHours() >= 16 || h.getHours() >= 13 && z.z - simdi > 4 * 36e5) { h.setHours(h.getHours() - 12); if (h.getTime() <= simdi) h.setDate(h.getDate() + 1); z.z = h.getTime(); } } return { is: "alarm", z }; }
  // ---- alışveriş listesi ve not
  if (V(/ liste(?:m|si|sine|sinden|ye|den|yi|mi|mde|sinde|me|sini|de|deki|mdeki|sindeki)? /) && !V(/ (?:muhasebe|radyo|kanal)| (?:calma|oynatma|izleme|fiyat|kisi|yapilacaklar) liste/)) {
    const cik = V(/ (?:cikar|sil|aldim|alindi|kaldir)(?:dim)? /), ekle = V(/ (?:ekle|yaz|koy|not et) /); if (V(/ (?:temizle|bosalt|hepsini sil) /)) return { is: "listeTemizle" };
    if ((cik || ekle) && /[,;](?!\d)/.test(metin)) return komutCoz(String(metin).replace(/\s*[,;](?!\d)\s*(?:ve\s+)?/g, " ve "), simdi); // elle yazılan virgül de ayırır
    if (cik || ekle) { s.al(/ (?:alisveris |market |pazar )?liste(?:m|si|sine|sinden|ye|den|yi|mi|mde|sinde|me|sini|de|deki|mdeki|sindeki)?(?= )/); s.al(/ (?:ekle(?:r misin|sene)?|yaz(?:ar misin)?|koy|not et|cikar(?:ir misin)?|sil|aldim|alindi|kaldir)(?= )/); return { is: cik ? "listeSil" : "listeEkle", l: liste(s.metin) }; } return { is: "listeGoster" };
  }
  if ((m = s.al(/^ (?:not al|not et|not ekle|sunu not et|sunu yaz|bir not yaz|not yaz|not)(?= )/))) return s.bos ? { is: "notGoster" } : { is: "not", m: notAsil(metin) }; if ((m = s.al(/ (?:diye not al|diye not et|not al|not et|notlarima ekle|notlara ekle) $/))) return { is: "not", m: notAsil(metin) }; if (V(/ not(?:u|umu|lar\w*) (?:\S+ )?(?:sil|temizle|kaldir|at)\w* $/)) return { is: "notSil", hepsi: V(/ notlar| hepsi| tum | butun /) }; if (V(/ notlar(?:im|i|imi)?(?: |$)/) || V(/ (?:son )?notum(?:u)? (?:ne|oku|goster|neydi)/)) return { is: "notGoster" };
  // ---- harcama ekleme
  if (/\d/.test(q) && V(/ (?:harcadim|odedim|verdim|aldim|tuttu|harcama ekle|gider ekle|gider yaz|harcama yaz|harcama gir|cuzdana ekle|cuzdana yaz) /) && !V(/ (?:ne kadar|kac) /)) {
    // Tutar "lira"nın önündeki sayıdır ("2 kilo et aldım 900 lira"); "lira" yoksa ölçü birimi olmayan son sayı.
    const LR = / (\d[\d.]*(?:,\d+)?)( bucuk)? (?:lira|tl)(?:lik|yi|ya)?(?: (?:lik|yi|ya))?(?: (\d{1,2}) (?:kurus|krs)(?:luk)?)?(?= )/, OLC = "(?! (?:kilo|kg|gram|gr|adet|tane|litre|lt|paket|koli|kutu|kasa|cuval|metre|cm|kisi|gun|ay|taksit|bucuk|ekmek|yumurta))";
    m = LR.exec(q); const kesin = V(/ (?:harcadim|odedim|tuttu|ekle|yaz|gir) /); let tut = 0;
    if (m) { tut = paraOku(m[1]) + (m[2] ? 0.5 : 0) + (m[3] ? Number(m[3]) / 100 : 0); s.al(LR); }
    else if (kesin) { const YL = new RegExp(" (\\d[\\d.]*(?:,\\d+)?)(?= )" + OLC, "g"); let x, son = null; while ((x = YL.exec(q))) son = x; if (son) { tut = paraOku(son[1]); s.koy(s.o.slice(0, son.index) + " " + s.o.slice(son.index + son[0].length)); } }
    if (tut > 0 && (V(/ (?:maas|ikramiye|prim|tahsilat|avans)\S* /) && V(/ aldim /) || / \S*(?:den|dan|ten|tan) (?:\S+ )*?\d\S*(?: bucuk)? (?:lira|tl) (?:\d+ kurus )?aldim /.test(q))) return { is: "gelirSoz", tutar: tut };
    if (tut > 0) {
      let g = 0; if (s.al(/ dun(?= )/)) g = -1; else if (s.al(/ (?:evvelsi|onceki) gun(?= )/)) g = -2; else s.al(/ bugun(?= )/);
      s.al(/ (?:harcadim|odedim|verdim|aldim|tuttu|(?:cuzdana |yeni )?(?:harcama|gider) (?:ekle|yaz|gir)|cuzdana (?:ekle|yaz))(?= )/); const d = new Date(simdi); return { is: "harcamaEkle", tutar: tut, yer: yerAdi(s.metin), z: new Date(d.getFullYear(), d.getMonth(), d.getDate() + g, 12).getTime() };
    }
  }
  // ---- para
  if (V(/ (?:limitim|kart limiti|limit ne kadar)/)) return { is: "kart", limit: true }; if (V(/ (?:kart(?:im|imin|in)? borc|kredi kart|ekstre|karta ne kadar borc|kart borcu)/) && !V(/ (?:harca)/)) return { is: "kart" };
  if (V(/ (?:bana|bize) .*borclu|kim(?:in|den)? .*(?:borc|alaca)| alacak(?:lar|larim|lari|larimi|im)? | borc(?:lar|larim|lari|larimi|um) | kime borc/)) return { is: "borc" };
  if (V(/ butce/)) return { is: "butce" };
  if (V(/ (?:odenmemis|odenecek|odemem gereken|odemelerim|yaklasan odeme|faturalar|faturalarim|odeyecegim|ne odey|ne kadar odey|hangi fatura|son odeme|borclarimi ode)/)) return { is: "odeme" };
  if (V(/ (?:garanti belge|poliçe|police|kasko|son tarih|suresi dolan|ehliyet|pasaport)/) && V(/ (?:ne zaman|bitiyor|doluyor|bitecek|kaldi|yaklasan|son tarih|dolan)/)) return { is: "odeme", son: true };
  if (V(/ (?:bakiye|param ne kadar|ne kadar param|kac param|kac para(?:m)? var|hesabimda|hesapta ne|bankada ne|nakit ne|cebimde)/)) return { is: "bakiye" };
  if (V(/ harca|harcama| gider(?:im|ler|lerim|e)? | ne kadar (?:para )?(?:gitti|verdim|odedim|tuttu)| gelir(?:im|ler|lerim)? | kazan(?:dim|cim|c) | ne kadar aldim /) && !V(/ nasil gid/)) {
    const g = V(/ gelir(?:im|ler|lerim)? | kazan/), d = donemAl(s, simdi); if (V(/ en (?:cok|fazla) /) || V(/ nereye | nerelere | neye | nelere /)) return { is: "harcama", kip: "dagilim", d }; if (V(/ en (?:buyuk|yuksek|pahali) /)) return { is: "harcama", kip: "buyuk", d }; if (V(/ son harcama| son (?:yaptigim|\d+) harcama| neler aldim/)) return { is: "harcama", kip: "son", d };
    s.al(/ (?:ne kadar|kac lira|kac para|toplam|toplamda)(?= )/); const f = s.metin.split(" ").filter(w => !/^(?:ne|kadar|para|lira|tl|kac|toplam|harca\w*|harcama\w*|gider\w*|gelir\w*|kazan\w*|gitti|verdim|odedim|tuttu|aldim|var|mi|mu|yaptim|yapmisim|bu|bana|benim|icin|olarak|goster|soyle|oldu|ettim|etmisim|ay|e|a|ye|ya|de|da|te|ta|nin|in|hakkinda|bak|bakar|misin|ve)$/.test(zSade(w))).join(" "); return { is: "harcama", kip: "toplam", d, gelir: g, f };
  }
  // ---- kur ve hesap
  for (const [r, id, ad] of PARA) if (V(new RegExp(" (?:" + r + ")(?:i|in|un|a|e|yu|u|nin|nun)? "))) { if (V(/ (?:kac|ne kadar|fiyat|kuru|kur|ne oldu|ne durumda|lira|tl|oldu|bugun)/) || q.trim().split(" ").length <= 2) { const n = / (\d[\d.]*(?:,\d+)?) /.exec(q), t = n ? Number(n[1].includes(",") || /^\d{1,3}(\.\d{3})+$/.test(n[1]) ? n[1].replace(/\./g, "").replace(",", ".") : n[1]) : 0, ters = n && new RegExp(" (?:lira|tl)(?:yi|ya)? (?:kac|ne kadar) ").test(q); return { is: "kur", id, ad, n: t, ters: !!ters }; } }
  if (V(/ (?:doviz|kurlar|piyasa)/)) return { is: "kur", id: "", ad: "", n: 0 };
  if (/\d/.test(q)) { const h = hesapla(metin); if (h) return { is: "hesap", n: h.n, yaz: h.yaz, yuzde: !!h.yuzde }; }
  // ---- radyo, podcast, müzik
  const kapa = V(/ (?:kapat|durdur|sustur|kes|kapa|dursun|sussun|duraklat)(?:ir misin|sana|ur musun)? /);
  if (V(/ podcast/)) return { is: kapa ? "sesKapat" : "podcast" }; if (kapa && V(/ (?:radyo|muzi[kg]|sarki|yayin|calani|calan|parca)/)) return { is: "sesKapat" };
  if (V(/ (?:sonraki|siradaki|bir sonraki|baska) (?:sarki|parca|muzik)| (?:sarki|parca)\S* (?:degistir|gec|atla)| sonrakine gec /)) return { is: "medya", k: "sonraki" }; if (V(/ (?:onceki|bir onceki) (?:sarki|parca)| (?:sarki|parca)\S* (?:geri al|bastan)| oncekine (?:don|gec) /)) return { is: "medya", k: "onceki" }; if (V(/ (?:muzi[kg]|sarki|parca|radyo|podcast)\S* devam| devam et(?:sin|tir)? $/) || /^ devam $/.test(q)) return { is: "medya", k: "devam" };
  if (V(/ (?:radyo|fm)/) || (V(/ muzi[kg]/) && V(/ (?:ac|cal|dinle)/)) || /^ (?:bir )?(?:sarki|bir seyler|birsey|bir sey) (?:ac|cal) $/.test(q)) { s.al(/ (?:ac(?:ar misin|sana|)|cal(?:ar misin|sana|)|dinle(?:t|yelim|mek istiyorum|)|baslat|oynat)(?= )/); let r = s.metin.replace(/\s*\b(radyosunu|radyosu|radyoyu|radyo da|radyo|bana|muzik|müziği|müziğini|müzik|bir şeyler|bir şey|bir şarkı|şarkı|yi|yu|i|u|ı)\b\s*/giu, " "); r = kEk(r.replace(/ (?:ı|i|u|ü|yi|yı)$/u, "")); return { is: "radyo", ad: r }; }
  // ---- telefon
  if (V(/ (?:fener(?!bahce)|isigi|el feneri)/)) return { is: "fener", ac: !V(/ (?:kapat|kapa|sondur)/) };
  if (V(/ ses(?:i|ini)? /) && V(/ (?:ac|kis|yukselt|azalt|artir|kapat|yuzde|sonuna|biraz|\d+|yap)/)) { const n = / (?:yuzde )?(\d{1,3}) /.exec(q); return { is: "ses", n: n ? Math.min(100, Number(n[1])) : V(/ (?:sonuna|full|en yuksek)/) ? 100 : V(/ kapat/) ? 0 : null, yon: V(/ (?:kis|azalt|dusur)/) ? -1 : 1 }; }
  if (V(/ (?:sessize al|sessiz mod|titresim|sessizden cikar|zil sesini ac|sesliye al)/)) return { is: "sessiz", a: !V(/ (?:cikar|sesliye|zil sesini ac|kapat)/) };
  if (V(/ (?:pil|sarj|batarya)/) && !V(/ volt| amper| kumanda| lira/) && V(/ (?:kac|ne kadar|durum|kaldi|yuzde|var mi)/)) return { is: "pil" };
  // ---- saat, tarih
  if (V(/ saat kac| saati soyle/)) return { is: "saat" }; if (V(/ (?:gunlerden ne|ne gun|ayin kaci|bugun ayin|tarih ne|hangi gundeyiz|bugunun tarihi|bugun gunlerden|hangi (?:gun|ay|yil|sene)|kacinci (?:ay|hafta|gun)|yilin kacinci|haftanin kacinci)/)) {
    const ne = V(/ hangi (?:yil|sene)/) ? "yil" : V(/ hangi ay| kacinci ay/) ? "ay" : V(/ kacinci hafta/) ? "hafta" : V(/ yilin kacinci gun/) ? "gun" : ""; let z = 0; if (s.al(/ (?:evvelsi|onceki) gun(?= )/)) z = simdi - 1728e5; else if (s.al(/ dun(?= )/)) z = simdi - 864e5; else { const t = zamanAl(s, simdi); if (t && t.gun && !t.tekrar) z = t.z; }
    if (/^(?: (?:bugun\w*|gunlerden|ne|neydi|gun\w*|ayin|kaci\w*|tarih\w*|hangi|ay\w*|yil\w*|sene\w*|hafta\w*|kacinci|simdi|su|an|biz|geliyor|gelir|denk|olacak|oluyor|oldu|mi|acaba|peki|nedir|soyle|bana|icinde\w*))+ $/.test(s.q)) return ne ? { is: "tarih", ne } : z ? { is: "tarih", z } : { is: "tarih" };
  }
  if ((m = / (.+?) (?:(?:kac gun|ne kadar) (?:kaldi|var|sonra|kalmis)|ne zaman) /.exec(q) || / (?:kac gun|ne kadar) (?:kaldi|var|kalmis) (.+?) /.exec(q))) { const b = V(/ yilbasi/) ? "yilbasi" : V(/ oruc| ramazan(?! bayram)/) ? "oruc" : V(/ ramazan| seker bayram/) ? "ramazan" : V(/ kurban/) ? "kurban" : V(/ (?:bayram|tatil)/) ? "tatil" : ""; if (b) return { is: "kalan", ne: b }; const z = zamanAl(s, simdi); if (z && V(/ kac gun/)) return { is: "kalan", z: z.z, ad: "" }; }
  // ---- hava, deprem, haber
  if (V(/ (?:hava|yagmur|kar yag|kar var|sicaklik|semsiye|kac derece|derece|ruzgar|mont giy|usur)/) || V(/ (?:disarisi|disarida|disari) (?:\S+ )?(?:soguk|sicak|serin|ayaz|nasil|ilik|buz)/)) { const z = zamanAl(s, simdi); const f = s.metin.split(" ").filter(w => !/^(?:hava\w*|yagmur\w*|yag\w*|kar|sicaklik|semsiye\w*|kac|derece|ruzgar\w*|mont|giy\w*|usur\w*|nasil|durumu|bugun|yarin|olacak|var|mi|mu|ne|goster|soyle|al\w*|gerek\w*|lazim|disarida|disari|disarisi|su|an|hafta|sonu|haftasonu|bu|de|da|te|ta|simdi|kadar|bana|raporu|tahmini|icin|orada|burada|gelecek|cok|soguk|sicak|ve|peki|ya|en|yuksek|dusuk|olur|olursa|cikarken|cikinca|cikmadan|cikacag\w*|muyum|miyim|musun|gidecegi\w*|gidiyoru\w*|hissedilen|gunes\w*|girilir|deniz\w*|piknik\w*|yapacagi\w*|zaman)$/.test(zSade(w))).join(" ").replace(/(\S) (?:e|a|ye|ya)$/, "$1"); return { is: "hava", yer: f, z: z ? z.z : 0, gunlu: !!(z && z.gun), sonu: / hafta ?sonu/.test(q) }; }
  if (V(/ (?:deprem|sallandi|zelzele)/)) return { is: "deprem" }; if (V(/ (?:haber|gundem|son dakika|manset)/)) return { is: "haber" };
  // ---- araba ve yol
  if (V(/ (?:surusu|surus modu|arac modu|araba modu|araci|yola cikiyorum|arabadayim)/)) return { is: "surus" }; if (V(/ (?:arabam nerede|arabayi nereye|park yerim)/)) return { is: "park" };
  if ((m = s.al(/ (?:yol tarifi(?: ver| al| ac)?|nasil giderim|nasil gidilir|gotur(?: beni)?|navigasyon(?: ac)?|yolu goster)(?= )/)) || (/^ (?:eve|ise|dukkana|markete) (?:git|gidelim|gidiyorum) $/.test(q))) { const y = s.metin.split(" ").filter(w => !/^(?:beni|bana|icin|git|gidelim|gidiyorum|e|a|ye|ya)$/.test(zSade(w))).join(" "); return y ? { is: "yol", yer: y } : { is: "yolSor" }; }
  if (V(/ en yakin /) || / nerede $/.test(q)) { s.al(/ nerede(?= )/); return { is: "harita", yer: s.metin.replace(/^en yakın\s+/i, "") }; }
  // ---- mesaj ve arama
  if (/^ whatsapp(?: (?:i|yi|u))? ac $/.test(q)) return { is: "ac", ad: "WhatsApp" };
  { const r = mesajCoz(s, q); if (r) return r; }
  if ((m = s.al(/ (?:internette|google(?: da)?|googleda|webde|nette)(?: (?:ara|bul|arat))?(?= )/))) { s.al(/ (?:ara|arat|bul|bak)(?= )/); return { is: "web", m: s.metin }; }
  { const y = sonraAra(metin, q, simdi); if (y) return y; }
  if ((m = s.al(/ (?:ara(?:r misin|sana|yalim|)|telefon et|telefon ac|cagri yap)(?= )(?! $)/) || s.al(/ (?:telefon et|telefon ac|arar misin|ara) $/))) { const k = s.metin.replace(/\s(?:ı|i|u|ü|yı|yi|yu|yü|e|a|ye|ya)$/u, ""); return k ? { is: "ara", ham: k.replace(/^(?:bugün|şimdi|hemen)\s+(?=\S)/i, "") } : { is: "araSor" }; }
  // ---- uygulama açma
  if ((m = s.al(/ (?:uygulamasini |uygulamayi )?(?:ac(?:ar misin|sana|)|baslat|calistir)(?= )/))) { const k = s.metin.replace(/\s(?:ı|i|u|ü|yı|yi|yu|yü)$/u, ""); return { is: "ac", ad: k }; } if ((m = s.al(/ (?:cal(?:ar misin|)|dinle(?:t|)|oynat)(?= )/))) return { is: "radyo", ad: s.metin };
  if (V(/ (?:fikra|espri|guldur|saka yap|komik bir sey)/)) return { is: "fikra" }; if (V(/ (?:yazi tura|yazi mi tura mi)/)) return { is: "tura" }; if (V(/ zar at/)) return { is: "zar" };
  return { is: "bilinmiyor", m: kEk(metin) };
}
const paraOku = x => Number(x.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(x) ? x.replace(/\./g, "").replace(",", ".") : x);
function mesajCoz(s, q) {
  let m;
  if ((m = / (?:mesaj|whatsapp|vatsap|sms|yaz|soyle|gonder|yolla|ilet)/.exec(q)) && (m = s.al(/ (?:mesaj(?:i)? (?:at|gonder|yaz|yolla)|whatsapp(?:tan)?(?: tan)?(?: (?:mesaj|yaz|at|gonder))*|vatsap(?:tan)?(?: (?:mesaj|yaz|at))*|sms (?:at|gonder|yaz|yolla)|(?:diye )?(?:yaz|soyle|gonder|yolla|ilet|mesaj at))(?: (?:diye|ki))?(?= )/))) {
    const sms = / sms /.test(q); let i = 0; while (i++ < 3 && s.al(/ (?:whatsapp(?:tan)?|whatsapp tan|mesaj(?:i)?|sms|diye(?: yaz| mesaj at| gonder| soyle)?|yaz|gonder|bana|bir|tan)(?= )/)); return { is: "mesaj", ham: s.metin, sms };
  }
  return null;
}
const notAsil = m => buyuk(kEk(String(m)).replace(/^(?:bana |lütfen )?(?:not al|not et|not ekle|şunu not et|şunu yaz|bir not yaz|not yaz|not)[\s:,.]+/i, "").replace(/[\s,]*(?:diye not al|diye not et|not al|not et|notlarıma ekle|notlara ekle)[.!]?$/i, ""));
const buyuk = s => s ? s.charAt(0).toLocaleUpperCase("tr") + s.slice(1) : "";
/** "markete" → "Market": yer adı eki atılır (yalnız belirgin olan). */
function yerAdi(s) { const w = kEk(s).split(" ").filter(x => !/^(?:icin|bana|e|a|ye|ya|de|da|te|ta|den|dan|ten|tan|lira|tl|yeni|harcama|gider|ekle|bir)$/.test(zSade(x))); if (!w.length) return ""; let x = w[w.length - 1]; const y = x.replace(/(?:(?<=[aeıioöuü])y[ea]|d[ea]n?|(?<=[fstkçşhp])t[ea]n?)$/, ""); if (/^(?:kahve|çanta|gazete|lokanta|pasta|pizza|torba|marka|sigorta|perde|elma|benda|fatura|simitçi)$/i.test(x)) { /* ek değil */ } else if (y.length >= 3 && y !== x) x = y; else if (/[^aeıioöuü][ea]$/.test(x) && x.length >= 5) x = x.slice(0, -1).replace(/b$/, "p").replace(/ğ$/, "k").replace(/c$/, "ç"); w[w.length - 1] = x; return buyuk(w.join(" ")); }
/** "süt, 2 ekmek ve yumurta" → ["Süt","2 ekmek","Yumurta"]. */
function liste(s) { return kEk(s).replace(/\s+ve$/i, "").split(/\s+(?:ve|ile|bir de|sonra)\s+/i).flatMap(x => { const w = x.split(" "), l = []; let t = []; for (const y of w) { if (/^\d/.test(y) && t.length && !/^\d/.test(t[t.length - 1])) { l.push(t.join(" ")); t = []; } t.push(y); } l.push(t.join(" ")); return l; }).map(x => buyuk(x.replace(/^(?:bana|bir)\s+/i, "").trim())).filter(Boolean).slice(0, 30); }
if (typeof module !== "undefined") { const z = require("./zaman.js"); Object.assign(globalThis, z, { hesapla, paraOku, ekstraCoz: require("./ekstra.js").ekstraCoz, yeniCoz: require("./yeni.js").yeniCoz, akilCoz: require("./akil.js").akilCoz, gunlukCoz: require("./soz.js").gunlukCoz, sozDuzelt: require("./soz.js").sozDuzelt, kapi2Coz: require("./kapi2.js").kapi2Coz, k2Sure: require("./kapi2.js").k2Sure, ek18Coz: require("./ek18.js").ek18Coz, ek20Coz: require("./ek20.js").ek20Coz, ek23Coz: require("./ek23.js").ek23Coz, ek23Ic: require("./ek23.js").ek23Ic, sozAsli: require("./soz.js").sozAsli, hatirMetni, liste, hazirCoz: require("./hazir.js").hazirCoz, yeniUygCoz: require("./hazir.js").yeniUygCoz, takimBul: require("./ekstra.js").takimBul, sade: z.zSade, uygAraCoz: require("./uygara.js").uygAraCoz, puanCoz: require("./devam.js").puanCoz, BIRIM: { saniye: 1e3, sn: 1e3, dakika: 6e4, dk: 6e4, saat: 36e5 } }); globalThis.komutCoz = komutCoz; globalThis.ekliMi = ekliMi; module.exports = { komutCoz, devamCoz: require("./devam.js").devamCoz, adBul, kisiAyir, hatirMetni, donemAl, hesapla, yerAdi, liste, ekliMi }; }
