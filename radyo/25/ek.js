"use strict";
/* Tatlı Radyo — arayüz 18 ekleri: yenilikler, ilk kurulum, geçmiş, not ve logo, dışa/içe aktarma, kendi yayınını denetleme,
   istatistik, ses kalıpları, program (kendiliğinden sus), türle/şehirle çalma. uyg.js'ten önce yüklenir; buradaki işlevler
   uyg.js'teki K, S, D, yerel, pencere, serit gibi adları ancak çağrılınca kullanır. Eski WebView kuralları burada da geçerli. */

// ---- yenilikler: sürüm değişince bir kez gösterilir -----------------------------------------------------------------
const YENILIK = { 25: [["Yedekte gizlenenler", "Yedekten dönünce gizlediğin radyoların adı da gelir."]], 24: [["Şarkılar gün gün", "Daha › Şarkılar › Gün gün: “Bunu nerede duymuştum?” Günü, saati ya da aklında kalan sözü seç; radyosuyla bul."], ["Günlük akış", "Sabah haber, öğleden sonra müzik: saatleri bir kez yaz, radyo çalarken kendiliğinden geçsin. Daha sayfasında."]], 23: [["Daha sayfası toparlandı", "Uyanma, uyku, dinlediklerin ve araba işleri kendi başlıklarında; aradığını ilk bakışta bulursun."], ["Büyük yazıda düzgün", "Büyük yazı seçince düğmeler taşmıyor, sözcükler bölünmüyor."]], 22: [["Radyoya uzun bas", "Çalmadan favorile, gruba koy, alarmını kur, paylaş ya da gizle."], ["Favorilerde ara, tek dokunuşla diz", "Ondan çok favorin varsa arama kutusu çıkar. “Sırala”da A'dan Z'ye, türe göre ya da son dinlediğine göre dizersin."], ["Aylık mobil internet sınırı", "Sınır koy; yaklaşınca ve dolunca haber gelir. Daha sayfasının ayarlarında."], ["Sürüş ekranında bütün favoriler", "Sekizden çoksa “Diğerleri”ne dokun."], ["Gizlenen radyolar tek tek geri gelir", "Eskiden hepsi birden açılıyordu."], ["Son baktığın ülkeler", "Dünya sayfası kaldığın ülkede açılır; öbürleri tek dokunuşta."], ["Kayıtlarda arama ve dinleme özeti", "Kayıtların ne kadar yer tuttuğu yazar; aylık özetini paylaşabilirsin."], ["Yanlışlıkla silmeye karşı", "Eklediğin yayını silince geri alabilirsin; şarkı geçmişi silinmeden önce sorulur."]], 21: [["Şarkım çalınca haber ver", "Şarkını listeye yaz; izlenebilen bir radyoda çalınca bildirim gelir, dokununca o kanala geçersin."], ["Çalma günlüğü", "Hangi şarkın, hangi radyoda, ne zaman çaldı."], ["Şarkı Karnem", "Şarkın Deezer ve Apple Müzik'te var mı, listeye girdi mi?"], ["Radyolara gönder", "Yerel radyolara tanıtım e-postasının taslağı hazırlanır, sen gönderirsin."], ["Hoparlörlerde çal", "Radyoyu Tatlı Hoparlör ile evdeki cihazlarda çal."]], 20: [
  ["Mikrofonla “Durdur” düzeltildi", "Radyo çalarken mikrofona “durdur” ya da “yarım saat sonra kapat” deyince artık dinliyor; radyo kendiliğinden yeniden başlamıyor."],
  ["Mikrofona kumanda sözleri", "“Durdur”, “sonraki”, “başka radyo aç”, “yarım saat sonra kapat”, “favorilere ekle” diyebilirsin. “Lütfen” ya da “ya” demen artık şaşırtmıyor."]
], 18: [
  ["Sana göre radyolar", "Şehrini ve sevdiğin türleri seç, sana uygun radyolar önerilsin."],
  ["Türlerin yanında sayı, “şehrim” düğmesi", "Türkiye listesinde her türde kaç radyo olduğu yazar; şehrine tek dokunuşla geçersin."],
  ["Geçmiş", "Son dinlediğin 40 radyo, saatleriyle. Şarkı geçmişinden şarkıyı YouTube'da bulursun."],
  ["İstatistik", "Hafta hafta ne kadar dinledin, hangi gün, en çok hangi radyo."],
  ["Radyoya not ve logo", "Radyoya kısa not yaz (“haberler 7'de”), logosunu değiştir."],
  ["Ses kalıpları", "Ses ayarında tek dokunuş: bas güçlü, konuşma net, araba…"],
  ["Program", "Her akşam aynı saatte radyo kendiliğinden sussun."],
  ["Dışa ve içe aktarma", "Favorilerini M3U, OPML ya da JSON olarak ver; başka radyo uygulamasının listesini al."],
  ["Kendi yayınını ekle", "Adres denenir; açılmazsa hemen düzeltirsin. Sonradan adını ve adresini değiştirebilirsin."],
  ["Sesle tür ve şehir", "“Türkü çal”, “haber aç”, “Ankara radyosu” deyince o türden bir radyo açılır."]
] };
const yenilikVar = () => !!YENILIK[ARAYUZ] && K.ayar.yeniGor > 0 && K.ayar.yeniGor < ARAYUZ;
function yenilikAc() {
  const l = YENILIK[ARAYUZ] || [];
  pencere("yenilik", `<h2>Bu sürümde neler yeni</h2>${l.map(x => `<div class="satir">${ik("arti")}<span class="ad"><b>${e(x[0])}</b><span>${e(x[1])}</span></span></div>`).join("")}
    <div class="ikili" style="margin-top:14px"><button class="dugme" data-a="kapat">Tamam</button></div>`);
  if (K.ayar.yeniGor !== ARAYUZ) { K.ayar.yeniGor = ARAYUZ; kaydet(); if (!S.tam) { const t = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = t; } }
}

// ---- zaman yazıları -------------------------------------------------------------------------------------------------
/** "Bugün 14:05", "Dün 21:10", "12 Ara 09:00"; an bilinmiyorsa "". */
function zamanYaz(z) {
  if (!(z > 0)) return ""; const d = new Date(z), b = new Date(), dun = new Date(b.getFullYear(), b.getMonth(), b.getDate() - 1), s = iki(d.getHours()) + ":" + iki(d.getMinutes());
  return d.toDateString() === b.toDateString() ? "Bugün " + s : d.toDateString() === dun.toDateString() ? "Dün " + s : d.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) + " " + s;
}

