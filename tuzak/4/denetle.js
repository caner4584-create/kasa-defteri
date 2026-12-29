"use strict";
/* Tuzak Avcısı — denetleme kuralları. Her şey telefonda hesaplanır; bu dosya hiçbir yere istek atmaz.
   denetle(metin, listede) → { d: "kirmizi" | "sari" | "gri" | "yesil", ad: [bağlantı sonuçları], m: [mesajdaki işaretler] }
   "Listede yok" hiçbir zaman güvenli demek değildir: yeşil yalnız adresin kendisi tanıdığımız resmî adresse verilir. */

// ---- adres parçaları -------------------------------------------------------------------------------------------------
/** Altında herkesin ad alabildiği uzantılar: kayıtlı ad bunların bir solundaki parçadır. */
const IKILI = new Set(("com.tr org.tr net.tr gov.tr edu.tr bel.tr k12.tr pol.tr mil.tr av.tr dr.tr web.tr gen.tr biz.tr info.tr tv.tr name.tr bbs.tr tel.tr kep.tr tsk.tr nc.tr gov.nc.tr "
  + "co.uk org.uk gov.uk ac.uk com.au net.au com.br com.cn com.ua co.jp co.kr co.in com.mx com.ar co.za com.sg com.hk com.my com.pk com.ng com.eg com.sa com.cy com.pl com.ru co.il com.vn com.ph com.tw co.id com.co com.pe com.ec com.az com.ge").split(" "));
/** Dakikalar içinde ücretsiz sayfa açılabilen yerler: üstlerindeki ad sayfayı açanındır. */
const UCRETSIZ = new Set(("web.app firebaseapp.com pages.dev workers.dev r2.dev github.io gitlab.io netlify.app vercel.app herokuapp.com onrender.com fly.dev glitch.me replit.app repl.co surge.sh blogspot.com blogspot.com.tr wordpress.com wixsite.com wixstudio.com weebly.com weeblysite.com webflow.io "
  + "godaddysites.com square.site mystrikingly.com carrd.co jimdofree.com jimdosite.com site123.me ucoz.net ucoz.org 000webhostapp.com myftp.org ddns.net duckdns.org hopto.org zapto.org no-ip.org serveo.net ngrok.io ngrok-free.app trycloudflare.com loca.lt framer.app framer.website lovable.app "
  + "azurewebsites.net blob.core.windows.net web.core.windows.net s3.amazonaws.com cloudfront.net amplifyapp.com translate.goog typedream.app tilda.ws notion.site gitbook.io myshopify.com page.link storage.googleapis.com").split(" "));
/** Evdeki bilgisayara ad vermek için kullanılan bedava adresler: banka, mağaza ya da kurum bunları kullanmaz. */
const BEDAVA = new Set(("duckdns.org homeip.net homeip.com my-homeip.net my-homeip.com myonlineportal.ch myonlineportal.net giize.com mooo.com blogdns.net blogdns.com blogdns.org ddns.net ddns.us hopto.org zapto.org sytes.net myftp.org myftp.biz no-ip.org no-ip.biz no-ip.info serveftp.com servehttp.com serveo.net gleeze.com webredirect.org bounceme.net loseyourip.com dynv6.net dns-cloud.net "
  + "cloudns.cl cloudns.be cloudns.nz cloudns.ph cloudns.asia abrdns.com ooguy.com kozow.com accesscam.org camdvr.org freeddns.org casacam.net mywire.org theworkpc.com ddnsfree.com ddnsgeek.com 22web.org rf.gd epizy.com 42web.io great-site.net infinityfreeapp.com ngrok.io ngrok-free.app ngrok-free.dev trycloudflare.com loca.lt lhr.life rt.ht dnsup.net publicvm.com linkpc.net crabdance.com chickenkiller.com ignorelist.com strangled.net twilightparadox.com ddnsking.com run.place xsph.ru is-a.dev").split(" "));
