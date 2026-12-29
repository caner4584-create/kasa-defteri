"use strict";
/* Tatlı Podcast — arayüz 5 ekleri: kayıt temizliği, takip edilenlerde bölüm arama, yarım kalanlar, dakikayla paylaşma, ilk açılış önerileri, dinleme özeti. uyg.js ve ek.js'ten çağrılır. */

/** Sesle söylenen sözden "lütfen", "ya", "bakalım" gibi ekleri atar. */
function sozTemiz(m) { let s = String(m || "").replace(/[.!?,]+/g, " ").replace(/\s+/g, " ").trim(); for (let i = 0; i < 4; i++) { const y = s.replace(/^(?:hey|şey|lütfen|hadi|haydi|peki|bana|bir de)\s+(?=\S)/i, "").replace(/\s+(?:lütfen|ya|be|bakalım|hadi|haydi|kanka|abi|olur mu|bi zahmet|bir zahmet|sana zahmet|mümkünse)$/i, ""); if (y === s || !y) break; s = y; } return s; }
/** "yarım saat sonra kapat", "30 dakikaya sustur": dakika; değilse 0. */
function sozUyku(q) { const m = /(?:^| )(?:(\d+)|(yarim)|(bir|1)?) ?(bucuk )?(dakika|dk|saat)\S*(?: sonra| icinde)? .*?(?:kapat|kapan|sus|sustur|durdur|dur)\S*$/.exec(q); if (!m) return 0; const n = (m[1] ? +m[1] : m[2] ? .5 : 1) + (m[4] ? .5 : 0), dk = Math.round(m[5] === "saat" ? n * 60 : n); return dk > 0 && dk <= 720 ? dk : 0; }
/** Mikrofon açıkken telefon sesi geçici keser: mikrofona basarken çalıyorsa çalıyor sayılır. */
const calanMi = () => mesgul() || !!S.mikC && Date.now() - S.mikC < 6e4;
/** Mikrofona söylenen kumanda sözü; yaptıysa true. */
function sesKomut(ham) {
  const q = sade(sozTemiz(ham)), dk = sozUyku(q);
  if (dk) { if (!calanMi()) { serit("Önce bir bölüm çal"); return true; } S.geceKur = false; yerel("uyku", dk); serit(dk + " dakika sonra susacak", "Kurma", () => yerel("uyku", 0)); return true; }
  if (/^(?:(?:podcasti |sesi |sunu |bunu )?(?:kapat|durdur|duraklat|sustur)|dur|sus)$/.test(q)) { if (calanMi()) { S.mikC = 0; yerel("komut", "duraklat"); } return true; }
  if (/^(?:devam(?: et)?|kaldigim yerden(?: devam)?(?: et)?|cal|oynat)$/.test(q)) { if (!calanMi()) yerel("komut", "oynat"); return true; }
  if (/^(?:sonraki(?: bolum)?(?:e gec|u ac|ye gec)?|bunu gec|baska bolum(?: ac)?)$/.test(q)) { yerel("komut", "sonraki"); return true; }
  if (/^(?:(?:biraz )?geri (?:sar|al|git)|basa sar biraz)$/.test(q)) { yerel("komut", "geri"); return true; } if (/^(?:(?:biraz )?ileri (?:sar|al|git)|reklami (?:gec|atla))$/.test(q)) { yerel("komut", "ileri"); return true; }
  return false;
}
/** Aranacak söz: "teknoloji podcasti bul lütfen" → "teknoloji". */
const sozAra = m => { const t = sozTemiz(m), y = t.replace(/\s+(?:podcast(?:'?(?:i|ini|leri|lerini|ler))?\s+)?(?:ara|bul|aç|çal|göster|dinle|dinlet)$/i, "").replace(/\s+podcast(?:'?(?:i|ini|leri|lerini|ler))?$/i, "").replace(/\s+(?:hakkında|ile ilgili)$/i, "").trim(); return y || t; };
const YENILIK8 = ["Bölümün içinde ara: notlarda, konularda ve yer imlerinde bulur, dokununca o ana atlar.", "“Şu ana not yaz” ile dakikasıyla not al, notlarını paylaş.", "İndirdiğin bölümlerde uzun sessizlikleri atla, kısık konuşanı yükselt (uygulamanın 1.6 sürümüyle).", "Sıranı tek dokunuşla diz, beğenmezsen geri al.", "Bölümü Tatlı Hoparlör ile evdeki cihazlara yolla, kaldığın yerden geri al (1.6 sürümüyle)."];
const YENILIK7 = ["Çalarken mikrofona “durdur” ya da “yarım saat sonra kapat” deyince artık dinliyor; bölüm kendiliğinden yeniden başlamıyor."];
const YENILIK6 = ["Mikrofona “durdur”, “devam et”, “sonraki bölüm”, “geri sar”, “yarım saat sonra kapat” diyebilirsin; aradığını da konuştuğun gibi söyle: “teknoloji podcasti bul lütfen”."];
const YENILIK5 = ["Arama artık takip ettiğin podcast'lerin bölümlerinde de arıyor: yaz, “Takip ettiklerinde”ye dokun. İnternet gerekmez.", "Podcast sayfasında ve İndirilen'de “Yarım kalanlar” süzgeci var.", "Sırada bölümleri aşağı da alabilir, boşalttığın sırayı geri getirebilirsin.", "Bir bölümün tam o dakikasını paylaşabilirsin: bölüme dokun, “anını paylaş”ı seç.", "Dinleme süren sayfasında son 30 günün özeti, günlük ortalaman ve arka arkaya dinlediğin gün sayısı var.", "Sürüş ekranına tek dokunuşla yer imi düğmesi eklendi.", "İndirilenlerin hepsini tek seferde silebilirsin.", "Bozuk bir yedek dosyası artık uygulamayı bozamaz."];

// ---- kayıt temizliği -------------------------------------------------------------------------------------------
const podKimlik = s => typeof s === "string" && /^[ir][0-9a-f]{1,24}$/.test(s), adresMi = s => typeof s === "string" && /^https?:\/\/\S+$/.test(s);
const aralik = (v, en, cok, yoksa) => typeof v === "number" && isFinite(v) && v >= en && v <= cok ? v : yoksa;
/** Ayarlar: her biri beklenen türde ve aralıkta; değilse varsayılan. Bozuk kayıt ya da elle değiştirilmiş yedek ekranı kullanılmaz hâle getirmesin. */
function ayarTemiz(a) {
  const v = VARSAYILAN.ayar, y = {}; a = a && typeof a === "object" ? a : {};
  for (const k of Object.keys(a)) if (/^(string|number|boolean)$/.test(typeof a[k])) y[k] = a[k];
  for (const k of Object.keys(v)) if (typeof y[k] !== typeof v[k]) y[k] = v[k];
  const biri = (k, l) => { if (!l.includes(y[k])) y[k] = v[k]; };
  biri("tema", ["oto", "acik", "koyu"]); biri("yazi", [1, 1.15, 1.3]); biri("tus", ["sar", "gec"]); biri("tsira", ["yeni", "cok", "ad"]); biri("ulke", ULKELER.map(x => x[0]));
  y.geri = aralik(y.geri, 5, 120, v.geri); y.ileri = aralik(y.ileri, 5, 120, v.ileri); y.hiz = aralik(y.hiz, 0.5, 3, v.hiz); y.gece = aralik(y.gece, 0, 180, v.gece); y.cvSes = y.cvSes.slice(0, 60);
  return y;
}
const bolumGecerli = b => !!b && typeof b === "object" && typeof b.id === "string" && /^[0-9a-f]{4,40}$/.test(b.id) && adresMi(b.url) && podKimlik(b.pod);
const bolumDuz = b => { const o = { id: b.id, ad: String(b.ad || "Adsız bölüm"), url: b.url, t: Number(b.t) || 0, s: Number(b.s) || 0, pod: b.pod, podAd: String(b.podAd || ""), kapak: typeof b.kapak === "string" ? b.kapak : "" }; if (typeof b.bk === "string") o.bk = b.bk; if (adresMi(b.feed)) o.feed = b.feed; if (b.oto === true) o.oto = true; return o; };
/** Telefondaki kaydı açılışta elden geçirir: türü yanlış ya da eksik olan girdiler atılır, kalanlar düzeltilir. */
function kayitTemiz(y) {
  const gor = new Set(); y.ayar = ayarTemiz(y.ayar);
  y.takip = (Array.isArray(y.takip) ? y.takip : []).filter(t => t && typeof t === "object" && podKimlik(t.id) && adresMi(t.feed) && !gor.has(t.id) && gor.add(t.id)).map(t => {
    t.ad = String(t.ad || t.feed).slice(0, 300); t.kapak = typeof t.kapak === "string" ? t.kapak : ""; t.yazar = typeof t.yazar === "string" ? t.yazar : ""; t.z = Number(t.z) || 0;
    for (const a of ["hiz", "atla", "son", "tut"]) { const n = Number(t[a]); if (n > 0 && isFinite(n)) t[a] = a === "hiz" ? Math.max(0.5, Math.min(3, n)) : Math.min(Math.round(n), 3600); else delete t[a]; }
    if (typeof t.grup === "string" && t.grup.trim()) t.grup = t.grup.trim().slice(0, 30); else delete t.grup;
    return t;
  });
  y.kayitli = (Array.isArray(y.kayitli) ? y.kayitli : []).filter(bolumGecerli).map(bolumDuz).slice(0, 300);
  y.im = (Array.isArray(y.im) ? y.im : []).filter(m => m && typeof m === "object" && bolumGecerli(m.b) && Number(m.t) >= 0).map(m => ({ b: bolumDuz(m.b), t: Math.floor(Number(m.t)), n: String(m.n || "").slice(0, 500), z: Number(m.z) || 0 })).slice(0, 500);
  y.ara = (Array.isArray(y.ara) ? y.ara : []).filter(x => typeof x === "string" && x.trim()).map(x => x.slice(0, 120)).slice(0, 6);
  for (const a of ["eski", "gor", "turler", "cevir"]) if (!y[a] || typeof y[a] !== "object" || Array.isArray(y[a])) y[a] = {};
  y.hedef = hedefTemiz(y.hedef); y.listeler = listeTemiz(y.listeler); y.defter = defterTemiz(y.defter);
  y.yen = Number(y.yen) || 0;
  return y;
}

// ---- yarım kalanlar, dakikayla paylaşma ---------------------------------------------------------------------------
const yarimMi = b => { const k = KON[b.id]; return !!k && k[2] !== 1 && k[0] > 15000; };
/** Bölümde gelinen yer (ms): çalıyorsa şimdiki an, değilse kaldığı yer. */
const anMs = b => S.d.id === b.id && Q.liste.length ? simdiki() : yarimMi(b) ? KON[b.id][0] : 0;

// ---- takip edilenlerin bölümlerinde arama --------------------------------------------------------------------------
/** Telefondaki bölüm listelerinde arar (internet gerekmez). Her podcast'ten sonra ekrana nefes aldırır. */
async function takipAra() {
  const kel = sade(S.ara).trim().split(/\s+/).filter(Boolean), no = S.araNo, y = []; S.tSonuc = null; S.tEksik = 0;
  const yerinde = () => S.sekme === "kesfet" && !S.yol.length && S.araTur === "tak"; if (yerinde()) ciz();
  if (kel.length) for (const t of K.takip.slice()) {
    const v = cozJ(yerel("besleme", t.id), null);
    if (v && Array.isArray(v.bolum)) { for (const b of v.bolum) { const m = sade(b.ad) + " " + sade(b.o); if (kel.every(k => m.includes(k))) y.push(tam(b, t)); } } else S.tEksik++;
    await new Promise(r => setTimeout(r, 0)); if (no !== S.araNo) return;
  }
  y.sort((a, b) => b.t - a.t); S.tSayi = y.length; S.tSonuc = y.slice(0, 150); if (yerinde() && !S.pencere) ciz();
}
function takipAraCiz() {
  if (!S.tSonuc) return bekle("Takip ettiklerinde aranıyor…");
  const eksik = S.tEksik ? `<p class="not">${S.tEksik} podcast'in bölüm listesi henüz telefonda değil; bir kez açınca onlar da aranır.</p>` : "";
  if (!S.tSonuc.length) return bos("Sonuç yok", `Takip ettiğin podcast'lerde “${e(S.ara)}” geçen bölüm bulunamadı.`) + eksik;
  return `<p class="not">${S.tSayi} bölüm bulundu${S.tSayi > S.tSonuc.length ? ", en yeni " + S.tSonuc.length + " tanesi gösteriliyor" : ""}.</p>` + S.tSonuc.map(b => satir(b, true)).join("") + eksik;
}

// ---- ilk açılış: en çok dinlenenlerden öneri -------------------------------------------------------------------------
function ilkCiz() {
  const l = S.liste[""];
  if (l === undefined) { listeAl("").then(() => { if (S.sekme === "dinle" && !S.yol.length && !S.pencere && !yaziyor()) ciz(); }); return ""; }
  if (!Array.isArray(l)) return ""; const g = (K.ayar.alfabe ? l.filter(p => !baskaAlfabe(p.ad)) : l).slice(0, 12); if (g.length < 3) return "";
  return baslik("Başlamak için: en çok dinlenenler") + `<div class="yatay">${g.map(p => { PL.set("i" + p.it, p); return `<button class="dv on" data-a="podl" data-id="i${p.it}">${kp(p.kapak, p.ad, 300)}<b>${e(p.ad)}</b></button>`; }).join("")}</div>`;
}

// ---- dinleme özeti ----------------------------------------------------------------------------------------------------
/** s: {"2026-12-26": saniye…}. Dönen: son 30 gün toplamı, dinlenen gün sayısı, arka arkaya gün (bugün ya da dünle biten), en uzun gün. */
function dinlemeOzeti(s) {
  let ay = 0, gunSay = 0, seri = 0, enCok = 0, enGun = null;
  for (let i = 0; i < 30; i++) { const t = gunOnce(i), n = Number(s[gunAd(t)]) || 0; ay += n; if (n >= 60) gunSay++; if (n > enCok) { enCok = n; enGun = t; } }
  for (let i = (Number(s[gunAd(gunOnce(0))]) || 0) >= 60 ? 0 : 1; i < 400 && (Number(s[gunAd(gunOnce(i))]) || 0) >= 60; i++) seri++;
  return { ay, gunSay, seri, enCok, enGun };
}
function ozetCiz(s) {
  const o = dinlemeOzeti(s), l = Object.keys(KON); if (!o.ay && !l.length) return "";
  const bitti = l.filter(i => KON[i][2] === 1).length, yarim = l.filter(i => KON[i][2] !== 1 && KON[i][0] > 15000).length;
  return baslik("Son 30 gün") + `<div class="ist oz"><div><b>${sureYaz(o.ay) || "0 dk"}</b><small>toplam</small></div><div><b>${sureYaz(o.gunSay ? o.ay / o.gunSay : 0) || "0 dk"}</b><small>dinlediğin gün başına</small></div><div><b>${o.seri} gün</b><small>arka arkaya</small></div></div>
    <p class="not">${o.gunSay ? "30 günün " + o.gunSay + " gününde dinledin. " : ""}${o.enGun ? "En uzun gün: " + tarihYaz(+o.enGun) + ", " + sureYaz(o.enCok) + ". " : ""}Bugüne dek bitirdiğin bölüm: ${bitti}${yarim ? ", yarım bıraktığın: " + yarim : ""}.</p>`;
}