// ---- ilk kurulum: şehir ve sevilen türler → öneri -------------------------------------------------------------------
const kurulumGerek = () => !K.ayar.kurulum && !K.fav.length && TR.length > 0;
const kurulumKart = () => kurulumGerek() ? `<button class="oneri" data-a="kurulum">${ik("kalp")}<span class="ad"><b>Sana göre radyolar</b><span>Şehrini ve sevdiğin türleri seç, birkaç radyo önereyim</span></span></button>` : "";
/** Seçilen şehir ve türlere göre en çok 14 radyo: önce şehrin radyoları, sonra her türün en çok dinlenenleri, kalan yer genel sırayla dolar. */
function kurulumOner(il, turler) {
  const l = gorunen(TR).filter(s => !acilmazMi(s.id)), r = [], var_ = new Set(), ad = new Set();
  const al = (s) => { const a = anahtar(s.ad); if (var_.has(s.id) || ad.has(a) || r.length >= 14) return false; var_.add(s.id); ad.add(a); r.push(s); return true; };
  if (il) { let n = 0; for (const s of l) if (s.il === il && (!turler.length || (s.tur || []).some(t => turler.includes(t)) || n < 2) && al(s) && ++n >= 4) break; }
  for (let tur = 0; tur < 3; tur++) for (const t of turler) { let n = 0; for (const s of l) if ((s.tur || []).includes(t) && !var_.has(s.id) && al(s) && ++n >= (turler.length > 3 ? 1 : 2)) break; }
  for (const s of l) { if (r.length >= (turler.length || il ? 10 : 12)) break; al(s); }
  return r;
}
function kurulumAc() {
  const o = S.kur || (S.kur = { il: K.ayar.il || "", tur: (K.ayar.sevTur || []).slice() }), m = new Map(); for (const s of gorunen(TR)) if (s.il) m.set(s.il, (m.get(s.il) || 0) + 1);
  pencere("kurulum", `<h2>Sana göre radyolar</h2><p>İki soru; istersen boş geç. Seçtiklerin telefonunda kalır.</p>
    <label class="alan">Hangi şehirdesin?<select id="k_il"><option value="">Seçmek istemiyorum</option>${ILLER.map(i => `<option value="${e(i)}"${i === o.il ? " selected" : ""}>${e(i)}${m.get(i) ? " (" + m.get(i) + " radyo)" : ""}</option>`).join("")}</select></label>
    <div class="alan">Neleri seversin?<div class="turler sar">${TURLER.map(t => `<button data-a="kurtur" data-t="${t[0]}" aria-pressed="${o.tur.includes(t[0])}">${t[1]}</button>`).join("")}</div></div>
    <div class="ikili"><button class="dugme hafif" data-a="kurulumgec">Şimdi değil</button><button class="dugme" data-a="kuruluoner">Radyo öner</button></div>
    ${yedekVar() ? `<button class="satir" data-a="dosyasec" style="margin-top:12px">${ik("yenile")}<span class="ad"><b>Yedeğim ya da listem var</b><span>Tatlı Radyo yedeğini ya da başka uygulamanın listesini (M3U, OPML, JSON) seç</span></span></button>` : ""}`);
}
function kurulumOneriAc() {
  const o = S.kur; o.l = kurulumOner(o.il, o.tur);
  pencere("kurulum2", `<h2>Bunları öneriyorum</h2><p>${o.l.length ? "İstemediklerinin işaretini kaldır. Sonradan dilediğin kadar ekler, çıkarırsın." : "Liste henüz yüklenmedi; biraz sonra yeniden dene."}</p>
    ${o.l.map((s, i) => `<button class="satir tik" data-a="gruptik" data-id="${e(s.id)}" aria-pressed="${i < 8}"><i></i><span class="ad"><b>${e(s.ad)}</b><span>${e([s.il, turAd(s)].filter(Boolean).join(" · ") || "Canlı yayın")}</span></span></button>`).join("")}
    <div class="ikili"><button class="dugme hafif" data-a="kurulum">Geri</button><button class="dugme" data-a="kurulumbitir">Favorilere ekle</button></div>`);
}
function kurulumBitir() {
  const o = S.kur, sec = new Set([...document.querySelectorAll(".pencere [data-a=gruptik][aria-pressed=true]")].map(x => x.dataset.id)), l = (o.l || []).filter(s => sec.has(s.id) && !favMi(s.id));
  K.fav = K.fav.concat(l.map(sade)); K.ayar.il = o.il; K.ayar.sevTur = o.tur.slice(); K.ayar.kurulum = true; S.kur = null; kaydet(); kapat();
  if (l.length) { S.sekme = "fav"; if (!caliyorMu()) { K.kuyruk = K.fav.map(sade); K.sira = 0; kaydet(); yerel("kuyruk", paket()); bantCiz(); } else kuyrukTazele(); }
  ciz(); yuzGuncelle(); serit(l.length ? l.length + " radyo favorilerine eklendi" : "Favori eklenmedi; listeden kalbe dokunarak ekleyebilirsin");
}

// ---- türlerin yanında sayı, "şehrim" düğmesi -------------------------------------------------------------------------
function turCip() {
  const m = new Map(); let l = gorunen([...K.ozel, ...TR]); if (S.il) l = l.filter(s => s.il === S.il);
  for (const s of l) for (const t of s.tur || []) m.set(t, (m.get(t) || 0) + 1);
  const ev = K.ayar.il && l.length ? `<button data-a="sehrim" aria-pressed="${S.il === K.ayar.il}">${ik("ev")}${e(K.ayar.il)}</button>` : "";
  return ev + [["", "Hepsi"], ...TURLER].filter(t => !t[0] || m.get(t[0]) || S.tur === t[0]).map(t => `<button data-a="tur" data-t="${t[0]}" aria-pressed="${S.tur === t[0]}">${t[1]}${t[0] ? `<small>${m.get(t[0]) || 0}</small>` : ""}</button>`).join("");
}
function cipYaz() { const k = document.querySelector(".arac .turler.tr"); if (!k) return; const x = k.scrollLeft; k.innerHTML = turCip(); k.scrollLeft = x; }

// ---- geçmiş ---------------------------------------------------------------------------------------------------------
function gecmisAc() {
  const l = gorunen(K.son); S.gecmisL = l;
  pencere("gecmis", `<h2>Geçmiş</h2>${l.length ? `<p>Son dinlediğin radyolar, en yenisi üstte. Dokununca çalar.</p>${l.map((s, i) => `<div class="satir sarki"><button class="ad" data-a="gecmiscal" data-i="${i}"><b>${e(s.ad)}</b><span>${e([zamanYaz(s.z), turAd(s)].filter(Boolean).join(" · ") || "Canlı yayın")}</span></button>
      <button class="simge${favMi(s.id) ? " acik" : ""}" data-a="gecmisfav" data-i="${i}" aria-pressed="${favMi(s.id)}" aria-label="${e(s.ad)} favori">${ik("kalp", favMi(s.id))}</button><button class="simge dar" data-a="gecmissil" data-i="${i}" aria-label="${e(s.ad)} geçmişten çıkar">${ik("kapat")}</button></div>`).join("")}` : "<p>Henüz dinlediğin radyo yok. Bir radyo açınca burada birikir.</p>"}
    <button class="satir" data-a="sarkilar" style="margin-top:8px">${ik("nota")}<span class="ad"><b>Şarkı geçmişi</b><span>Çalan şarkılar; dokununca YouTube'da aranır</span></span></button>
    ${l.length ? `<div class="ikili" style="margin-top:12px"><button class="dugme hafif" data-a="sonsil">Geçmişi temizle</button></div>` : ""}`);
}

