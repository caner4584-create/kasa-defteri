"use strict";
/* Telefondaki öbür uygulamaların içinde arama: "YouTube'da Barış Manço aç". uygAraCoz saf; sınaması sinama/komut.js. */
const UYGL = [
  ["YouTube Müzik", "youtube (?:muzik|music)", "com.google.android.apps.youtube.music", "https://music.youtube.com/search?q=", true], ["YouTube", "you ?tube", "com.google.android.youtube", "https://www.youtube.com/results?search_query="], ["Spotify", "spotify", "com.spotify.music", "https://open.spotify.com/search/", true],
  ["Google Haritalar", "(?:google )?(?:haritalar|maps)", "com.google.android.apps.maps", "geo:0,0?q="], ["Play Store", "(?:google )?play ?store|play magaza", "com.android.vending", "market://search?q="], ["Netflix", "netflix", "com.netflix.mediaclient", "https://www.netflix.com/search?q="],
  ["Instagram", "instagram|insta", "com.instagram.android", "https://www.instagram.com/explore/search/keyword/?q="], ["TikTok", "tik ?tok", "com.zhiliaoapp.musically", "https://www.tiktok.com/search?q="], ["Facebook", "facebook|face", "com.facebook.katana", "https://www.facebook.com/search/top?q="], ["X", "twitter", "com.twitter.android", "https://twitter.com/search?q="], ["Pinterest", "pinterest", "com.pinterest", "https://www.pinterest.com/search/pins/?q="],
  ["Trendyol", "trendyol", "trendyol.com", "https://www.trendyol.com/sr?q="], ["Hepsiburada", "hepsi ?burada", "com.pozitron.hepsiburada", "https://www.hepsiburada.com/ara?q="], ["Amazon", "amazon", "com.amazon.mShop.android.shopping", "https://www.amazon.com.tr/s?k="], ["n11", "n ?11", "com.dmall.mfandroid", "https://www.n11.com/arama?q="], ["Sahibinden", "sahibinden(?: nokta com| com)?", "com.sahibinden", "https://www.sahibinden.com/kelime-ile-arama?query_text="],
  ["Vikipedi", "vikipedi|wikipedi(?:a)?", "org.wikipedia", "https://tr.wikipedia.org/w/index.php?search="], ["Ekşi Sözlük", "eksi(?: sozluk)?", "", "https://eksisozluk.com/?q="]
];
const UFIIL = "(?:ara|arat|arar|bul|bulur|ac|acar|cal|calar|goster|gosterir|izle|dinle|izlet|dinlet|bak)(?: ?(?:misin|sana|bana))?", UEK = "(?: ?(?:da|de|ta|te|dan|den|tan|ten))";
/** Kalan sözden arama yazısı: baştaki "bana", sondaki "-yı", "videosunu" gibi ekler kalkar. */
const araYaz = x => x.replace(/^\s*(?:bana|git|gidip|hadi|lütfen|şu)\s+/iu, "").replace(/\s+(?:diye|için)\s*$/iu, "").replace(/\s+(?:ı|i|u|ü|yı|yi|yu|yü|nı|ni|nu|nü)\s*$/iu, "").replace(/\s+/g, " ").trim();
function uygAraCoz(metin) {
  const q = new Soz(metin).q; if (/ (?:hatirlat\w*|listeye|listeme|not (?:al|et|ekle)|alarm|harcadim|odedim|aldim|verdim|mesaj) /.test(q)) return null; const f = new RegExp(" " + UFIIL + "(?: lutfen)? $"); if (!f.test(q)) return null;
  for (const u of UYGL) { const s = new Soz(metin), r = new RegExp(" (?:" + u[1] + ")(?: uygulamasin)?" + UEK + "(?= )"); if (u[0] === "Ekşi Sözlük" ? !/ eksi ?sozluk/.test(q) : !r.test(q)) continue; s.al(r); const v = s.al(f)[0], y = araYaz(s.metin); return y ? { is: "uygAra", u: u[0], m: y, cal: !!u[4] && / (?:cal|dinle|ac)/.test(v) } : { is: "ac", ad: u[0] }; }
  const m = /^\s*(.+?)\s+uygulamasında[n]?\s+(.+)$/iu.exec(String(metin).replace(/[?!.]+\s*$/, "")); if (m) { const s = new Soz(m[2]); if (s.al(f) && araYaz(s.metin)) return { is: "uygAra", u: m[1], m: araYaz(s.metin) }; } return null;
}
if (typeof module !== "undefined") module.exports = { uygAraCoz };

// ---- işler ------------------------------------------------------------------------------------------------------------------------
/** Uygulamada arar. Adresi bilinmeyen uygulama açılır, aranacak söz panoya konur. */
function uygAra(k) {
  if (!yerelVar("uygAra")) return de("Bunun için uygulamanın yeni sürümünü kurman gerekiyor."); let u = UYGL.find(x => x[0] === k.u), p = u && u[2], ad = k.u;
  if (!u) { const b = adBul(k.u, cozJ(yerel("uygulamalar"), [])); if (!b || !b.tam) return de(`“${k.u}” adında bir uygulama bulamadım.`, { d: [["webde", "İnternette ara", k.m]] }); p = b.o.p; ad = b.o.ad; u = UYGL.find(x => x[2] === p); }
  const s = yerel("uygAra", p, u ? u[3] : "", k.m, !!k.cal); de(s === "cal" ? `${ad}: “${k.m}” çalınıyor.` : s === "ara" ? `${ad} içinde “${k.m}” aranıyor.` : s === "web" ? `${ad} kurulu değil, sitesinde “${k.m}” aranıyor.` : s === "pano" ? `${ad} açılıyor. “${k.m}” panoda, arama kutusuna basılı tutup yapıştır.` : `${ad} açılamadı.`, { sessiz: s !== "pano" && !!s });
}
/** "Migros'ta süt ara": adı geçen, telefonda kurulu bir uygulamaysa onda arar. Kalıbı taşımayan ya da kurulu olmayan için false. */
function uygYakala(metin) {
  const m = /^\s*(\S+(?:\s+\S+)?)['’](?:da|de|ta|te)\s+(.+)$/iu.exec(String(metin || "").replace(/[?!.]+\s*$/, "")); if (!m) return false; const s = new Soz(m[2]); if (!s.al(new RegExp(" " + UFIIL + " $"))) return false; const y = araYaz(s.metin), b = y && adBul(m[1], cozJ(yerel("uygulamalar"), []));
  if (!b || !b.tam || b.i !== 0) return false; uygAra({ u: b.o.ad, m: y }); return true;
}
