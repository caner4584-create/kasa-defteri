"use strict";
/* Tatlı Podcast — ekrana bağlı olmayan işler: süre ve tarih yazımı, açıklamadan konu başlıkları, OPML, bağlantı çözme. */

const kac = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** 3725 → "1:02:05" */
function saat(sn) {
  sn = Math.max(0, Math.floor(sn || 0)); const h = Math.floor(sn / 3600), d = Math.floor(sn / 60) % 60, s = sn % 60, i = n => String(n).padStart(2, "0");
  return h ? h + ":" + i(d) + ":" + i(s) : d + ":" + i(s);
}
/** 3725 → "1 sa 2 dk" */
function sureYaz(sn) {
  const d = Math.round((sn || 0) / 60); if (d < 1) return sn > 0 ? "1 dk'dan az" : "";
  return d < 60 ? d + " dk" : Math.floor(d / 60) + " sa" + (d % 60 ? " " + d % 60 + " dk" : "");
}
const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const GUNLER = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
function tarihYaz(ms, simdi) {
  if (!ms) return ""; const t = new Date(ms), n = new Date(simdi || Date.now()), g = x => Math.floor((x.getTime() - x.getTimezoneOffset() * 60000) / 86400000), f = g(n) - g(t);
  if (f === 0) return "Bugün"; if (f === 1) return "Dün"; if (f > 1 && f < 7) return GUNLER[t.getDay()];
  return t.getDate() + " " + AYLAR[t.getMonth()] + (t.getFullYear() === n.getFullYear() ? "" : " " + t.getFullYear());
}
const saniye = s => s.split(":").reduce((t, x) => t * 60 + Number(x), 0);