/** Yalnız kurumların alabildiği uzantılar. */
const KURUM = { "gov.tr": "devlet kurumu", "bel.tr": "belediye", "edu.tr": "üniversite", "k12.tr": "okul", "pol.tr": "Emniyet", "mil.tr": "askerî kurum", "tsk.tr": "Türk Silahlı Kuvvetleri" };
const KISALTAN = new Set("bit.ly t.co tinyurl.com is.gd v.gd ow.ly buff.ly cutt.ly rebrand.ly rb.gy shorturl.at t.ly tiny.cc bl.ink goo.gl lnkd.in s.id u.to soo.gd clck.ru qr.ae amzn.to amzn.eu fb.me ty.gl hb.biz bitly.com j.mp dlvr.it trib.al shorter.me urlz.fr n9.cl tny.im x.gd".split(" "));
/** Site tanıdık ama sayfasını herkes yazabilir: yeşil verilmez. */
const HERKES = new Set("sites.google.com docs.google.com drive.google.com script.google.com forms.gle storage.googleapis.com t.me telegram.me wa.me facebook.com fb.watch m.me instagram.com ig.me youtube.com youtu.be steamcommunity.com paypal.me spotify.link forms.office.com sway.office.com".split(" "));
/** Yönlendirme bağlantıları: asıl adres sorunun içinde yazılıdır, istek atmadan okunur. */
const SARMAL = [[/^(.+\.)?google\.[a-z.]+$/, /^\/(url|imgres|amp\/s)/, ["q", "url", "adurl"]], [/^lm?\.(facebook|instagram|messenger)\.com$/, /./, ["u"]], [/^(.+\.)?youtube\.com$/, /^\/redirect/, ["q"]], [/^(.+\.)?safelinks\.protection\.outlook\.com$/, /./, ["url"]]];
function icAdres(a) { for (const x of SARMAL) if (x[0].test(a.konak) && x[1].test(a.yol)) { let p; try { p = new URLSearchParams(a.soru); } catch (h) { return ""; } for (const k of x[2]) { const v = p.get(k); if (v && /^https?:\/\//i.test(v)) return v; } } return ""; }
const UZANTI = new Set("xyz top click icu cfd sbs bond buzz rest cyou quest monster lol zip mov vip gq cf ga ml tk work loan win bid stream review country kim men date racing cam hair skin makeup autos boats homes live online site website space fun shop store club pw cc ws link host press today support help info pro life world digital fit cloud app".split(" "));
/** Yukarıdakilerin dolandırıcılıkta en çok geçenleri: tek başına da söylenir. */
const KOTU_UZ = new Set("xyz top click icu cfd sbs bond buzz rest cyou quest monster lol zip mov vip gq cf ga ml tk loan win bid cam".split(" "));
const kokAd = k => { const p = k.split("."); if (p.length < 3) return k; for (let n = 3; n >= 2; n--) { const s = p.slice(-n).join("."); if (p.length > n && (IKILI.has(s) || UCRETSIZ.has(s) || BEDAVA.has(s) || n === 2 && /^(com|co|net|org|gov|edu|ac)\.[a-z]{2}$/.test(s))) return p.slice(-n - 1).join("."); } return p.slice(-2).join("."); };
const ustu = (k, l) => { for (let p = k; p.includes("."); p = p.slice(p.indexOf(".") + 1)) if (l.has(p)) return p; return ""; };

/** xn-- parçasını okunur yazıya çevirir (RFC 3492). */
function puny(s) {
  const c = s.lastIndexOf("-"), o = c > 0 ? s.slice(0, c).split("").map(x => x.charCodeAt(0)) : []; let n = 128, i = 0, b = 72;
  for (let k = c > 0 ? c + 1 : 0; k < s.length;) {
    const e = i; for (let w = 1, t = 36; ; t += 36) { const h = s.charCodeAt(k++), d = h >= 97 ? h - 97 : h >= 65 && h <= 90 ? h - 65 : h - 22; if (!(d >= 0 && d < 36)) return null; i += d * w; const q = t <= b ? 1 : t >= b + 26 ? 26 : t - b; if (d < q) break; w *= 36 - q; }
    const u = o.length + 1; let d = i - e; d = e === 0 ? Math.floor(d / 700) : d >> 1; d += Math.floor(d / u); let y = 0; while (d > 455) { d = Math.floor(d / 35); y += 36; } b = y + Math.floor(36 * d / (d + 38));
    n += Math.floor(i / u); i %= u; if (n > 0x10ffff) return null; o.splice(i++, 0, n);
  }
  return String.fromCodePoint(...o);
}
const okunur = k => k.split(".").map(p => p.startsWith("xn--") ? puny(p.slice(4)) || p : p).join(".");
const BENZER = { а: "a", ο: "o", о: "o", е: "e", е̇: "e", р: "p", с: "c", у: "y", х: "x", і: "i", ı: "i", ј: "j", ѕ: "s", ԁ: "d", һ: "h", ӏ: "l", к: "k", м: "m", т: "t", в: "b", н: "h", г: "r", п: "n", α: "a", ε: "e", ρ: "p", ν: "v", τ: "t", κ: "k", ι: "i", υ: "u", β: "b", ß: "b", ł: "l", đ: "d", ħ: "h", ø: "o", ğ: "g", ş: "s", ç: "c", ö: "o", ü: "u" };
/** Göze aynı görünen harfleri düz Latin harfe indirir. */
const duzHarf = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split("").map(c => BENZER[c] || c).join("");

// ---- bağlantı bulma ----------------------------------------------------------------------------------------------------
const GIZLI = /[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff\u00ad]/g;
const UZ_AD = "com|net|org|tr|info|biz|io|co|me|app|dev|xyz|top|click|icu|cfd|sbs|bond|buzz|rest|cyou|quest|monster|lol|vip|gq|cf|ga|ml|tk|loan|win|bid|cam|live|online|site|website|space|fun|shop|store|club|pw|cc|ws|link|host|press|today|support|help|pro|life|world|digital|cloud|ly|gd|gl|to|do|ru|de|uk|eu|us|nl|fr|it|es|pl|in|cn|id|tv|gg|ai|page|goog|im|at|by|su|ua|az|ge|ink|email|center|services|agency|news|mobi|asia|work|vn|br";
const BAG = new RegExp("(?:h(?:tt|xx)ps?:[\\\\/]{1,3}|www\\.)[^\\s<>\"“”«»]+|(?:[a-z0-9_\\u00a1-\\uffff-]+(?:\\.|\\[\\.\\]))+(?:" + UZ_AD + ")(?![a-z0-9çğıöşü@_-])(?::\\d{2,5})?(?:[/?#][^\\s<>\"“”«»]*)?", "gi");
/** Mesajdaki bağlantılar, sırasıyla ve yinelemeden. E-posta adresleri bağlantı sayılmaz. */
function baglantilar(m) {
  const l = []; m = String(m || "").replace(GIZLI, ""); let x; BAG.lastIndex = 0;
  while ((x = BAG.exec(m)) && l.length < 40) {
    let s = x[0]; if (m[x.index - 1] === "@" || !/[\\/]/.test(s) && /^[a-z0-9._-]*@/i.test(m.slice(x.index + s.length, x.index + s.length + 80)) || /^[^/]*@/.test(s) && !/^h(tt|xx)p/i.test(s)) continue;
    s = s.replace(/\[\.\]/g, ".").replace(/^hxxp/i, "http").replace(/[.,;:!?'’*…]+$/, ""); while (/[)\]}]$/.test(s) && (s.match(/[([{]/g) || []).length < (s.match(/[)\]}]/g) || []).length) s = s.slice(0, -1).replace(/[.,;:!?'’]+$/, "");
    if (s.length > 3 && !l.includes(s)) l.push(s);
  }
  return l;
}
/** Bağlantının parçaları; adres değilse null. */
function coz(s) {
  let u; const sema = /^https?:/i.test(s); try { u = new URL(sema ? s : "http://" + s); } catch (x) { return null; }
  const h = u.hostname.toLowerCase().replace(/\.$/, "").replace(/^www\./, ""); if (!h || !/[.:]/.test(h)) return null;
  return { ham: s, sema: sema ? u.protocol.slice(0, -1) : "", konak: h, kok: /^[\d.]+$|:/.test(h) ? h : kokAd(h), yol: u.pathname, soru: u.search, kapi: u.port, once: u.username || u.password ? decodeURIComponent(u.username) || "?" : "", tam: sema ? s : "https://" + s };
}

// ---- adı kullanılan kurumlar: ad, resmî adresler (ilki gösterilir), adreste aranan sözler ---------------------------------------------
/** Söz "=" ile başlıyorsa yalnız ayrı bir sözcük olarak aranır (kısa ya da başka sözlerin içinde geçen adlar). */
const MARKA = [
  ["Ziraat Bankası", "ziraatbank.com.tr ziraatkatilim.com.tr ziraatyatirim.com.tr", "ziraatbank ziraatkatilim =ziraat"], ["İş Bankası", "isbank.com.tr isyatirim.com.tr maximum.com.tr isbank.net.tr", "isbank isbankasi turkiyeis =iscep"], ["Garanti BBVA", "garantibbva.com.tr garanti.com.tr bonus.com.tr bbva.com garantibbvaemeklilik.com.tr garantibbvayatirim.com.tr garantibbvakirala.com.tr", "garantibbva garantibank =garanti"],
  ["Akbank", "akbank.com akbank.com.tr axess.com.tr", "akbank"], ["Yapı Kredi", "yapikredi.com.tr", "yapikredi =ykb"], ["Halkbank", "halkbank.com.tr paraf.com.tr", "halkbank"], ["VakıfBank", "vakifbank.com.tr vakifkatilim.com.tr", "vakifbank vakifkatilim"],
  ["QNB", "qnb.com.tr qnbfinansbank.com finansbank.com.tr", "finansbank qnbbank =qnb"], ["Enpara", "enpara.com", "enpara"], ["DenizBank", "denizbank.com", "denizbank"], ["TEB", "teb.com.tr", "cepteteb =teb"], ["ING", "ing.com.tr ing.com ingbank.com.tr", "=ing ingbank"],
  ["Kuveyt Türk", "kuveytturk.com.tr kuveytturkyatirim.com.tr kuveytturkportfoy.com.tr", "kuveytturk"], ["Albaraka", "albaraka.com.tr albarakaturk.com.tr", "albaraka"], ["Türkiye Finans", "turkiyefinans.com.tr", "turkiyefinans"], ["Şekerbank", "sekerbank.com.tr", "sekerbank"], ["Papara", "papara.com", "papara"], ["PTT", "ptt.gov.tr pttavm.com", "=ptt pttkargo pttavm pttbank =hgs hgsodeme hgsbakiye hgsgecis"],
  ["e-Devlet", "turkiye.gov.tr", "edevlet evatandas turkiyegov =turkiye.gov"], ["Gelir İdaresi (GİB)", "gib.gov.tr", "gelirler gelirida =gib"], ["SGK", "sgk.gov.tr", "=sgk"], ["Emniyet / trafik cezası", "egm.gov.tr", "=egm trafikceza trafikborc emniyetgenel"], ["UYAP / adliye", "uyap.gov.tr adalet.gov.tr", "=uyap icradairesi"],
  ["Yurtiçi Kargo", "yurticikargo.com", "yurticikargo yurtici"], ["Aras Kargo", "araskargo.com.tr", "araskargo"], ["DHL / MNG Kargo", "dhlecommerce.com.tr mngkargo.com.tr dhl.com", "mngkargo dhlecommerce =dhl =mng"], ["Sürat Kargo", "suratkargo.com.tr", "suratkargo"], ["HepsiJet", "hepsijet.com", "hepsijet"], ["UPS", "ups.com ups.com.tr", "=ups"],
  ["Trendyol", "trendyol.com trendyolexpress.com trendyol-milla.com ty.gl dolap.com", "trendyol"], ["Hepsiburada", "hepsiburada.com hepsipay.com hb.biz", "hepsiburada"], ["n11", "n11.com", "=n11"], ["Amazon", "amazon.com.tr amazon.com amazon.de amazon.co.uk amazon.fr amazon.it amazon.es media-amazon.com amzn.to amzn.eu", "=amazon amazontr"], ["Çiçeksepeti", "ciceksepeti.com", "ciceksepeti"],
  ["sahibinden", "sahibinden.com", "sahibinden"], ["letgo", "letgo.com", "=letgo letgoguvenli"], ["Dolap", "dolap.com", "=dolap"], ["Migros", "migros.com.tr migroskurumsal.com money.com.tr", "migros"], ["A101", "a101.com.tr", "=a101 a101kapida a101indirim a101market"], ["BİM", "bim.com.tr", "=bim bimaktuel bimmarket"], ["ŞOK", "sokmarket.com.tr ceptesok.com", "sokmarket ceptesok"], ["CarrefourSA", "carrefoursa.com carrefour.com", "carrefour"],
  ["Getir", "getir.com", "=getir getiryemek"], ["Yemeksepeti", "yemeksepeti.com", "yemeksepeti"], ["Turkcell", "turkcell.com.tr superonline.net paycell.com.tr", "turkcell"], ["Vodafone", "vodafone.com.tr vodafone.com vodafone.net.tr vodafonepay.com.tr", "vodafone"], ["Türk Telekom", "turktelekom.com.tr", "turktelekom"],
  ["Netflix", "netflix.com", "netflix"], ["WhatsApp", "whatsapp.com whatsapp.net wa.me", "whatsapp"], ["Instagram", "instagram.com ig.me", "instagram"], ["Facebook", "facebook.com fb.com fb.me fb.watch meta.com messenger.com", "facebook"], ["Google", "google.com google.com.tr goo.gl youtube.com youtu.be gmail.com withgoogle.com forms.gle", "=google =gmail"], ["Apple", "apple.com icloud.com", "=icloud =apple appleid"], ["Microsoft", "microsoft.com live.com office.com outlook.com microsoftonline.com", "microsoft =outlook"], ["PayPal", "paypal.com paypal.me", "paypal"], ["Spotify", "spotify.com spotify.link", "spotify"], ["Telegram", "telegram.org t.me", "=telegram"], ["Steam", "steampowered.com steamcommunity.com", "steamcommun =steam"],
  ["Pazarama", "pazarama.com", "pazarama"], ["Gratis", "gratis.com", "=gratis"], ["obilet", "obilet.com", "=obilet"], ["TÜVTÜRK", "tuvturk.com.tr", "tuvturk"], ["Togg", "togg.com.tr", "=togg"], ["Teknofest / Baykar", "teknofest.org baykartech.com", "teknofest baykar selcukbayraktar"], ["Nüfus (NVİ)", "nvi.gov.tr", "nvirandevu =nvi"], ["MHRS", "mhrs.gov.tr", "mhrs"], ["Maliye / MASAK", "hmb.gov.tr", "=masak trmaliye maliyebildir maliyebilgi"], ["TOKİ", "toki.gov.tr", "toplukonut evsahibibasvuru =toki"], ["Karaca", "karaca.com", "=karaca"], ["Teknosa", "teknosa.com", "teknosa"], ["MediaMarkt", "mediamarkt.com.tr", "mediamarkt"], ["Coinbase", "coinbase.com", "coinbase"], ["Binance", "binance.com binance.tr", "binance"], ["Paribu", "paribu.com", "paribu"], ["BtcTurk", "btcturk.com", "btcturk"]
].map(x => ({ ad: x[0], resmi: x[1].split(" "), soz: x[2].split(" ") }));
const RESMI = new Map(); for (const m of MARKA) for (const r of m.resmi) if (!RESMI.has(r)) RESMI.set(r, m);
/** Adı içinde kurum adı geçen ama gerçek olan siteler: yanlış alarm denemesinde bulunanlar. */
const TANIDIK = new Set("karaca.com.tr yapikrediyayinlari.com.tr iskultur.com.tr garantiemeklilik.com.tr akbankgenclikakademisi.com akbanksanat.com trendyoltech.com hepsiburadastore.com microsoftstore.com googleusercontent.com whatsappbrand.com vodafone.de turkcellakademi.com teb.org.tr ziraat.com.tr iscep.com.tr maximiles.com.tr wingscard.com.tr worldcard.com.tr yapikrediyatirim.com.tr ykb.com cardfinans.com.tr denizbonus.com cepteteb.com.tr pttbank.com.tr dhl.com.tr trendyolgroup.com hepsiglobal.com macrocenter.com.tr migrostoptan.com nflx.it yapikrediyarinlarakartopu.com.tr".split(" "));
/** Bir harf farkla benzeyen ama kendi başına anlamlı ya da bilinen sözler. */
const YAYGIN = new Set("mediamart finance finances winance telegra telegraf telegraph garantis garantie okmarket birmarket halykbank instagrim spotif".split(" "));
/** Google ve Amazon'un ülke adresleri. */
const ULKE = /^(google|amazon)\.(com\.|co\.)?(?!tk$|ml$|ga$|cf$|gq$)[a-z]{2}$/;
/** Kurum adının yanına konan tuzak sözler. */
const YEM = "giris login odeme ode iade kampanya cekilis hediye dogrula guncelle onay basvuru teslim adres kargo destek musteri hizmet borc ceza sorgu indirim firsat kupon odul kazan guvenli satis pos param sigorta kredi aidat bakiye internet sube mobil online hesap kimlik sifre secure verify account update support pay prize gift bonus promosyon yardim basarili takip siparis fatura icra evrak belge vergi ihale panel yatirim aldin alisveris sepet randevu sorgu islem isle bireysel esube tahsilat taksit bugun sadece".split(" ");

/** Olağan sitelerde de çok geçenler: tek başına bir şey anlatmaz. */
const GENEL = new Set("online mobil internet support account destek hizmet panel pos sadece update pay bonus gift verify secure param kredi islem isle bakiye takip belge vergi prize login login ode iade adres satis kupon".split(" "));

function uzaklik(a, b) { // en çok 1 harf farkı ya da komşu iki harfin yer değiştirmesi
  if (a === b) return 0; const n = a.length, m = b.length; if (Math.abs(n - m) > 1) return 9; let i = 0; while (i < n && i < m && a[i] === b[i]) i++; let j = 0; while (j < n - i && j < m - i && a[n - 1 - j] === b[m - 1 - j]) j++;
  const x = n - i - j, y = m - i - j; return x <= 1 && y <= 1 ? 1 : x === 2 && y === 2 && a[i] === b[i + 1] && a[i + 1] === b[i] ? 1 : 9;
}
/** Adres hangi kurumun adını taşıyor: { m, nasil: "ad" | "harf" | "yazim" | "ic" } ya da null. Resmî adresler çağırandan önce ayıklanır. */
function benzetme(k, kok) {
  const goz = duzHarf(okunur(k)), uc = kok.slice(kok.indexOf(".")), govde = goz.endsWith(uc) ? goz.slice(0, -uc.length) : goz, parca = govde.split(/[^a-z0-9]+/).filter(Boolean);
  for (const m of MARKA) for (const r of m.resmi) if (r.length > 5 && ("." + govde.replace(/-/g, ".") + ".").includes("." + r.replace(/-/g, ".") + ".")) return { m, nasil: "ic" };
  const birlesik = govde.replace(/[^a-z0-9.]/g, ""), rakam = birlesik.replace(/0/g, "o").replace(/1/g, "l").replace(/3/g, "e").replace(/5/g, "s").replace(/rn/g, "m").replace(/vv/g, "w"), rakam2 = birlesik.replace(/0/g, "o").replace(/[1l]/g, "i").replace(/3/g, "e").replace(/5/g, "s");
  const harfli = goz !== k.toLowerCase();
  for (const m of MARKA) for (const s of m.soz) {
    if (s[0] === "=") { const t = s.slice(1); if (parca.includes(t)) return { m, nasil: harfli ? "harf" : "ad" }; }
    const t = s.replace("=", ""); if (s[0] !== "=" && birlesik.includes(t)) return { m, nasil: harfli ? "harf" : "ad" };
    const cev = p => p.replace(/0/g, "o").replace(/1/g, "l").replace(/3/g, "e").replace(/rn/g, "m").replace(/vv/g, "w"); if (s[0] === "=") { if (parca.some(p => p !== t && cev(p) === t)) return { m, nasil: "harf" }; continue; }
    if (t.length > 5 && (rakam.includes(t) || rakam2.split(".").some(p => p.startsWith(t.replace(/l/g, "i"))))) return { m, nasil: "harf" };
  }
  for (const m of MARKA) for (const s of m.soz) { const t = s.replace("=", ""); if (t.length < 7) continue; for (const p of parca) if (p !== t && !YAYGIN.has(p) && uzaklik(p, t) === 1) return { m, nasil: "yazim" }; }
  return null;
}

// ---- tek bağlantı ----------------------------------------------------------------------------------------------------------
const AGIR = 3, ORTA = 2, HAFIF = 1;
/** listede: ad → resmî listedeki karşılığı ya da "". Dönen: { d, konak, neden: [[ağırlık, başlık, açıklama]], kisa, tam }. */
function adresDenetle(s, listede, kat) {
  const a = coz(s); if (!a) return null; const icte = (kat || 0) < 3 ? icAdres(a) : ""; if (icte) { const y = adresDenetle(icte, listede, (kat || 0) + 1); if (y) { y.ham = s; y.neden.push([0, "Yönlendirme bağlantısı", a.konak + " üstünden açılıyor, asıl adres " + y.konak + "."]); return y; } }
  const n = [], ek = (g, b, c) => n.push([g, b, c]), y = { ham: s, tam: a.tam, konak: okunur(a.konak), ham_konak: a.konak, kok: a.kok, neden: n, kisa: false, kurum: "" };
  const bitir = d => { y.d = d; n.sort((x, z) => z[0] - x[0]); return y; }, b = listede ? listede(a.konak) : "", uc = a.konak.split(".").pop(), resmi = RESMI.get(ustu(a.konak, RESMI)) || (ULKE.test(a.kok) ? RESMI.get(a.kok[0] === "g" ? "google.com" : "amazon.com") : undefined), kurum = KURUM[a.konak.split(".").slice(-2).join(".")];
  if (b) ek(9, "Resmî zararlı adres listesinde", "Siber Güvenlik Başkanlığı “" + okunur(b) + "” adresini zararlı olarak yayımlamış.");
  if (a.once) ek(AGIR, "Adres gizlenmiş", "“@” işaretinden önceki “" + a.once.slice(0, 40) + "” yalnız göz boyuyor. Bağlantı aslında " + y.konak + " adresine gidiyor.");
  if (/^[\d.]+$|:/.test(a.konak)) { ek(AGIR, "Adı olmayan adres", "Site adı yerine sayılardan oluşan bir adres var. Bankalar ve kurumlar böyle bağlantı göndermez."); return bitir("kirmizi"); }
  y.kisa = KISALTAN.has(a.konak); if (y.kisa && !b) { ek(ORTA, "Kısaltılmış bağlantı", "Nereye gittiği görünmüyor. Açmadan önce gerçek adresini öğren."); return bitir(a.once ? "kirmizi" : "sari"); }
  if (!b && !a.once && ustu(a.konak, HERKES)) { ek(0, "Sayfayı herkes yazabilir", "“" + ustu(a.konak, HERKES) + "” tanınan bir site, ama içindeki sayfayı ya da hesabı kimin açtığını bilemeyiz. Orada kart, şifre ya da kod isteniyorsa verme."); return bitir("gri"); }
  if (!b && !a.once && (resmi || kurum)) { y.kurum = resmi ? resmi.ad : kurum; if (a.sema === "http") ek(HAFIF, "Şifresiz bağlantı", "Adres “http” ile başlıyor. Bilgi girmeden önce adresi kendin yazarak aç."); ek(0, resmi ? resmi.ad + " adresi" : "Kurumsal uzantı", resmi ? "“" + a.kok + "” bu kurumun bildiğimiz resmî adresi." : "“." + a.konak.split(".").slice(-2).join(".") + "” uzantısını yalnız " + (kurum === "devlet kurumu" ? "devlet kurumları" : kurum + " türü kurumlar") + " alabilir."); return bitir("yesil"); }
  const taklit = TANIDIK.has(a.kok) ? null : benzetme(a.konak, a.kok), bedava = ustu(a.konak, BEDAVA), acik = bedava || ustu(a.konak, UCRETSIZ), goz = duzHarf(y.konak), yem = YEM.filter(x => goz.split(/[.-]/).some(p => p === x || x.length > 3 && p.includes(x))), kotu = KOTU_UZ.has(uc);
  if (taklit) {
    const r = taklit.m.resmi[0], g = taklit.nasil !== "ad" || acik || UZANTI.has(uc) || yem.some(x => !duzHarf(taklit.m.ad).includes(x));
    ek(g ? AGIR : ORTA, taklit.m.ad + (g ? " adına benzetilmiş" : " adı geçiyor"), taklit.nasil === "harf" ? "Bazı harfler benzeriyle değiştirilmiş. Gerçek adres " + r + "." : taklit.nasil === "yazim" ? "Bir harfi farklı yazılmış. Gerçek adres " + r + "." : taklit.nasil === "ic" ? "Gerçek adres başa yazılmış, ama site aslında " + okunur(a.kok) + "." : "Bu, kurumun bildiğimiz resmî adresi değil. Resmî adresi " + r + ".");
  }
  if (y.konak !== a.konak && !(taklit && taklit.nasil === "harf")) { const k = /[^\u0000-\u024f]/.test(y.konak) && /[a-z]/.test(y.konak.replace(/\.[a-z]+$/, "")); ek(k ? AGIR : HAFIF, k ? "Karışık alfabe" : "Türkçe ya da yabancı harfli adres", k ? "Adreste göze aynı görünen yabancı harfler var." : "Adres gerçekte “" + a.konak + "” diye kayıtlı. Harflerine dikkat et."); }
  const on = okunur(a.kok).split(".")[0]; if (on !== "gov" && /(^|-)gov(-?tr)?(-|$)|[a-z]{4}gov(tr)?$/.test(on)) ek(ORTA, "Devlet sitesi gibi gösterilmiş", "Adında “gov” geçiyor ama “.gov.tr” ile bitmiyor. Türkiye'de devlet kurumlarının siteleri .gov.tr ile biter.");
  if (/^\d{9,}$/.test(on)) ek(ORTA, "Sayılardan oluşan ad", "Kurumlar ve mağazalar böyle bir site adı kullanmaz.");
  if (kotu) ek(ORTA, "“." + uc + "” uzantısı", "Ucuz olduğu için sahte sitelerde çok kullanılıyor.");
  if (bedava) ek(ORTA, "Bedava ağ adresi", "“" + bedava + "” evdeki bilgisayarlara verilen bedava adreslerden. Banka, mağaza ya da kurum bunu kullanmaz."); else if (acik && !taklit) ek(HAFIF, "Ücretsiz sayfa", "“" + acik + "” üstünde isteyen herkes dakikalar içinde sayfa açabilir.");
  if (/\.(apk|xapk|apks|exe|scr|bat|msi|jar|vbs|iso)$/i.test(a.yol)) ek(AGIR, "Dosya indiriyor", "Bağlantı doğrudan bir uygulama ya da program indiriyor. Uygulamayı yalnız Google Play'den kur.");
  if (a.kapi) ek(ORTA, "Alışılmadık kapı", "Adreste “:" + a.kapi + "” var. Tanınan sitelerde görülmez.");
  if (a.konak.split(".").length > 5 || a.konak.length > 55) ek(HAFIF, "Çok uzun adres", "Uzun adresler asıl site adını gizlemek için kullanılır. Asıl site: " + okunur(a.kok) + ".");
  if ((okunur(a.kok).split(".")[0].match(/-/g) || []).length > 1) ek(HAFIF, "Çok tireli adres", "Sahte siteler kurum adına benzemek için tireyle sözcük ekler.");
  if (a.sema === "http") ek(HAFIF, "Şifresiz bağlantı", "Adres “https” değil “http” ile başlıyor. Bu sayfaya bilgi girme.");
  const guclu = yem.filter(x => !GENEL.has(x)), dusuk = UZANTI.has(uc) || uc === "info" || acik; if (!taklit && (yem.length > 1 || guclu.length && dusuk)) ek(guclu.length && dusuk ? ORTA : HAFIF, "Tuzak sözler", "Adreste “" + yem.slice(0, 3).join("”, “") + "” geçiyor.");
  const t = n.reduce((x, z) => Math.max(x, z[0]), 0), top = n.reduce((x, z) => x + z[0], 0); return bitir(t >= 3 || top >= 4 ? "kirmizi" : t === 2 || top >= 2 ? "sari" : "gri");
}

// ---- mesajın kendisi --------------------------------------------------------------------------------------------------------
/** [kod, ağırlık, başlık, açıklama, kalıp]. Metin küçük harfe ve Türkçesiz yazıma indirilmiş olarak aranır. */
const ISARET = [
  ["kod", 3, "Kod ya da şifre istiyor", "Hiçbir banka, kargo ya da devlet kurumu şifre, kart bilgisi veya telefona gelen kodu istemez.", /(?<!wifi |wi-fi |kapi |modem )(sifre|parola|cvv|cvc|kart (numara|bilgi)|dogrulama kod|onay kod|sms kod|gelen kod|kodu|m-?pin)[^.!?\n]{0,60}(gonder|ilet|soyle|paylasir|paylasin|paylas(?!ma)|yazar ?mi|atar? ?mi|at(in|iver)|okur? ?mu)|(?<!wifi |wi-fi |kapi |modem )(sifre|parola)(n|niz|ni|nizi|nizle|sini)\b[^.!?\n]{0,40}(\byaz(in|ip|iniz)?\b|\bgir(in|erek|iniz|ip)\b|\bver(in|iniz)?\b|onay|zarf|teslim)|kart(i|in|iniz)?(n|nizin)? (numara|bilgi|sifre)[^.!?\n]{0,60}(\byaz|\bgir(?!ild)|gonder|gerek|lazim|tahsil|dogrula|\bver(in|iniz)?\b)|(uc|alti|dokuz|\d) hane[^.!?\n]{0,40}(kod|oku|soyle|yaz|gonder|\bat)|gelen (sms )?kodu (gir|yaz|ver|paylas(?!ma)|paylasman)|kod(unu|unuzu) ver\b|(karekod|qr|kodu)[^.!?\n]{0,20}okut[^.!?\n]{0,40}(hesab|baglan)/],
  ["uzak", 3, "Uzaktan bağlanma programı", "Bu programla telefonunu ya da bilgisayarını başkası yönetebilir. Tanımadığın biri istiyorsa kurma.", /any ?desk|team ?viewer|alpemix|rust ?desk|quick ?support|ammyy|ekran(ini|inizi|inizin)? paylas|uzaktan (destek|baglan|eris|yardim)|(bilgisayar|telefon|cihaz)iniza[^.!?\n]{0,30}(baglanma|gonderecegimiz program)/],
  ["savci", 3, "Polis, savcı ya da mahkeme adı kullanılıyor", "Polis ve savcı telefonla ya da mesajla para, altın veya hesap bilgisi istemez. Şüphedeysen 112'yi ara.", /(savci|baskomiser|komiser|terorle mucadele|teror orgutu|fetö|feto|masak|siber suclar)[^\n]{0,140}(hesab|para|altin|ziynet|bilgi|arayin|sorustur|adiniz|kimlig)|adiniza?[^\n]{0,40}(sorusturma|hat acil|hesap acil)|(emniyet|jandarma|istihbarat|polis|siber suc|mufettis)[^\n]{0,170}(paran|parayi|altin|\bceza|gorevliye|gozalti|hesaba|sivil)|uyusturucu[^\n]{0,80}(polis|savci|karakol)|kimlig[^\n]{0,30}(kopyalan|calin)[^\n]{0,80}(para|hesab|arayin)/],
  ["yakin", 3, "Yakının gibi yazan biri olabilir", "“Yeni numaram bu” deyip para isteyenler çok. Para göndermeden önce yakınını eski numarasından ara.", /(yeni numaram|numaram degisti|telefonum (bozul|kirildi|suya|calindi))[^]{0,220}(para|iban|havale|eft|odeme|borc|gonder|lira|tl)|(numaram[^\n]{0,30}(kaydet|yeni)|eskisi bozul)[^]{0,120}(\d ?(tl|lira|bin)|para|odeme)|yanlislikla[^\n]{0,40}(gonder|yolla|yatir)[^\n]{0,60}(geri|iade|iste)|(anne|baba|abi|abla|teyze|amca|dayi|hala)[^\n]{0,60}(acil|hemen)[^\n]{0,80}(para|iban|havale|lira|tl)/],
  ["kazanc", 3, "Kolay kazanç vaadi", "Garantili kazanç ve “evden günlük para” vaatleri dolandırıcılığın en yaygın türlerinden.", /(garanti(li)?|kesin|risksiz) (kazanc|kar|getiri)|gunluk \d[\d.,]* ?(tl|lira|₺|dolar|usd)[^\n]{0,60}kazan|(evden|telefondan|ek is)[^\n]{0,80}(gunluk|haftalik|kazan)[^\n]{0,60}(tl|lira|₺|dolar)|(video|reel|gorsel|otel|urun)[^\n]{0,30}(begen|puanla|yorum)[^\n]{0,60}(kazan|odeme|ucret)|yatirim (danisman|grub|firsat)[^\n]{0,120}(kazan|getiri|kat)|(getiri|kazanc)[a-z]*[^\n]{0,20}garanti|(ayda|haftada|gunde) yuzde \d|(her gun|ucretsiz|kesin|vip)[^\n]{0,40}(hisse|borsa|sinyal)|(uzaktan|evden|evinizde)[^\n]{0,80}(haftalik|gunluk|gunde|kazan)[^\n]{0,60}(tl|lira|₺|dolar|euro|garanti)|\btl yatir[^\n]{0,40}kazan|uyurken (para )?kazan|(haftalik|aylik|gunluk) yuzde \d+[^\n]{0,15}(gelir|kar|kazanc|getiri)|para(sini|ni|nizi) (ikiye |uce )?katla|bin (lirayi|tl.yi) [^\n]{0,15}bin (lira|tl)/],
  ["odul", 2, "Hediye ya da çekiliş", "Katılmadığın çekilişten ödül çıkmaz. Kampanyayı kurumun kendi uygulamasından denetle.", /cekilis[^\n]{0,60}(kazan|hak)|tebrikler|hediye (cek|kart|kazan)|odul(unuz|u)? (kazan|hazir|al)|(iphone|gb internet|market ceki|akaryakit)[^\n]{0,50}(hediye|kazan|bedava|ucretsiz)|(hediye|kazan|bedava|ucretsiz)[^\n]{0,50}(iphone|gb internet|market ceki|akaryakit)|sosyal (yardim|destek)[^\n]{0,60}(basvur|onay|al)/],
  ["iade", 2, "İade ya da aidat geri ödemesi", "Kart aidatı ve iade için bağlantıya tıklayıp kart bilgisi girilmez.", /(aidat|kart ucret|dosya masraf|vergi|fazla odeme|hesap isletim)[^\n]{0,60}(iade|geri)|iade[^\n]{0,60}(tikla|link|baglanti|basvur|iban|kart(iniz)? (bilgi|numara))/],
  ["ceza", 2, "Ceza, borç ya da icra korkutması", "Ceza ve borçlarını yalnız e-Devlet'ten ya da GİB'in kendi uygulamasından gör ve öde.", /(trafik|hgs|ogs|gecis|vergi|sgk|kopru)[^\n]{0,40}(ceza|borc(?!u? yok)|ihlal)|(icra|haciz|avukat|yasal (islem|takip)|dava)[^\n]{0,80}(basla|acil|odem|uygulan|tarafiniza|dosya)|cezali gecis/],
  ["kargo", 2, "Kargo bahanesi", "Kargo firmaları teslimat için bağlantıdan ödeme ya da kart bilgisi istemez. Takip numarasını firmanın kendi sitesinde ara.", /(kargo|paket|gonderi|teslimat)[^\n]{0,90}(teslim edileme|adres[^\n]{0,20}(eksik|hatali|yanlis|guncelle|onay|dogrula)|bekle(tiliyor|mede)|iade edilecek|ucret(?!siz)|gumruk|odeme(?! alinacak)|depo)/],
  ["hesap", 2, "Hesabın kapanacak korkutması", "Bu tür uyarılarda bağlantıya tıklama, uygulamayı kendin açıp bak.", /(hesab|kart|hatt|uyelig|abonelig|kimlig|bankacilig|whatsapp|instagram)[^\n]{0,50}(kapat|askiya|bloke|kisitla|iptal|dondurul|kilitlen|silinecek|suresi dol)(?!(d|il)i\b| edildi)/],
  ["onodeme", 2, "Önce para istiyor", "Hizmeti, ürünü ya da parayı görmeden masraf, vergi, kapora yatırma. Gerçek kurum bunu mesajla istemez.", /(ucret|masraf|bedel|depozito|kapora|\bon odeme|harci|harc |vergi|kefalet|pesinat|malzeme para|kargo ucret|dosya para|yarisi)[^.!?\n]{0,70}(yatir(?!ild|abil)|gonder(in|ir|ebil|men|sen)|iste(niyor|mektedir|yor)|ode(yin|yiniz|men gerek|meniz (gerek|lazim|sart|halinde)|mel|r mis|mesi yap)|\bat(in|ar)|gerek|aliyoruz|havale|karsilar|pesin|simdi)|kapora[^\n]{0,60}(\bat|yatir|ayir)|\b(pesin|on odeme)[^\n]{0,40}(gonder|yatir|\d)|\d ?tl,? pesin|yarisi pesin/],
  ["havale", 2, "Para göndermeni istiyor", "Göndermeden önce isteyen kişiyi ya da kurumu, kendi bildiğin numaradan arayıp sor.", /\biban[^.!?\n]{0,50}(gonder(?!di)|yatir(?!abil|ild)|\bat(in|ar(?!san)|iyor|iver)|ode(yin|yiniz)|aktar|bagis)|(para|tl|lira|kira|fatura|bagis|taksit|ucret)[a-z]*[^.!?\n]{0,70}hesab(a|imiza)\b[^.!?\n]{0,40}(gonder|yatir(?!abil|ild)|\bat(in|ar)|havale|aktar)|su hesaba|\d ?(tl|lira|dolar|euro|bitcoin)[^.!?\n]{0,25}(gonderir|gondermez|gonderebil|yatirin|yatirmaniz|\bat\b,?)|(acil|hemen)[^.!?\n]{0,30}(para|\d ?(bin )?(tl|lira))[^.!?\n]{0,20}(lazim|gonder|\bat)|hediye kart[^\n]{0,40}(kod|gonder)/],
  ["yenihesap", 2, "Hesap numarası değişmiş deniyor", "Firma, okul ya da ev sahibi adına “yeni IBAN” yollayıp ödemeyi kendine çekenler var. Eski numarasından arayıp sor.", /yeni (iban|hesab)|(banka )?hesab(i|imiz|imizin)[^\n]{0,15}(degis|kapan)/],
  ["kirala", 3, "Hesabını kullanmak istiyor", "Hesabını ya da kartını başkasına kullandırırsan dolandırıcılığa ortak sayılabilirsin. Sakın verme.", /(hesab|iban|kartin)[^\n]{0,25}(kirala|kirali|kullandir)/],
  ["gizli2", 2, "Kimseye söyleme diyor", "Gizli tutmanı ya da telefonu kapatmamanı isteyen kişi, yakınlarının seni uyarmasını engellemek istiyordur.", /kimseye (soyleme|anlatma|bahsetme|haber verme)|gorusme(miz)? gizli|(telefonu kapatma|hattan ayrilma|hatta kal)/],
  ["tehdit", 3, "Korkutarak para istiyor", "Para gönderirsen istekler sürer. Yanıt verme, ekran görüntüsü al, 112'yi ara ya da polise git.", /(borc|para)[^\n]{0,60}(adamlarimiz|evinize gelecek|kotu olur)|(fidye|dosyalarin)[^\n]{0,80}bitcoin|(fotograf|goruntu|kamera|video)[^\n]{0,90}(ailen|rehber|yayin|yayar|yolla|gonder|paylas)[^\n]{0,90}(\d ?(tl|lira|dolar)|bitcoin|para )/],
  ["duygu", 2, "Duygularını kullanıyor olabilir", "Yüz yüze tanımadığın biri para istiyorsa durum acıklı ya da acil görünse bile gönderme. Bir yakınına danış.", /(seviyorum|canim|askerim|tanismak)[^\n]{0,130}(param|para |\btl|gumruk|kargo ucret|vergi|bilet|borsa|kazan)|(hastane|ameliyat|\bkaza |karakol|hasta cocug|yardim edin)[^\n]{0,130}(para|\btl|ucret|havale|iban|kefalet)/],
  ["kredi", 2, "Kolay kredi vaadi", "Banka krediden önce masraf istemez, kredi notu parayla yükseltilmez. Yalnız bankanın kendi uygulamasından başvur.", /kefilsiz|kredi notu[^\n]{0,40}(yuksel|bakil|sil)|(hizli|aninda|dusuk faizli) kredi|findeks[^\n]{0,30}sil/],
  ["ucuz", 2, "Gerçek olamayacak kadar ucuz", "Piyasanın çok altındaki altın, döviz ve ürün teklifleri tuzaktır. Nakitle buluşmaya gitme.", /(altin|doviz|define)[^\n]{0,90}(ucuz|bozdur|piyasa)|yuzde (8|9)\d indirim|%(8|9)\d indirim|sinavsiz/],
  ["istek", 2, "Onay vermeni istiyor", "Gelen isteği onaylarsan para sana gelmez, senden çıkar. Tanımadığın isteği reddet.", /(gelen )?istegi onayla|onay(la|iniz)?[^.!?\n]{0,20}(demeniz|basmaniz|vermeniz)[^.!?\n]{0,15}yeter|telefonunuza[^.!?\n]{0,20}onay dus/],
  ["acele", 1, "Acele ettiriyor", "“Hemen”, “son gün” gibi sözler düşünmeni engellemek içindir.", /\bhemen\b|\bacil\b|son (gun|saat|sans|\d+ ?(saat|dakika|gun))|24 saat|aksi (halde|takdirde)|bugun son|vakit kaybetme|derhal/],
  ["iban", 2, "Para gönderilecek hesap var", "Mesajda IBAN var. Göndermeden önce kişiyi ya da firmayı bildiğin numaradan ara.", /\btr ?\d{2}(?: ?\d){20,22}\b/],
  ["kur", 3, "Dışarıdan uygulama kurdurmak istiyor", "Uygulamayı yalnız Google Play'den kur. Mesajla gelen .apk dosyaları bankacılık bilgilerini çalabilir.", /\.apk\b|bilinmeyen kaynak|play protect[^\n]{0,30}kapat/]
];
/** Tek tek olağan sayılan parçalar. Bir istek, para ya da bilgiyle ve yabancı birinin ağzıyla yan yana gelince "birlesik" işareti olur: kalıbı hiç görülmemiş tuzaklar için. */
const PARCA = {
  para: /\d ?(bin )?(tl|lira|₺|euro|dolar)\b|\b(para(yi|si|sini|m)?|nakit|borc|ucret|odeme|kaparo|kapora|bitcoin|papara|bagis|masraf|havale|dekont)/,
  bilgi: /\bkart(iniz|inizi|in|ini)?\b[^.\n]{0,20}(numara|yuz|ust|ver|sifre|foto|bilgi|dogrula)|bankamatik|sifre|\d hane|(uc|alti) hane|\btc\b|kizlik|kimlik (bilgi|foto|numara)|e-devlet (bilgi|sifre)|\biban|gelen kod/,
  iste: /yatir(in|iniz|inca|iyorsun|man)|\b(gonder|yolla)(in|iniz|en|ir misin|yin|yiver)?\b|\bat(in|ip|ar misin|iver)?\b|ver(in|iver|ir misin|ebilirsin)|ode(yin|yiniz|me yap|men)|lazim|gerekiyor|gerekli|\bsart\b|iletin|yazman|paylasman|dogrula|\bbas(ip|in)\b|bagla(n|nin|nmamiz)|yukle(yin|yip)|calistir|cevirin|gecir(in|iver)|ayir(in|t)|tasiyin|ucret(i|leri) var|istiyor|kapatmaz|cekebil|hesap acma/,
  kisi: /\bben\b[^.\n]{0,40}|ariyoruz|ariyorum|yaziyorum|[a-z]{4,}(dan|den) [a-z]{3,},|adina|hocam|sayin|\bekibimiz|temsilci|gorevli|memur|vakfimiz|kurumdan|destek kaydi|yeni tanistik|sahsi hesab|kisisel hesab|hesabima/,
  vaat: /(para|lira|tl|haftalik|uyurken|hemen)[^.\n]{0,30}kazan|katina|katladi|(haftalik|aylik|gunluk) yuzde|burs cikti|hediye|talihli|yari fiyat|tazminat|parasini geri|puan[^.\n]{0,40}(nakd|nakit|tl)|(her|saatte)[^.\n]{0,20}\d+ lira|bin lira|son kontenjan|son \d+ kisi|ilk (bes|on|\d+) kisi|sen de dene/,
  korku: /supheli|hack|virus|fidye|ihlal|kaldirilma|zorunlu|evinize gel|karakol|engellemek|suresi bit|kapandi|tespit ettik|size ait degilse|calindi|degistirdim|hasta\b/
};
function birlesik(s, ad) {
  const v = a => PARCA[a].test(s) ? 1 : 0, p = v("para"), b = v("bilgi"), i = v("iste"), k = v("kisi"), t = v("vaat"), q = v("korku"), ucuz = ad.some(x => x.d !== "yesil" && UZANTI.has(x.kok.split(".").pop()));
  return ucuz && (p || b || i || t || q) || i && (p || b) && p + b + k + t + q >= 3 || i && p && (t || /borc(unuz|umuz)|onceden|\bonce\b[^.\n]{0,30}(yatir|para|gonder)/.test(s)) || i && b && (k || q) || i && q && k || t && p && i || p && q && k;
}
/** "Sizden asla para istemeyiz" türü gerçek uyarı. Tuzak mesajın sonuna da yazılabilir: yalnız bağlantı, para ve bilgi isteği yoksa sayılır. */
const UYARI = /(asla|hicbir zaman|sizden)[^\n]{0,80}iste(mez|meyiz)|tiklamayin|dolandiricilara karsi/, ISTEK = /(gonder|yatir|aktar|havale et|odeyin|girin|yazin|bildirin|teslim edin)/;
/** "Kodu kimseyle paylaşmayın" diye biten gerçek doğrulama mesajı. */
const DOGRU_KOD = /(kod|sifre)[^\n]{0,80}(kimseyle|kimse ile|3\. kisi|ucuncu kisi|baskasiyla)[^\n]{0,30}paylasma/;
const sozYap = m => duzHarf(String(m || "").replace(GIZLI, "").replace(BAG, " ")).replace(/[ \t]+/g, " ");
function mesajDenetle(m) {
  const s = sozYap(m), l = [], kod = DOGRU_KOD.test(s); if (UYARI.test(s) && !ISTEK.test(s) && !baglantilar(m).length) return l;
  for (const x of ISARET) if (x[4].test(s) && !(x[0] === "kod" && /\b(randevu|sira|bilet|rezervasyon) (kod|numara)|\b\d{4}['’ ]?(e|a|ye|ya) (sms )?(gonder|at)/.test(s)) && !(kod && (x[0] === "kod" || x[0] === "acele"))) l.push({ kod: x[0], g: x[1], ad: x[2], not: x[3] });
  if (/\.apk\b/i.test(m) && !l.some(x => x.kod === "kur")) { const x = ISARET.find(y => y[0] === "kur"); l.push({ kod: x[0], g: x[1], ad: x[2], not: x[3] }); }
  if (kod) l.push({ kod: "dogrulama", g: 0, ad: "Doğrulama kodu mesajı", not: "Bu kodu arayan ya da yazan hiç kimseye söyleme. Sen istemediysen birisi hesabına girmeye çalışıyor olabilir." });
  if ((String(m).match(GIZLI) || []).length > 2) l.push({ kod: "gizli", g: 1, ad: "Görünmeyen harfler", not: "Mesajın içine süzgeçleri atlatmak için görünmeyen harfler konmuş." });
  return l.sort((a, b) => b.g - a.g);
}

const SIRA = { gri: 0, yesil: 0, sari: 1, kirmizi: 2 };
/** Bütün mesaj. Bağlantısız mesajda yalnız sözlere bakılır. */
function denetle(metin, listede) {
  metin = String(metin || "").slice(0, 20000); const ad = [], gor = new Set(); for (const s of baglantilar(metin)) { const y = adresDenetle(s, listede); if (y && !gor.has(y.tam)) { gor.add(y.tam); ad.push(y); } }
  return topla(ad, mesajDenetle(metin), metin);
}
function topla(ad, m, metin) {
  if (metin && !m.some(x => x.g >= 2) && !ad.some(x => x.d === "yesil") && !m.some(x => x.kod === "dogrulama")) { const s = sozYap(metin); if (!(UYARI.test(s) && !ISTEK.test(s)) && birlesik(s, ad)) m = m.concat([{ kod: "birlesik", g: 2, ad: "Şüpheli sözler bir arada", not: "Para ya da bilgi isteyen, acele ettiren ya da çok iyi görünen sözler yan yana. Göndereni bildiğin bir numaradan ara." }]); }
  const g = m.filter(x => x.kod !== "acele" && x.kod !== "gizli").reduce((a, x) => Math.max(a, x.g), 0), acele = m.some(x => x.kod === "acele"), sozlu = g + (acele && g > 0 ? 1 : 0), kotu = ad.reduce((a, x) => Math.max(a, SIRA[x.d]), 0), hepsiResmi = ad.length > 0 && ad.every(x => x.d === "yesil");
  let d = kotu === 2 ? "kirmizi" : kotu === 1 ? "sari" : hepsiResmi ? "yesil" : "gri";
  // Bir orta işaret tek başına sarı yapar; ağır istek (şifre, uzaktan bağlanma, savcı…), şüpheli bağlantı ya da para isteğiyle birlikte ikinci bir işaret kırmızı
  const orta = m.filter(x => x.g === 2), para = orta.some(x => /^(onodeme|havale|yenihesap|istek|iban)$/.test(x.kod));      // kargo ile ücret yan yana gerçek gümrük mesajında da geçer
  if (g >= 3 || para && orta.filter(x => x.kod !== "kargo").length > 1) d = "kirmizi"; else if (sozlu >= 2 && kotu === 1) d = "kirmizi"; else if (sozlu >= 2 && d !== "kirmizi" && !(hepsiResmi && g < 3)) d = "sari"; else if (acele && d === "gri" && ad.length) d = "sari";
  return { d, ad, m };
}
if (typeof module !== "undefined") module.exports = { denetle, topla, adresDenetle, mesajDenetle, baglantilar, coz, kokAd, puny, okunur, duzHarf, benzetme, MARKA, KISALTAN, RESMI, UCRETSIZ, IKILI };