// ---- radyoyu paylaş -------------------------------------------------------------------------------------------------
const paylasMetni = s => [s.ad, /^https?:/i.test(s.ev || "") ? s.ev : "", "Yayın adresi: " + adresler(s, false)[0], "Tatlı Radyo'da açmak için: Daha › Kendi yayınını ekle"].filter(Boolean).join("\n");

// ---- favorileri dışa / içe aktarma: M3U, OPML, JSON --------------------------------------------------------------------
const tekSatir = m => String(m || "").replace(/[\r\n]+/g, " ").trim();
const m3uYaz = l => "#EXTM3U\n" + l.map(s => `#EXTINF:-1${s.logo ? ` tvg-logo="${s.logo.replace(/["\s]/g, "")}"` : ""},${tekSatir(s.ad)}\n${adresler(s, false)[0]}`).join("\n") + "\n";
const opmlYaz = l => `<?xml version="1.0" encoding="UTF-8"?>\n<opml version="2.0"><head><title>Tatlı Radyo favorileri</title></head><body>\n` + l.map(s => `<outline type="audio" text="${e(tekSatir(s.ad))}" URL="${e(adresler(s, false)[0])}"${s.logo ? ` image="${e(s.logo)}"` : ""}${s.ev ? ` htmlUrl="${e(s.ev)}"` : ""}/>`).join("\n") + "\n</body></opml>\n";
const jsonYaz = l => JSON.stringify(l.map(s => ({ name: s.ad, url: adresler(s, false)[0], urls: adresler(s, false), favicon: s.logo || "", homepage: s.ev || "", ...(/^[0-9a-f-]{36}$/.test(s.id) ? { stationuuid: s.id } : {}) })), null, 1) + "\n";
/** Adresten değişmeyen kısa kimlik: aynı liste iki kez alınırsa radyolar çoğalmaz. */
const ozet = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const konakAd = u => { const m = /^https?:\/\/(?:[^@/]*@)?([^/:?#]+)/i.exec(u || ""); return m ? m[1].replace(/^www\./i, "").slice(0, 60) : ""; };
const webMi = u => typeof u === "string" && u.length < 600 && /^https?:\/\/[^\s"'<>]+$/i.test(u);
/** Başka uygulamadan gelen liste (M3U, PLS, OPML, JSON ya da adres satırları) → istasyonlar. Yabancı veridir: yalnız geçerli alanlar alınır. */
function listeCoz(metin) {
  const m = String(metin || "").replace(/^\uFEFF/, "").slice(0, 2e6), t = m.trim(), l = [];
  const ekle = (ad, u, logo, ev, id) => {
    const us = (Array.isArray(u) ? u : [u]).map(x => String(x == null ? "" : x).trim()).filter(webMi).slice(0, 6); if (!us.length || l.length >= 300 || l.some(x => x.url[0] === us[0])) return;
    l.push({ id: typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(id) ? id : "ozel-" + ozet(us[0]), ad: adTemizle(typeof ad === "string" ? ad : "") || konakAd(us[0]) || "Radyo", url: us, bit: us.map(() => 0), logo: webMi(logo) ? logo : "", tur: [], ev: webMi(ev) ? ev : "" });
  };
  if (/^[\[{]/.test(t) && !/^\[playlist\]/i.test(t)) {
    const j = cozJ(t, null), d = Array.isArray(j) ? j : j && typeof j === "object" ? [j.stations, j.favorites, j.favoriler, j.l, j.items].find(Array.isArray) || [] : [];
    for (const x of d) if (x && typeof x === "object") ekle(x.name || x.ad || x.title, x.urls || x.url_resolved || x.url || x.stream || x.streamUrl || x.stream_url, x.favicon || x.logo || x.image, x.homepage || x.ev, x.stationuuid || x.id);
  } else if (/<outline[\s>]/i.test(t)) {
    let dug = []; try { dug = [...new DOMParser().parseFromString(t, "text/xml").getElementsByTagName("outline")]; } catch (x) {}
    const al = (d, adlar) => { for (const a of adlar) { const v = d.getAttribute(a); if (v) return v; } return ""; };
    for (const d of dug) ekle(al(d, ["text", "title"]), al(d, ["URL", "url", "xmlUrl", "xmlurl"]), al(d, ["image", "favicon"]), al(d, ["htmlUrl", "htmlurl"]));
    if (!dug.length) for (const x of t.match(/<outline\b[^>]*>/gi) || []) { const al2 = a => { const r = new RegExp("\\b" + a + '="([^"]*)"', "i").exec(x); return r ? r[1].replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">") : ""; }; ekle(al2("text") || al2("title"), al2("url") || al2("xmlUrl")); }
  } else if (/^\[playlist\]/im.test(t)) {
    const ad = {}, u = {}; for (const s of t.split(/[\r\n]+/)) { const x = /^\s*(file|title)(\d+)\s*=\s*(.*?)\s*$/i.exec(s); if (x) (x[1].toLowerCase() === "file" ? u : ad)[x[2]] = x[3]; }
    for (const n of Object.keys(u)) ekle(ad[n], u[n]);
  } else {
    const sat = t.split(/[\r\n]+/).map(s => s.trim()).filter(Boolean), paylasim = sat.some(s => /^Yayın adresi:\s*https?:/i.test(s)); let ad = "", logo = "";
    for (const s of sat) {
      if (/^#EXTINF/i.test(s)) { const g = /tvg-logo="([^"]*)"/i.exec(s); logo = g ? g[1] : ""; ad = s.replace(/^#EXTINF:[^,"]*/i, "").replace(/\s*[\w-]+="[^"]*"/g, "").replace(/^[^,]*,/, "").trim(); continue; }
      if (s[0] === "#") continue;
      const y = /^Yayın adresi:\s*(https?:\S+)/i.exec(s);
      if (y) { ekle(ad, y[1], logo); ad = logo = ""; continue; }
      if (webMi(s)) { if (!paylasim) { ekle(ad, s, logo); ad = logo = ""; } continue; }
      if (!/^Tatlı Radyo'da açmak/i.test(s)) ad = s;
    }
  }
  return l;
}
function aktarAc() {
  const n = K.fav.length, dosya = typeof Y.dosyaYaz === "function";
  pencere("aktar", `<h2>Dışa ve içe aktar</h2>${n ? `<p>${n} favori radyonu başka bir radyo uygulamasının da okuyacağı biçimde ${dosya ? "İndirilenler klasörüne kaydet" : "gönder"}. M3U en yaygın olanıdır.</p>
    <div class="ikili esit3">${[["m3u", "M3U"], ["opml", "OPML"], ["json", "JSON"]].map(x => `<button class="dugme${x[0] === "m3u" ? "" : " hafif"}" data-a="aktarver" data-b="${x[0]}">${x[1]}</button>`).join("")}</div>
    <p class="kucuk" style="margin-bottom:14px">Telefon değiştiriyorsan bunun yerine <button class="bag" data-a="tasiac">favorileri taşı</button> ya da yedek al: gruplar ve şarkılar da gelir.</p>` : "<p>Henüz favorin yok. Başka bir radyo uygulamasından aldığın listeyi buradan ekleyebilirsin.</p>"}
    <div class="baslik"><h2>Liste al</h2></div><p>M3U, PLS, OPML ya da JSON dosyası${yedekVar() ? " seç" : ""}; ya da içindekini aşağıya yapıştır. Adresi olan her radyo favorilerine eklenir, hiçbir şey silinmez.</p>
    ${yedekVar() ? `<div class="ikili"><button class="dugme" data-a="dosyasec">Dosya seç</button></div>` : ""}
    <label class="alan" style="margin-top:12px">Liste metni<textarea id="t_liste" rows="3" placeholder="Listeyi ya da yayın adreslerini buraya yapıştır" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea></label>
    <div class="ikili"><button class="dugme hafif" data-a="aktaral">Favorilere ekle</button></div>`);
}
function aktarVer(b) {
  const m = b === "opml" ? opmlYaz(K.fav) : b === "json" ? jsonYaz(K.fav) : m3uYaz(K.fav);
  if (typeof Y.dosyaYaz === "function") return serit(yerel("dosyaYaz", "TatliRadyo-favoriler", "." + b, m) === true ? "İndirilenler klasörüne kaydedildi" : "Dosya yazılamadı, telefonda yer kalmamış olabilir", "Gönder", () => yerel("paylas", m));
  yerel("paylas", m); serit("Liste metin olarak gönderiliyor", "Kopyala", () => { yerel("kopyala", m); serit("Kopyalandı"); });
}
/** Gelen listeyi sorar: {l} → "N radyo bulundu". */
function aktarSor(l) {
  const yeni = l.filter(s => !favMi(s.id) && !K.fav.some(f => f.url.includes(s.url[0]))); S.aktar = yeni;
  pencere("aktar2", `<h2>${l.length} radyo bulundu</h2><p>${yeni.length ? (yeni.length < l.length ? `${l.length - yeni.length} tanesi zaten favorilerinde. ` : "") + `${yeni.length} radyo favorilerine eklensin mi? Bu telefondakiler silinmez.` : "Hepsi zaten favorilerinde."}</p>
    ${yeni.slice(0, 8).map(s => `<div class="satir">${ik("radyo")}<span class="ad"><b>${e(s.ad)}</b><span>${e(konakAd(s.url[0]))}</span></span></div>`).join("")}${yeni.length > 8 ? `<p class="kucuk">… ve ${yeni.length - 8} radyo daha</p>` : ""}
    <div class="ikili" style="margin-top:12px"><button class="dugme hafif" data-a="kapat">${yeni.length ? "Vazgeç" : "Tamam"}</button>${yeni.length ? `<button class="dugme" data-a="aktarekle">Ekle</button>` : ""}</div>`);
}
function aktarEkle() {
  const l = S.aktar || []; S.aktar = null; if (!l.length) return kapat();
  const { yeni, once } = birlestir({ l, grup: [], begeni: [] });
  K.ayar.grup = ""; K.ayar.kurulum = true; kaydet(); kuyrukTazele(); kapat(); S.sekme = "fav"; ciz(); bantCiz(); yuzGuncelle();
  serit(yeni.length + " radyo eklendi", "Geri al", () => { kayitDon(once); kaydet(); kuyrukTazele(); ciz(); yuzGuncelle(); });
}

// ---- kendi yayını: adres denetimi, deneme, düzeltme ------------------------------------------------------------------
/** Yazılan adresi toparlar; yayın adresi olamayacaksa {hata}. Başında http yoksa eklenir ("radyo.com:8000/yayin"). */
function adresDuzelt(ham) {
  let u = String(ham || "").trim(); if (!u) return { hata: "Yayın adresini yaz" };
  if (/\s/.test(u)) return { hata: "Adreste boşluk olmaz" };
  if (!/^https?:\/\//i.test(u)) { if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(u)) return { hata: "Adres http:// ya da https:// ile başlamalı" }; u = "http://" + u; }
  let p; try { p = new URL(u); } catch (x) { return { hata: "Adres okunamadı; eksik ya da fazla harf olabilir" }; }
  if (!/^https?:$/.test(p.protocol) || !/^[^\s/]+\.[^\s/]+$/.test(p.hostname) || u.length > 590) return { hata: "Adres http:// ya da https:// ile başlamalı" };
  if (/(^|\.)(youtube\.com|youtu\.be|spotify\.com|instagram\.com|facebook\.com|tiktok\.com|x\.com|twitter\.com)$/i.test(p.hostname)) return { hata: "Bu bir internet sayfası. Radyonun yayın adresi gerekir; genellikle .mp3, .aac ya da .m3u8 ile biter" };
  return { u };
}
/** Adres rehberde kayıtlıysa adı, logosu ve türü oradan gelir (şifre ya da soru işareti içeren adres rehbere sorulmaz). */
async function rehberdeBul(u) {
  if (/[?@]/.test(u.replace(/^https?:\/\//i, "").split("/")[0]) || u.includes("?")) return null;
  try { const l = derle(await api("stations/byurl?url=" + encodeURIComponent(u))); return l[0] || null; } catch (x) { return null; }
}
function ozelZengin(id, adYok) {
  const s = K.ozel.find(x => x.id === id); if (!s) return;
  rehberdeBul(s.url[0]).then(r => {
    const g = K.ozel.find(x => x.id === id); if (!r || !g || g.url[0] !== s.url[0]) return;
    for (const l of [K.ozel, K.fav, K.kuyruk, K.son]) for (const x of l) if (x.id === id) { if (!x.logo && r.logo) x.logo = r.logo; if (!(x.tur || []).length) x.tur = r.tur; if (!x.ev) x.ev = r.ev; if (adYok) x.ad = r.ad; }
    if (adYok && D.id === id) D = { ...D, ad: r.ad };
    kaydet(); yerel("kuyruk", paket()); bantCiz(); yuzGuncelle(); if (!S.pencere) { const t = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = t; }
  });
}
function ozelKaydet() {
  const r = adresDuzelt($("#o_url").value), yaz = adTemizle($("#o_ad").value); if (r.hata) return serit(r.hata);
  const url = r.u, var_ = [...K.fav, ...K.ozel].find(x => x.url.includes(url));
  if (var_) { kapat(); const i = K.fav.findIndex(x => x.id === var_.id); if (i >= 0) cal(K.fav, i); else cal([var_], 0); return serit(var_.ad + " zaten ekli; çalıyor"); }
  const s = { id: "ozel-" + Date.now().toString(36), ad: yaz || konakAd(url) || "Radyo", url: [url], bit: [0], logo: "", tur: [], ev: "" };
  K.ozel.unshift(s); K.fav.push(s); K.ayar.grup = ""; K.ayar.kurulum = true; kaydet(); kapat(); S.sekme = "fav"; ciz(); S.ozelDene = s.id; cal(K.fav, K.fav.length - 1); ciz();
  ozelZengin(s.id, !yaz);
}
/** Yeni eklenen ya da adresi değişen yayının ilk denemesi: açıldıysa haber verir, açılmadıysa düzeltmeyi önerir. */
function ozelSonuc(d) {
  if (!S.ozelDene || d.id !== S.ozelDene) return;
  if (d.durum === "caliyor") { S.ozelDene = ""; return serit("Yayın açıldı, favorilerinde"); }
  if (d.durum !== "hata") return;
  const s = K.ozel.find(x => x.id === S.ozelDene); S.ozelDene = ""; if (!s || !/yanıt vermiyor/.test(d.hata || "")) return; S.ozelId = s.id;
  pencere("ozelhata", `<h2>Bu adres açılmadı</h2><p>${e(s.ad)} için yazdığın adresten ses gelmedi. Adres yanlış yazılmış, yayın kapanmış ya da şu an internet yok olabilir.</p><p class="adres">${e(s.url[0])}</p>
    <div class="dikey"><button class="dugme" data-a="ozelduzen">Adresi düzelt</button><button class="dugme hafif" data-a="kapat">Yine de sakla</button><button class="dugme hafif" data-a="ozelsilid">Sil</button></div>`);
}
function ozelDuzenAc(id) {
  const s = K.ozel.find(x => x.id === id); if (!s) return; S.ozelId = id;
  pencere("ozelduzen", `<h2>Yayını düzenle</h2><label class="alan">Radyonun adı<input id="o_ad" maxlength="60" autocomplete="off" value="${e(s.ad)}"></label>
    <label class="alan">Yayın adresi<input id="o_url" type="url" inputmode="url" autocomplete="off" autocapitalize="off" value="${e(s.url[0])}"></label>
    <div class="ikili"><button class="dugme hafif" data-a="kapat">Vazgeç</button><button class="dugme" data-a="ozelduzenkaydet">Kaydet ve dene</button></div>`);
}
function ozelDuzenKaydet() {
  const id = S.ozelId, s = K.ozel.find(x => x.id === id), r = adresDuzelt($("#o_url").value), ad = adTemizle($("#o_ad").value); if (!s) return kapat();
  if (r.hata) return serit(r.hata); if (!ad) return serit("Radyonun adını yaz");
  const baska = [...K.fav, ...K.ozel].find(x => x.id !== id && x.url.includes(r.u)); if (baska) return serit("Bu adres " + baska.ad + " olarak zaten ekli");
  const degisti = s.url[0] !== r.u;
  for (const l of [K.ozel, K.fav, K.kuyruk, K.son, Object.values(K.acilis).map(x => x.s)]) for (const x of l) if (x.id === id) { x.ad = ad; if (degisti) { x.url = [r.u]; x.bit = [0]; } }
  if (degisti) { delete K.kalite[id]; delete K.acilmaz[id]; } delete K.adlar[id];
  if (D.id === id) D = { ...D, ad }; kaydet(); kapat(); bantCiz(); ciz(); yuzGuncelle();
  const i = K.kuyruk.findIndex(x => x.id === id);
  if (degisti) { S.ozelDene = id; if (i >= 0) cal(K.kuyruk, i); else cal([K.ozel.find(x => x.id === id)], 0); serit("Yeni adres deneniyor…"); } else { yerel("kuyruk", paket()); serit("Kaydedildi"); }
}
function ozelSil(id) {
  const s = K.ozel.find(x => x.id === id); if (!s) return kapat(); const cal_ = caliyorMu() && D.id === id, once = JSON.stringify(K);
  delete K.acilis[id]; delete K.ses.g[id]; delete K.kalite[id]; delete K.not[id]; delete K.logo[id]; delete K.acilmaz[id];
  K.ozel = K.ozel.filter(x => x.id !== id); K.fav = K.fav.filter(x => x.id !== id); K.son = K.son.filter(x => x.id !== id);
  if (cal_) { yerel("komut", "duraklat"); D = { ...D, durum: "durdu", parca: "", hata: "" }; }
  kaydet(); kapat(); ciz(); yuzGuncelle(); serit(s.ad + " silindi", "Geri al", () => { kayitDon(once); kaydet(); kuyrukTazele(); ciz(); yuzGuncelle(); });
}

// ---- radyoya not ve logo --------------------------------------------------------------------------------------------
const NOT_BOY = 300;
function notAc() {
  const s = simdi(); if (!s) return; S.notId = s.id;
  pencere("not", `<h2>${e(s.ad)}: not</h2><label class="alan">Kendine kısa bir not<textarea id="n_not" rows="3" maxlength="${NOT_BOY}" placeholder="örn. Sabah 7'de haberler, cumartesi türkü gecesi">${e(K.not[s.id] || "")}</textarea></label>
    <p class="kucuk" style="margin-top:0">Not favorilerde radyonun altında görünür, telefonunda kalır.</p>
    <div class="ikili" style="margin-top:12px">${K.not[s.id] ? `<button class="dugme hafif" data-a="notsil">Notu sil</button>` : `<button class="dugme hafif" data-a="bilgi">Vazgeç</button>`}<button class="dugme" data-a="notkaydet">Kaydet</button></div>`);
}
function notYaz(id, m) {
  const t = String(m || "").replace(/\s+/g, " ").trim().slice(0, NOT_BOY); if (t) K.not[id] = t; else delete K.not[id];
  kaydet(); if (S.sekme === "fav" && !S.tam) { const y = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = y; }
}
/** Kullanıcının seçtiği logoları listeye uygular (rehber yenilenince de korunur). */
function logoUygula(l) { const k = K.logo; if (!Object.keys(k).length) return l; return l.map(s => k[s.id] && s.logo !== k[s.id].u ? { ...s, logo: k[s.id].u } : s); }
/** u boşsa rehberdeki logoya döner. */
function logoKoy(id, u) {
  const s = [...K.kuyruk, ...K.fav, ...K.ozel, ...TR].find(x => x.id === id); if (!s) return;
  const asil = K.logo[id] ? K.logo[id].asil : (s.logo || ""), yeni = u || asil;
  if (u && u !== asil) K.logo[id] = { u, asil }; else delete K.logo[id];
  for (const l of [K.fav, K.ozel, K.son, K.kuyruk, TR, (S.dunya.l || []), Object.values(K.acilis).map(x => x.s)]) for (const x of l) if (x.id === id) x.logo = yeni;
  kaydet(); yerel("kuyruk", paket()); if (!S.tam) { const y = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = y; }
}
let logoNo = 0;
function logoAc() {
  const s = simdi(); if (!s) return; S.logoId = s.id; const n = ++logoNo;
  const ciz_ = (l, durum) => { if (n !== logoNo || S.pencere !== "logo") return; const k = $("#l_liste"); if (k) k.innerHTML = l.length ? l.map(u => `<button data-a="logosec" data-u="${e(u)}" aria-label="Bu logoyu seç"><img src="${e(u)}" alt="" referrerpolicy="no-referrer"></button>`).join("") : `<p>${durum}</p>`; };
  pencere("logo", `<h2>${e(s.ad)}: logo</h2><p>Rehberde bu adla bulunan logolardan birine dokun ya da bir resim adresi yapıştır.</p><div id="l_liste" class="logolar"><p>Logolar aranıyor…</p></div>
    <label class="alan" style="margin-top:8px">Resim adresi<input id="l_url" type="url" inputmode="url" placeholder="https://…" autocomplete="off" autocapitalize="off"></label>
    <div class="ikili">${K.logo[s.id] ? `<button class="dugme hafif" data-a="logosil">Eski logoya dön</button>` : `<button class="dugme hafif" data-a="bilgi">Vazgeç</button>`}<button class="dugme" data-a="logourl">Bu adresi kullan</button></div>`);
  const ara = anahtar((K.adlar[s.id] || { asil: s.ad }).asil).length > 2 ? (K.adlar[s.id] || { asil: s.ad }).asil.replace(/\b(fm|radyo|radyosu|radio)\b/gi, " ").replace(/\s+/g, " ").trim() : s.ad;
  api("stations/search?" + new URLSearchParams({ name: ara, limit: "40", hidebroken: "true", order: "clickcount", reverse: "true" })).then(ham => {
    const g = new Set(), l = []; for (const x of Array.isArray(ham) ? ham : []) { const u = x && x.favicon; if (webMi(u) && /^https:/i.test(u) && !g.has(u) && l.length < 9) { g.add(u); l.push(u); } }
    ciz_(l, "Rehberde bu ada uygun logo bulunamadı. Aşağıya bir resim adresi yapıştırabilirsin.");
  }).catch(() => ciz_([], "Logolar alınamadı; internet bağlantısını kontrol et."));
}

// ---- istatistik: haftalık çubuklar, alışkanlık ------------------------------------------------------------------------
const kisaSure = sn => { const d = Math.round(sn / 60), s = Math.floor(d / 60); return s ? s + " sa" + (d % 60 ? " " + d % 60 + " dk" : "") : d + " dk"; };
/** o: gün gün dinleme ({"2026-12-22": {s}}), gun(n): n gün öncesinin anahtarı. */
function istatistikEk(o, gun) {
  const l = [6, 5, 4, 3, 2, 1, 0].map(n => { const d = new Date(); d.setDate(d.getDate() - n); return { n, ad: ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"][d.getDay()], s: +(o[gun(n)] || {}).s || 0 }; });
  const en = Math.max(1, ...l.map(x => x.s)), bu = l.reduce((t, x) => t + x.s, 0), onceki = [7, 8, 9, 10, 11, 12, 13].reduce((t, n) => t + (+(o[gun(n)] || {}).s || 0), 0), fark = bu - onceki;
  const gunSay = Object.keys(o).filter(g => (+(o[g] || {}).s || 0) >= 60).length;
  return `<div class="baslik"><h2>Son 7 gün</h2></div><div class="cubuklar" role="img" aria-label="${e(l.map(x => x.ad + " " + kisaSure(x.s)).join(", "))}">${l.map(x => `<div${x.n ? "" : ' class="bugun"'}><span>${x.s >= 60 ? kisaSure(x.s) : ""}</span><em><i style="height:${Math.round(x.s / en * 100)}%"></i></em><b>${x.ad}</b></div>`).join("")}</div>
    <p class="kucuk" style="margin-top:6px">Günde ortalama ${uzunSure(bu / 7)}${onceki >= 600 && Math.abs(fark) >= 600 ? `; önceki haftadan ${uzunSure(Math.abs(fark))} ${fark > 0 ? "çok" : "az"}` : ""}${gunSay > 7 ? `. Son iki ayda ${gunSay} gün radyo dinledin` : ""}.</p>`;
}
function istatistikBag() {
  const dl = [0, 0, 0, 0]; for (const x of Object.values(K.acilis)) if (x.d) x.d.forEach((v, i) => { dl[i] += v; });
  const top = dl.reduce((a, b) => a + b, 0), eni = dl.indexOf(Math.max(...dl));
  return `<div class="baslik"><h2>Alışkanlıkların</h2></div>${top >= 5 ? `<div class="satir">${ik("saat")}<span class="ad"><b>En çok ${DILIM[eni].toLocaleLowerCase("tr")} açıyorsun</b><span>${DILIM.map((a, i) => a.replace(/ları$|leri$/, "") + " %" + Math.round(dl[i] / top * 100)).join(" · ")}</span></span></div>` : ""}<button class="satir" data-a="encok">${ik("kalp")}<span class="ad"><b>En çok açtıkların</b><span>${(a => a.length ? e(a.slice(0, 3).map(s => s.ad).join(", ")) : "Radyo açtıkça sıralanır")(enCokAcilan())}</span></span></button>
    <button class="satir" data-a="sarkicok">${ik("nota")}<span class="ad"><b>En çok duyduğun şarkılar</b><span>${(a => a.length ? e(a[0].s) : "Şarkı adını gönderen radyoları dinledikçe birikir")(duyListesi().sarki)}</span></span></button>`;
}

// ---- ses kalıpları --------------------------------------------------------------------------------------------------
const SES_KALIP = [["Düz", 0, 0], ["Bas güçlü", 6, 0], ["Konuşma net", -2, 5], ["Tiz parlak", 0, 5], ["Yumuşak", 2, -4], ["Araba", 5, 3]];
const sesKaliplar = () => `<div class="turler" style="margin:2px 0 6px">${SES_KALIP.map((x, i) => `<button data-a="seskalip" data-i="${i}" aria-pressed="${K.ses.bas === x[1] && K.ses.tiz === x[2]}">${x[0]}</button>`).join("")}</div>`;

// ---- program: her gün aynı saatte kendiliğinden sus ---------------------------------------------------------------------
const durTelefonda = () => typeof Y.durSaat === "function";
/** Sıradaki susma anı; kapalıysa 0. */
const durAn = () => K.dur.acik ? alarmAn({ saat: K.dur.saat, dk: K.dur.dk, gunler: K.dur.gunler || 127 }) : 0;
const durYolla = () => { if (durTelefonda()) yerel("durSaat", JSON.stringify(K.dur.acik ? K.dur : {})); };
/** Eski APK'da (1.7) telefonda karşılığı yok: uygulama açıkken uyku zamanlayıcısıyla yapılır. */
function durBak() {
  if (durTelefonda() || !K.dur.acik || !caliyorMu() || D.alarm) return;
  const an = durAn(); if (!an || an - Date.now() > 2 * 36e5 || S.durAtla === an || D.uyku > Date.now()) return;
  S.durKurulu = an; uykuYap(Math.max(1, Math.ceil((an - Date.now()) / 60000)));
}
const durOzet = () => K.dur.acik ? `${gunYaz(K.dur.gunler)} ${iki(K.dur.saat)}:${iki(K.dur.dk)} olunca susar` : "Kapalı";
function programAc() {
  const d = K.dur, kay = S.pencere === "program" && $(".pencere") ? $(".pencere").scrollTop : 0;
  pencere("program", `<h2>Program</h2><p>Radyo sabah kendiliğinden açılsın, akşam kendiliğinden sussun.</p>
    ${alarmVar() ? `<button class="satir" data-a="alarmlar">${ik("saat")}<span class="ad"><b>Kendiliğinden açılsın</b><span>${e(alarmOzet())}</span></span></button>` : ""}
    <button class="satir" role="switch" aria-checked="${!!d.acik}" data-a="durac">${ik("ay")}<span class="ad"><b>Her gün aynı saatte sussun</b><span>${e(durOzet())}</span></span><span class="anahtar"></span></button>
    ${d.acik ? `<div class="ikili alanlar" style="margin-top:10px"><label class="alan">Saat<input id="d_saat" type="time" value="${iki(d.saat)}:${iki(d.dk)}"></label>
      <label class="alan">Günler<select id="d_gun">${[[127, "Her gün"], [31, "Hafta içi"], [96, "Hafta sonu"], [79, "Pazar–perşembe"]].map(x => `<option value="${x[0]}"${d.gunler === x[0] ? " selected" : ""}>${x[1]}</option>`).join("")}</select></label></div>
      <p class="kucuk" style="margin-top:0">O saatte radyo çalıyorsa sesi yavaşça kısılır ve susar. O akşam istemezsen uyku zamanlayıcıyı kapatman yeter.${durTelefonda() ? "" : " Bu sürümde uygulama açıkken (arka planda da olur) çalışır."}</p>` : ""}
    ${planVar() ? `<button class="satir" data-a="kayitlar">${ik("kayit")}<span class="ad"><b>Yayını kendiliğinden kaydet</b><span>${(n => n ? n + " kayıt kurulu" : "Seçtiğin saatte, radyo çalmadan")(planOku().liste.filter(x => x.acik).length)}</span></span></button>` : ""}
    ${geceSecim()}`);
  $(".pencere").scrollTop = kay;
}
function durDegis() {
  const m = /^(\d\d):(\d\d)/.exec(($("#d_saat") || {}).value || ""), g = +(($("#d_gun") || {}).value) || K.dur.gunler;
  if (m) { K.dur.saat = +m[1]; K.dur.dk = +m[2]; } K.dur.gunler = g; S.durAtla = 0; kaydet(); durYolla(); durBak();
}

// ---- sesle tür ya da şehir: "türkü çal", "haber aç", "Ankara radyosu" --------------------------------------------------
const TUR_SOZ = { pop: "pop", turku: "turku", turkuler: "turku", "halk muzigi": "turku", arabesk: "arabesk", damar: "arabesk", slow: "slow", romantik: "slow", nostalji: "nostalji", haber: "haber", haberler: "haber", spor: "spor", mac: "spor", dini: "dini", ilahi: "dini", rock: "rock", rap: "rap", dans: "dans", sakin: "sakin", dinlendirici: "sakin", caz: "caz", klasik: "caz", "klasik muzik": "caz", "sanat muzigi": "sanat", "turk sanat muzigi": "sanat", kurtce: "kurtce" };
/** Söylenen söz bir tür ya da şehirse o listeyi (favoriler önce) verir: {ad, l}; değilse null. */
/** Sesle söylenen sözden "lütfen", "ya", "bakalım" gibi ekleri atar. */
function sozTemiz(m) { let s = String(m || "").replace(/[.!?,]+/g, " ").replace(/\s+/g, " ").trim(); for (let i = 0; i < 4; i++) { const y = s.replace(/^(?:hey|şey|lütfen|hadi|haydi|peki|bana|bir de)\s+(?=\S)/i, "").replace(/\s+(?:lütfen|ya|be|bakalım|hadi|haydi|kanka|abi|olur mu|bi zahmet|bir zahmet|sana zahmet|mümkünse)$/i, ""); if (y === s || !y) break; s = y; } return s; }
/** "yarım saat sonra kapat", "30 dakikaya sustur": dakika; değilse 0. */
function sozUyku(q) { const m = /(?:^| )(?:(\d+)|(yarim)|(bir|1)?) ?(bucuk )?(dakika|dk|saat)\S*(?: sonra| icinde)? .*?(?:kapat|kapan|sus|sustur|durdur|dur)\S*$/.exec(q); if (!m) return 0; const n = (m[1] ? +m[1] : m[2] ? .5 : 1) + (m[4] ? .5 : 0), dk = Math.round(m[5] === "saat" ? n * 60 : n); return dk > 0 && dk <= 720 ? dk : 0; }
/** Mikrofon açıkken telefon müziği geçici keser ve durum "durdu" görünür: mikrofona basarken çalıyorsa çalıyor sayılır. */
const calanMi = () => caliyorMu() || !!S.mikC && Date.now() - S.mikC < 6e4;
/** Mikrofona söylenen kumanda sözü; yaptıysa true. */
function sesKomut(ham) {
  const q = duz(sozTemiz(ham)), dk = sozUyku(q);
  if (dk) { if (!calanMi()) { serit("Önce bir radyo çal"); return true; } uykuYap(dk); serit(dk + " dakika sonra susacak", "Kurma", () => uykuYap(0)); return true; }
  if (/^(?:(?:radyoyu |muzigi |sesi |sunu |bunu )?(?:kapat|durdur|sustur|kes)|dur|sus|kapat (?:sunu|bunu|radyoyu))$/.test(q)) { if (calanMi()) { S.mikC = 0; yerel("komut", "duraklat"); D = { ...D, durum: "durdu", parca: "" }; yuzGuncelle(); } return true; }
  if (/^(?:sonraki(?: radyo| kanal)?(?:ya gec|yi ac|na gec|ni ac)?|baska (?:bir )?(?:radyo|kanal|sey)(?: ac| cal)?|(?:radyoyu |kanali |bunu )?(?:degistir|gec)|bunu (?:sevmedim|begenmedim))$/.test(q)) { gec(1); return true; }
  if (/^(?:son|az once|demin|biraz once) (?:dinledigim|caldigim|acik olan|calan)(?: radyo| kanal)?(?:ya|a|yu|i)?(?: don| gec| ac| cal)?$|^(?:eski radyoya|son radyoya) don$/.test(q)) { const c = simdi(), s = K.son.find(x => !c || x.id !== c.id); if (s) { cal([s], 0); serit(s.ad); } else serit("Daha önce dinlediğin başka radyo yok"); return true; }
  if (/^(?:bir )?onceki(?: radyo| kanal)?(?:ya don|ya gec|yi ac|na don|ni ac)?$/.test(q)) { gec(-1); return true; }
  if (/^(?:devam(?: et)?|cal|radyo(?:yu)? (?:ac|cal)|ac)$/.test(q)) { if (!calanMi()) calDugme(); return true; }
  if (/^(?:bunu |bu radyoyu )?favori(?:lere|lerime|me|ye)? ?(?:ekle|al|koy)$/.test(q) && simdi()) { if (K.fav.some(x => x.id === simdi().id)) serit("Zaten favorilerinde"); else favDegis(simdi()); return true; }
  return false;
}
function turdenListe(soz) {
  const q = duz(soz).replace(/'\S*/g, " ").replace(/\b(tatli|radyoda|radyolari|radyosu|radyosunu|radyo|muzigi cal|sarkilari|sarkisi|sarki|kanali|biraz|bir|cal|calsana|ac|acar|misin|dinle|dinlet|lutfen)\b/g, " ").replace(/\s+/g, " ").trim(); if (!q) return null;
  const t = TUR_SOZ[q] || TUR_SOZ[q.replace(/ muzik$| muzigi$/, "")], il = !t && IL_DUZ.get(q), hepsi = gorunen([...K.fav, ...K.ozel, ...TR]), gor = new Set();
  if (!t && !il) return null;
  if (hepsi.some(s => duz(s.ad) === q)) return null;                 // tam bu adda bir radyo var: o çalınır
  const l = hepsi.filter(s => (t ? (s.tur || []).includes(t) : s.il === il) && !acilmazMi(s.id) && !gor.has(s.id) && gor.add(s.id));
  return l.length ? { ad: t ? (TURLER.find(x => x[0] === t) || [])[1] : il, l: l.slice(0, 80) } : null;
}

// ---- favorilerin rehberdeki son hâli: Türkiye listesinde olmayan (dünya) favoriler de tazelenir --------------------------
const FAV_BAK = 3 * 864e5;
async function favDenetle(zorla) {
  const tr = new Set(TR.map(s => s.id)), l = K.fav.filter(f => /^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(f.id) && !tr.has(f.id)).slice(0, 60);
  if (!l.length || (!zorla && Date.now() - (K.ayar.favBak || 0) < FAV_BAK)) return 0;
  let ham; try { ham = await api("stations/byuuid?uuids=" + l.map(f => f.id).join(",")); } catch (x) { return 0; }
  if (!Array.isArray(ham)) return 0; const yol = u => String(u).split("?")[0]; let n = 0; S.kapali = new Set();
  for (const x of ham) {
    const f = x && K.fav.find(y => y.id === x.stationuuid), u = x && (x.url_resolved || x.url); if (!f) continue;
    if (x.lastcheckok === 0) { S.kapali.add(f.id); continue; }
    if (!webMi(u) || f.url.some(a => yol(a) === yol(u))) continue;
    f.url = [u, ...f.url].slice(0, 5); f.bit = [x.bitrate > 0 && x.bitrate <= 512 ? x.bitrate : 0, ...(f.bit || [])].slice(0, 5); n++;       // rehberdeki yeni adres öne, eskisi yedek
  }
  K.ayar.favBak = Date.now(); kaydet(); if (n) { kuyrukTazele(); yerel("kuyruk", paket()); }
  if (S.kapali.size && S.sekme === "fav" && !S.pencere && !S.tam) { const t = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = t; }
  return n;
}

const EK_EYLEM = {
  yenilik: yenilikAc,
  kurulum: kurulumAc, kurtur: (d, el) => { const o = S.kur, i = o.tur.indexOf(d.t); if (i >= 0) o.tur.splice(i, 1); else o.tur.push(d.t); el.setAttribute("aria-pressed", i < 0); },
  kuruluoner: () => { S.kur.il = $("#k_il").value; kurulumOneriAc(); }, kurulumbitir: kurulumBitir,
  kurulumgec: () => { K.ayar.kurulum = true; S.kur = null; kaydet(); kapat(); ciz(); serit("Sonra istersen: Daha › Sana göre radyolar"); },
  sehrim: () => { S.il = S.il === K.ayar.il ? "" : K.ayar.il; if (S.il && S.tur && !gorunen(TR).some(s => s.il === S.il && (s.tur || []).includes(S.tur))) S.tur = ""; ilSecenek(); listeCiz(); $("#ekran").scrollTop = 0; },
  gecmis: gecmisAc, gecmiscal: d => { const l = S.gecmisL, s = l && l[+d.i]; if (!s) return; kapat(); cal(l, +d.i); },
  gecmisfav: d => { const s = S.gecmisL && S.gecmisL[+d.i]; if (!s) return; favDegis(s); gecmisAc(); },
  aktar: aktarAc, aktarver: d => aktarVer(d.b), aktarekle: aktarEkle,
  aktaral: () => { const m = $("#t_liste").value, r = tasimaOku(m); if (r && (r.l.length || r.begeni.length)) { tasiAc(); $("#t_kod").value = m; return serit("Bu bir taşıma kodu; “Bu telefona ekle”ye dokun"); }
    const l = listeCoz(m); if (!l.length) return serit("Listede yayın adresi bulunamadı"); aktarSor(l); },
  ozelduzen: () => ozelDuzenAc(S.pencere === "ozelhata" ? S.ozelId : (simdi() || {}).id), ozelduzenkaydet: ozelDuzenKaydet, ozelsilid: () => ozelSil(S.ozelId),
  notac: notAc, notkaydet: () => { notYaz(S.notId, $("#n_not").value); serit(K.not[S.notId] ? "Not kaydedildi" : "Not silindi"); bilgiAc(); }, notsil: () => { notYaz(S.notId, ""); serit("Not silindi"); bilgiAc(); },
  logoac: logoAc, logosec: d => { if (!webMi(d.u)) return; logoKoy(S.logoId, d.u); serit("Logo değişti"); bilgiAc(); },
  logourl: () => { const u = $("#l_url").value.trim(); if (!webMi(u)) return serit("Resim adresi http:// ya da https:// ile başlamalı"); logoKoy(S.logoId, u); serit("Logo değişti"); bilgiAc(); },
  logosil: () => { logoKoy(S.logoId, ""); serit("Eski logoya dönüldü"); bilgiAc(); },
  seskalip: d => { const x = SES_KALIP[+d.i]; if (!x) return; K.ses.bas = x[1]; K.ses.tiz = x[2]; sesYolla(); kaydet(); const t = $(".pencere").scrollTop; sesAc(); $(".pencere").scrollTop = t; },
  sarkicok: () => { S.sarkiSekme = "cok"; S.sarkiAra = ""; sarkilarAc(); },
  program: programAc, durac: () => { K.dur.acik = !K.dur.acik; S.durAtla = 0; kaydet(); durYolla(); durBak(); programAc(); if (K.dur.acik) { const an = durAn(); if (an) serit(`Radyo ${saatYaz(an)} olunca susacak`); } }
};