/** HTML açıklamayı düz satırlara çevirir. Kaynağın etiketleri sayfaya hiç girmez. Dönen: [[{y: yazı, u: adres?}…]…] */
function satirlara(html) {
  let l = [[]]; const s = String(html || ""), etiketli = /<\/?(p|br|a|div|ul|ol|li|b|i|em|strong|span|h\d)(\s[^<>]*)?\/?>/i.test(s);
  const yeni = () => { if (l[l.length - 1].length) l.push([]); else if (l.length > 1 && l[l.length - 2].length) l.push([]); };
  const ekle = (y, u) => {
    y.split(/(https?:\/\/[^\s<>"'()]+)/).forEach((p, i) => { if (!p) return; let k = ""; if (i % 2 && !u) { const m = p.match(/[.,;:!?]+$/); if (m) { k = m[0]; p = p.slice(0, -k.length); } } l[l.length - 1].push(i % 2 && !u ? { y: p, u: p } : u ? { y: p, u } : { y: p }); if (k) l[l.length - 1].push({ y: k }); });
  };
  if (!etiketli) { const a = document.createElement("textarea"); s.split(/\r?\n/).forEach((x, i) => { if (i) yeni(); a.innerHTML = x.replace(/</g, "&lt;"); ekle(a.value.trim()); }); }
  else {
    const gez = (d, u) => {
      for (const c of Array.from(d.childNodes)) {
        if (c.nodeType === 3) { const y = c.nodeValue.replace(/\s+/g, " "); if (y.trim() || l[l.length - 1].length && y) ekle(y, u); continue; }
        if (c.nodeType !== 1 || /^(SCRIPT|STYLE|IMG|IFRAME|SVG|HEAD|TITLE)$/i.test(c.nodeName)) continue;
        const blok = /^(P|DIV|LI|UL|OL|H\d|BLOCKQUOTE|TR|TABLE)$/.test(c.nodeName);
        if (c.nodeName === "BR") { l.push([]); continue; }
        if (blok && l[l.length - 1].length) l.push([]);
        if (c.nodeName === "LI") l[l.length - 1].push({ y: "• " });
        const h = c.nodeName === "A" ? c.getAttribute("href") || "" : ""; gez(c, /^https?:\/\//.test(h) ? h : u);
        if (blok && l[l.length - 1].length) { l.push([]); if (c.nodeName === "P") l.push([]); }
      }
    };
    gez(new DOMParser().parseFromString(s, "text/html").body, "");
  }
  l = l.map(x => x.some(p => p.y.trim() && p.y !== "• ") ? x : []);
  return l.filter((x, i) => x.length || i && l[i - 1].length).slice(0, 400);
}
const duz = l => l.map(x => x.map(p => p.y).join("")).join("\n");

const ZAMAN = /(^|[\s([{•\-–—|])((?:\d{1,2}:)?\d{1,3}:[0-5]\d)(?=$|[\s)\]}\-–—|.,:])/g;
/** Satırları HTML yapar; "12:30" gibi zamanlar dokununca o ana gider. */
function satirHtml(l, sure) {
  const y = p => { let h = "", i = 0, m; ZAMAN.lastIndex = 0; while (m = ZAMAN.exec(p)) { const t = saniye(m[2]); if (sure && t >= sure) continue; const b = m.index + m[1].length; h += kac(p.slice(i, b)) + `<button class="an" data-a="an" data-t="${t}">${m[2]}</button>`; i = b + m[2].length; } return h + kac(p.slice(i)); };
  let h = "", acik = [];
  for (const x of l.concat([[]])) { if (x.length) { acik.push(x.map(p => p.u ? `<button class="bag" data-a="bag" data-u="${kac(p.u)}">${kac(p.y)}</button>` : y(p.y)).join("")); continue; } if (acik.length) h += "<p>" + acik.join("<br>") + "</p>"; acik = []; }
  return h;
}
/** Açıklamadaki zamanlardan konu başlıkları: [{t: saniye, ad}] ya da []. En az üç, sırayla artan ve sürenin içinde olmalı. */
function konular(metin, sure) {
  const l = [], son = [];
  for (const s of String(metin || "").split("\n")) {
    ZAMAN.lastIndex = 0; const z = []; let m; while (m = ZAMAN.exec(s)) z.push({ b: m.index + m[1].length, s: m.index + m[0].length, t: saniye(m[2]) });
    if (!z.length) continue;
    const temiz = x => x.replace(/^[\s\-–—:|.,)\]}•]+/, "").replace(/[\s\-–—:|,([{•]+$/, "").slice(0, 120);
    const once = temiz(s.slice(0, z[0].b)), sonra = temiz(s.slice(z[z.length - 1].s));
    if (z.length === 1 && once && !sonra) { l.push({ t: z[0].t, ad: once }); continue; }
    if (z.length === 2 && !temiz(s.slice(z[0].s, z[1].b))) { l.push({ t: z[0].t, ad: sonra || once }); continue; }            // "00:00 - 05:30 Giriş"
    z.forEach((x, i) => { const ad = temiz(s.slice(x.s, i + 1 < z.length ? z[i + 1].b : s.length)); if (ad) l.push({ t: x.t, ad }); });
  }
  for (const x of l) if ((!son.length || x.t > son[son.length - 1].t) && (!sure || x.t < sure - 5)) son.push(x);
  return son.length >= 3 && son.length >= l.length * 0.7 && son.length <= 80 ? son : [];
}

// ---- adresler ----------------------------------------------------------------------------------------------
/** Kapağın istenen boyu (yalnız Apple'ın resim sunucusunda). */
const kapakBoy = (u, n) => /mzstatic\.com\//.test(u || "") ? u.replace(/\/\d+x\d+([a-z-]*)\.(jpg|png|webp)$/, "/" + n + "x" + n + "$1.$2") : u || "";
/** Paylaşılan yazıdan podcast: {it: Apple no} | {feed: adres} | null */
function baglantiCoz(m) {
  const u = String(m || "").match(/(?:https?|feed|pcast|podcast):\/\/[^\s<>"']+/i) || (/^\s*[\w-]+(\.[\w-]+)+\/?\S*\s*$/.test(m || "") ? ["https://" + m.trim()] : null); if (!u) return null;
  const a = u[0].replace(/^(feed|pcast|podcast):\/\//i, "https://"), i = a.match(/^https?:\/\/(?:podcasts|itunes)\.apple\.com\/.*\/id(\d+)/);
  return i ? { it: i[1] } : { feed: a };
}

// ---- takip listesini taşıma (OPML) ----------------------------------------------------------------------------
/** yedek: yalnız bu uygulamanın okuduğu ek bilgi; başka uygulamalar başlıktaki bu alanı atlar. */
function opmlYaz(l, yedek) { return '<?xml version="1.0" encoding="UTF-8"?>\n<opml version="2.0"><head><title>Tatlı Podcast</title>' + (yedek ? '<tatliYedek>' + kac(yedek).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '') + '</tatliYedek>' : '') + '</head><body>\n' + l.map(t => `<outline type="rss" text="${kac(t.ad)}" title="${kac(t.ad)}" xmlUrl="${kac(t.feed)}"/>`).join("\n") + "\n</body></opml>\n"; }
function opmlOku(m) {
  const d = new DOMParser().parseFromString(String(m || "").replace(/^\uFEFF/, "").trim(), "text/xml"), v = new Set(), y = [];
  for (const o of Array.from(d.getElementsByTagName("outline"))) { const u = (o.getAttribute("xmlUrl") || o.getAttribute("xmlurl") || "").trim(); if (/^https?:\/\//.test(u) && !v.has(u)) { v.add(u); y.push({ feed: u, ad: o.getAttribute("title") || o.getAttribute("text") || u }); } }
  return y.slice(0, 500);
}

// ---- Apple rehberi -------------------------------------------------------------------------------------------
const TURLER = [["", "Hepsi"], ["1303", "Komedi"], ["1488", "Gerçek suç"], ["1487", "Tarih"], ["1324", "Toplum"], ["1489", "Haber"], ["1545", "Spor"], ["1304", "Eğitim"], ["1321", "İş dünyası"], ["1318", "Teknoloji"], ["1533", "Bilim"], ["1305", "Çocuk"], ["1301", "Sanat"], ["1483", "Hikâye"], ["1309", "Film ve dizi"], ["1310", "Müzik"], ["1314", "Din"], ["1502", "Hobi"]];
const ULKELER = [["tr", "Türkiye", "Türkiye'de"], ["az", "Azerbaycan", "Azerbaycan'da"], ["de", "Almanya", "Almanya'da"], ["gb", "İngiltere", "İngiltere'de"], ["us", "Amerika", "Amerika'da"], ["fr", "Fransa", "Fransa'da"], ["nl", "Hollanda", "Hollanda'da"], ["es", "İspanya", "İspanya'da"], ["it", "İtalya", "İtalya'da"]];
const listeAdres = (tur, ulke) => "https://itunes.apple.com/" + (ulke || "tr") + "/rss/toppodcasts/limit=100/" + (tur ? "genre=" + tur + "/" : "") + "json";
const araAdres = s => "https://itunes.apple.com/search?media=podcast&country=TR&limit=50&term=" + encodeURIComponent(s);
const bulAdres = (no, ulke) => "https://itunes.apple.com/lookup?country=" + (ulke || "tr").toUpperCase() + "&id=" + no;
function listeCoz(m) {
  const f = JSON.parse(m).feed || {}, l = Array.isArray(f.entry) ? f.entry : f.entry ? [f.entry] : [], y = x => x && x.label || "";
  return l.map(x => ({ it: x.id && x.id.attributes && x.id.attributes["im:id"], ad: y(x["im:name"]), yazar: y(x["im:artist"]), kapak: y((x["im:image"] || []).slice(-1)[0]) })).filter(x => /^\d+$/.test(x.it || "") && x.ad);
}
function araCoz(m) { return (JSON.parse(m).results || []).filter(x => x.feedUrl && x.collectionId).map(x => ({ it: String(x.collectionId), ad: x.collectionName || "Adsız", yazar: x.artistName || "", kapak: x.artworkUrl600 || x.artworkUrl100 || "", feed: x.feedUrl, n: x.trackCount || 0 })); }
/** Kiril, Arap, Çin gibi alfabelerle yazılmış ad. */
const baskaAlfabe = s => { const b = (s.match(/[\u0400-\u06FF\u0900-\u0DFF\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/g) || []).length; return b > 2 && b > s.length / 4; };
const sade = s => String(s || "").toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, c => ({ "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u" }[c]));
