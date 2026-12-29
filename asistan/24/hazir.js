"use strict";
/* Hazır işler: tek sözle sırayla birkaç iş ("Dükkânı açıyorum", "İyi geceler"). Sözü, sırası ve saati kullanıcının; kayıt K.ozel'de:
   {ad, l: [iş], soz: [başka söyleyişler], id, z: {a: açık, g: [0 pazar … 6], s: gün içi dakika, k: bildirim anahtarı}}.
   İlk yarı saf (hazirCoz, yeniUygCoz, hazirKayit: sinama/hazir.js sınar), ikinci yarı işi yapar ve düzenleme sayfasıdır.
   Kurallar: arama, mesaj ve geri alınamayan iş her zaman sorulur; olmayan adım ötekileri durdurmaz; saati gelince yalnız bildirim çıkar, kullanıcı dokunmadan iş yapılmaz. */
// [kimlik, ad, ikon, başka söyleyişler, işler ([söz, gereken uygulama])]
const HAZIR = [
  ["dukkan", "Dükkânı açıyorum", "fis", ["Dükkânı açtım"], [["Hava nasıl"], ["Ödenmemiş faturalarım ne", "cuzdan"], ["Listemi oku"], ["Radyoyu aç", "radyo"]]],
  ["kapanis", "Dükkânı kapatıyorum", "kilit", ["Dükkânı kapattım"], [["Bugün ne kadar harcadım", "cuzdan"], ["Yarın ödemem var mı", "cuzdan"], ["Yarın hava nasıl"], ["Müziği durdur"]]],
  ["yol", "Yola çıkıyorum", "konum", ["Yola çıktım", "Arabaya bindim"], [["Hava nasıl"], ["Radyoyu aç", "radyo"], ["Sürüş modunu aç", "arac"]]],
  ["gece", "İyi geceler", "saat", ["Ben yatıyorum"], [["Yarın hava nasıl"], ["Yarın ödemem var mı", "cuzdan"], ["Müziği durdur"], ["Feneri kapat"], ["Telefonu sessize al"]]],
  ["ev", "Eve geldim", "yildiz", ["Eve vardım"], [["Telefonu sessizden çıkar"], ["Listemi oku"], ["Radyoyu aç", "radyo"]]],
  ["evden", "Evden çıkıyorum", "gunes", [], [["Hava nasıl"], ["Listemi oku"], ["Şarjım kaç"]]],
  ["is", "İşe başlıyorum", "takvim", [], [["Bugün hangi ödemeler var", "cuzdan"], ["Hatırlatmalarım neler"], ["Telefonu sessizden çıkar"]]],
  ["toplanti", "Toplantıya giriyorum", "balon", ["Toplantıdayım"], [["Müziği durdur"], ["Telefonu sessize al"]]]
];
const HAZIR_SOZ = [["dukkan", /^ (?:dukkani|is ?yerini|magazayi|ofisi) (?:aciyorum|aciyoruz|actim|actik) $/], ["kapanis", /^ (?:dukkani|is ?yerini|magazayi|ofisi) (?:kapatiyorum|kapatiyoruz|kapattim|kapattik) $/], ["ev", /^ ev(?:e|deyim)(?: (?:geldim|vardim|girdim|geldik|dondum))? $/], ["evden", /^ evden (?:cikiyorum|ciktim|cikiyoruz) $/], ["is", /^ (?:ise|calismaya) (?:basliyorum|basladim|geldim|vardim) $/], ["toplanti", /^ toplanti(?:dayim|ya giriyorum|ya girdim|m basliyor|m var simdi) $/]];
/** "Hazır işlerim", "eve geldim" (daha kurulmamışsa kurmayı önerir), "iyi geceler işlerini her gün 23'te başlat". */
function hazirCoz(q, metin, simdi) {
  let m; if (/^ (?:yeni )?hazir is(?:i|ler)? (?:ekle|olustur|yap|kur|tanimla) $|^ yeni hazir is $/.test(q)) return { is: "hazirListe", ekle: true };
  if (/^ (?:benim )?hazir is(?:ler|lerim|lerimi|leri|ler(?:im)?e)?(?: (?:goster|ac|neler|ne|listele|duzenle|bak|hangileri))? $/.test(q)) return { is: "hazirListe" };
  for (const h of HAZIR_SOZ) if (h[1].test(q) && q !== " eve ") return { is: "hazirOner", s: h[0] };
  if ((m = /^\s*["“”]?(.+?)["“”]?\s+(?:hazır\s+)?(?:işlerini|işini|komutunu)\s+(?:sil|kaldır|iptal et)\s*$/iu.exec(String(metin).replace(/[.!?]+\s*$/, ""))) && (HAZIR.some(h => hzSade(h[1]) === hzSade(m[1])) || typeof K !== "undefined" && !!hazirBul(m[1]))) return { is: "rutinSil", ad: m[1].trim() };
  if (!/ (?:hatirlat|not|listeye)\S* /.test(q) && (m = /^\s*["“”]?(.+?)["“”]?\s+(?:hazır\s+)?(?:işlerini|işini|işleri|komutunu)\s+(.+?)\s+(?:kur|başlat|çalıştır|yap|sor|ayarla)\s*$/iu.exec(String(metin).replace(/[.!?]+\s*$/, "")))) {
    const ad = hzSade(m[1]), var_ = HAZIR.some(h => hzSade(h[1]) === ad) || typeof K !== "undefined" && !!hazirBul(m[1]), z = var_ && zamanAl(new Soz(m[2]), simdi);
    if (var_ && z && z.saat) return { is: "hazirKur", ad: m[1].trim(), g: z.gunler ? z.gunler.slice() : z.tekrar === "gun" ? [0, 1, 2, 3, 4, 5, 6] : z.tekrar === "haftaici" ? [1, 2, 3, 4, 5] : z.tekrar === "haftasonu" ? [0, 6] : z.tekrar === "hafta" ? [new Date(z.z).getDay()] : [], s: new Date(z.z).getHours() * 60 + new Date(z.z).getMinutes() };
  }
  return null;
}
const hzSade = t => zSade(String(t)).replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();

// ---- öbür Tatlı uygulamalar: kapısı olmayan yalnız açılır ----------------------------------------------------------------------------
const TUYG = [
  ["gezi", /^ (?:(?:tatilde|bu hafta sonu|hafta sonu|bugun|bu yaz|yazin|bayramda|yarin) )?nere(?:ye|lere) (?:gideyim|gidelim|gitsek|gitsem|gidilir|gidebiliriz)(?: (?:bu hafta sonu|hafta sonu|bugun|tatilde|bu yaz|bayramda))? $| (?:gezecek|gezilecek|gidilecek|tatil icin) (?:guzel )?yer\S* (?:oner|bul|soyle|goster|ne|neresi)\S* $|^ nere\S* gide\S* (?:uygulama\S* )?ac $|^ (?:gezi|tatil|bavul)\S* (?:plan\S*|liste\S*|uygulama\S*|hazirlig\S*)(?: \S+)? (?:ac|goster) $/, ""],
  ["haberci", / haber nobetci| nobetci haber|^ (?:takip ettigim|izledigim|sectigim) (?:haber|konu)\S*(?: \S+)? (?:goster|ac|oku|neler|var mi|ne) $/, "ozet"],
  ["tuzak", / tuzak avci|^ (?:bu|su|gelen|bana gelen) (?:\S+ )?(?:mesaj|link|baglanti|site|sms|adres|eposta|mail|numara)\S*(?: \S+)? (?:tuzak|dolandirici|sahte|guvenli|guvenilir|gercek)\S*(?: m[iu]\S*)? $|^ (?:sahte|dolandirici|tuzak) (?:mesaj|link|sms|site)\S*(?: m[iu])?(?: \S+)? $/, ""],
  ["ekran", /^ (?:\S+ )?(?:hareketli |yeni |canli )?duvar kagid\S* (?:uygulama\S* )?(?:ac|degistir|sec|goster|koy|yap)\S* $|^ tatli ekran(?:i|a)?(?: ac| gir)? $/, ""],
  ["kumanda", /^ (?:bluetooth |televizyon |tv )?kumanda\S*(?: uygulama\S*)?(?: ac| gir)? $|^ telefon(?:u|umu) (?:kumanda|fare|mouse|klavye|oyun kolu)(?: olarak)? (?:yap|kullan|cevir)\S* $/, ""],
  ["okul", /^ okul arkadas\S*(?: ac)? $|^ (?:okul|odev) uygulama\S* ac $|^ (?:ders program|odevler|cantam|canta liste)\S*(?: (?:ac|goster|ne|neler|neydi))? $/, ""]
];
/** Yeni uygulamalara söz: {is: "hop", k, ad} hoparlör kapısı; {is: "tuyg", u, s} uygulamayı (varsa sayfasını) açar; {is: "podIs", k}. */
function yeniUygCoz(q) {
  if (/ (?:hatirlat|animsat|unutturma|not al|listeye|listeme|mesaj at|yaz|soyle|ilet)\S* $/.test(q) || /^ (?:not|listeye|internette|google\S*) /.test(q)) return null;
  if (/ hoparlor/.test(q) && !/ (?:telefon\S*|al|nasil|neden|niye|hangisi|fiyat|ne kadar|kac lira|bozul\S*|calismiyor)(?= )| hoparlore /.test(q) && q.trim().split(" ").length < 9) {
    const V = r => r.test(q);
    if (V(/ (?:kac|ne cal\S*|durum\S*|bagli|caliyor|acik mi|hangi)/)) return { is: "hop", k: "durum" };
    if (V(/ (?:sonraki|siradaki|gec|atla|degistir)\S* /)) return { is: "hop", k: "sonraki" }; if (V(/ onceki\S* /)) return { is: "hop", k: "onceki" };
    if (V(/ (?:durdur|sustur|sussun|dursun|kapat|kapa|kes|duraklat)\S* $/)) return { is: "hop", k: "dur" }; if (V(/ devam/)) return { is: "hop", k: "devam" };
    if (V(/ hoparlor\S*de \S*/) && V(/ (?:cal|ac|dinle|dinlet|oynat)\S* $/)) return { is: "hop", k: "cal" }; if (V(/ ac\S* $/) || /^ tatli hoparlor $/.test(q)) return { is: "hop", k: "ac" };
    return null;
  }
  const pd = /^ (?:podcast\S* |bolumu? )?(?:(\d+) (?:saniye|sn) )?(ileri|geri) sar\S*(?: podcast\S*)? $/.exec(q); if (pd) return { is: "podIs", k: pd[2] }; if (/^ (?:podcast\S* )?sonraki bolum\S*(?: gec| ac| cal)?(?: podcast\S*)? $/.test(q)) return { is: "podIs", k: "sonraki" };
  for (const t of TUYG) if (t[1].test(q)) return { is: "tuyg", u: t[0], s: t[2] }; return null;
}

// ---- saate kurma ---------------------------------------------------------------------------------------------------------------------
/** Hazır işin bildirim kayıtları (hatir.json, tur "is"). Hafta içi, hafta sonu ve her gün tek kayıttır; öbürü gün başına bir. */
function hazirKayit(o, simdi) {
  const z = o && o.z; if (!z || !z.a || !Array.isArray(z.g) || !z.g.length || !(z.s >= 0 && z.s < 1440) || !o.id) return [];
  const g = z.g.filter((x, i) => x >= 0 && x < 7 && z.g.indexOf(x) === i).sort(), k = g.join(""), t = k === "0123456" ? "gun" : k === "12345" ? "haftaici" : k === "06" ? "haftasonu" : "";
  const ilk = l => { for (let i = 0; i < 9; i++) { const d = new Date(simdi); d.setDate(d.getDate() + i); d.setHours(Math.floor(z.s / 60), z.s % 60, 0, 0); if (d.getTime() > simdi && l.includes(d.getDay())) return d.getTime(); } return 0; };
  return (t ? [[g, t]] : g.map(x => [[x], "hafta"])).map((x, i) => ({ id: "is" + o.id + i, tur: "is", o: o.id, k: z.k || "", m: o.ad, z: ilk(x[0]), t: x[1] }));
}
const HZG = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"], HZK = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"], hzSaat = s => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
/** "Hafta içi 09:00", "Pazartesi ve Cuma 18:30". */
function hazirZYaz(z) { if (!z || !z.a || !z.g || !z.g.length) return ""; const g = z.g.slice().sort((a, b) => (a || 7) - (b || 7)), k = g.slice().sort().join(""), ad = k === "0123456" ? "Her gün" : k === "12345" ? "Hafta içi" : k === "06" ? "Hafta sonu" : g.length < 3 ? g.map(x => HZG[x]).join(" ve ") : g.map(x => HZK[x]).join(", "); return ad + " " + hzSaat(z.s); }
if (typeof module !== "undefined") module.exports = { HAZIR, TUYG, hazirCoz, yeniUygCoz, hazirKayit, hazirZYaz, hzSade };

// ---- bulma ve sıralama --------------------------------------------------------------------------------------------------------------------
const hazirAdlar = o => [o.ad].concat(Array.isArray(o.soz) ? o.soz : []);
const hazirBul = m => { const s = hzSade(sozDuzelt(m)); return s ? K.ozel.find(o => hazirAdlar(o).some(x => hzSade(x) === s)) : undefined; };
const HZ_ACAR = ["surus", "yol", "harita", "ac", "uygAra", "muzik", "web", "mesaj", "ara", "alet", "tuyg", "ayar", "konum", "esnaf", "zilYap", "alarmAc", "harcamaEkle"], HZ_KENDI = ["ara", "mesaj"];
/** Adımın türü: kendiliğinden yapılmayan (sorulan) ve başka ekran açan işler. */
function hazirTur(x) { const b = hazirBul(x), k = b ? null : komutCoz(x, Date.now()), is = k ? k.is : "ozel"; return { is, risk: RISK.includes(is), sorar: RISK.includes(is) || HZ_KENDI.includes(is), acar: HZ_ACAR.includes(is) && !(is === "konum" && k.goster) }; }
/** Şablonun bu telefonda işe yarayan adımları. */
const hazirSablon = h => ({ ad: h[1], soz: h[3].slice(), l: h[4].filter(x => !x[1] || !yokMu(x[1])).map(x => x[0]) });
const hazirRast = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a).map(x => (x % 36).toString(36)).join(""); };
/** Bildirim kayıtlarını hazır işe eşitler; sil: yalnız kaldırır. */
function hazirEsitle(o, sil) {
  if (!o || !o.id) return true; cozJ(yerel("hatirListe"), []).filter(h => h && h.tur === "is" && h.o === o.id).forEach(h => yerel("hatirSil", h.id)); if (sil) return true;
  return hazirKayit(o, Date.now()).every(h => yerel("hatirEkle", JSON.stringify(h)) === true);
}
const hazirSaatli = () => KOPRU >= 6 && yerelVar("hatirEkle");

// ---- çalıştırma --------------------------------------------------------------------------------------------------------------------------------
const HZ_SURE = 25000, HZ_OLMAZ = /(?:bulamad[ıi]m|bulunamad[ıi]|kurulu değil|güncellenmeli|aç[ıi]lamad[ıi]|alamad[ıi]m|anlayamad[ıi]m|anlamad[ıi]m|okuyamad[ıi]m|değiştirilemedi|kaydedilemedi|kurulamad[ıi]|kuramıyorum|ters gitti|izin vermedi|izn(?:im|ini) (?:yok|vermediğin)|yanıt vermedi|çalmıyor|favorin yok|fener yok|kurman gerekiyor)/i, HZ_ATLA = /^Tamam, (?:aramad[ıi]m|yazmad[ıi]m|yapmad[ıi]m|atlad[ıi]m)/;
/** de() her yanıtta çağırır: süren adımın sonucu yazıdan okunur. */
function hazirYanit(t) { const a = S.hz && S.hz.a; if (!a) return; a.t = a.t || t; if (HZ_ATLA.test(t)) a.d = "atla"; else if (HZ_OLMAZ.test(t)) { a.d = "olmadi"; a.t = t; } else if (a.d === "sor") a.d = "oldu"; }
/** Bir adım. Hata ya da yanıtsız kalma yalnız bu adımı düşürür. yanit: x, bekleyen sorunun yanıtıdır. */
async function hazirAdim(x, yanit) {
  const h = S.hz; if (!yanit || !h.a) h.l.push(h.a = { m: x, d: "oldu", t: "" }); const a = h.a;
  if (!yanit && hazirTur(x).risk) { S.bek = { tur: "hazirOnay", m: x }; a.d = "sor"; de(`“${x}” yapılsın mı?`, { d: [["evet", "Evet"], ["hayir", "Atla"]], dinle: true }); a.d = "sor"; a.t = ""; return; }
  let iv = 0, bitti = false; const sure = new Promise(c => { iv = setTimeout(() => c("sure"), HZ_SURE); });
  try { if (await Promise.race([tekIs(x).then(() => { bitti = true; }), sure]) === "sure" && !bitti) { a.d = "olmadi"; a.t = "Yanıt gelmedi."; } } catch (e) { a.d = "olmadi"; a.t = "Bir şey ters gitti."; if (window.KAY) console.log(e.stack); } finally { clearTimeout(iv); }
  if (S.bek) { a.d = "sor"; a.t = ""; } else if (!S.iptal) h.a = null;
}
/** Hepsi bitince: ne oldu, ne olmadı. */
function hazirBitir() {
  const h = S.hz; S.hz = null; if (!h || h.l.length < 2 && !h.l.some(x => x.d !== "oldu")) return; const say = d => h.l.filter(x => x.d === d), o = say("olmadi"), a = h.l.filter(x => x.d === "atla" || x.d === "sor"), n = h.l.length, IK_ = { oldu: ["tamam", "Tamam"], olmadi: ["kapat", "Olmadı"], atla: ["eksi", "Atlandı"], sor: ["eksi", "Atlandı"] };
  de(!o.length && !a.length ? `${h.ad}: ${n} iş tamam.` : `${h.ad}: ${n} işin ${n - o.length - a.length} tanesi tamam.` + (o.length ? ` Olmayan: ${o.map(x => x.m).join(", ")}.` : "") + (a.length ? ` Atlanan: ${a.map(x => x.m).join(", ")}.` : ""),
    { sessiz: !o.length, acik: true, k: `<ul class="hzo">${h.l.map(x => `<li class="${x.d}">${ik(IK_[x.d][0])}<span>${kac(x.m)}${x.d === "olmadi" && x.t ? `<small>${kac(x.t.length > 90 ? x.t.slice(0, 88) + "…" : x.t)}</small>` : ""}</span><b>${IK_[x.d][1]}</b></li>`).join("")}</ul>`, d: o.slice(0, 2).map(x => ["soyle", "Yeniden: " + x.m, x.m]).concat(h.id != null ? [["hazirac", "Düzenle", h.ad]] : []) });
}
/** Hazır işlerin bekleyen soruları; undefined: bu soru buraya ait değil. */
async function hazirBek(b, k, m) {
  if (b.tur === "hazirOnay") { if (k.is === "evet") { if (S.hz && S.hz.a) S.hz.a.t = ""; await isle(komutCoz(b.m, Date.now())); return true; } if (k.is === "hayir" || /^(?:atla|gec|bunu gec)$/.test(sade(m).trim())) { de("Tamam, atladım."); return true; } return false; }
  if (b.tur === "hazirBasla") { if (k.is === "evet" || /^(?:basla|baslat|baslasin|yap)$/.test(sade(m).trim())) { S.ardil = b.ad; return true; } if (k.is === "hayir") { de("Tamam, başlatmadım."); return true; } return false; }
  if (b.tur === "oneri") { if (k.is === "evet") { S.m.push({ b: 1, t: b.m }); await tekIs2(b.m); return true; } if (k.is === "hayir") { de("Tamam. Başka türlü söyler misin?", { d: [["ogretac", "Öğret", b.s]], dinle: true }); return true; } return false; }
  return undefined;
}
/** Bildirimden gelindi. basla: bildirimdeki "Başlat"a dokunuldu; değilse bir kez sorulur. */
function hazirNiyet(id, basla) {
  const o = K.ozel.find(x => x.id === id); S.yol = []; S.sekme = "sohbet"; ciz(); if (!o) { serit("Bu hazır iş silinmiş"); return; } if (basla) { calistir(o.ad, true); return; }
  S.sesli = false; S.hz = null; S.sonra = null; S.bek = { tur: "hazirBasla", ad: o.ad }; de(`${o.ad} zamanı. ${o.l.length} iş var: ${o.l.join(", ")}. Başlayayım mı?`, { d: [["evet", "Başlat"], ["hayir", "Bugün geç"]] });
}
const hazirDugme = id => { const h = HAZIR.find(x => x[0] === id); return h && !hazirBul(h[1]) ? [["hazirsab", "Bu söze iş bağla", id]] : []; };
async function hazirIs(k) {
  switch (k.is) {
    case "hazirListe": if (k.ekle) { hazirDuzAc(null, { ad: "", l: [] }); de("Yeni hazır iş sayfasını açtım.", { sessiz: true }); return true; } de(K.ozel.length ? `${K.ozel.length} hazır işin var: ${K.ozel.map(o => o.ad).join(", ")}.` : "Daha hazır işin yok. Hazır örneklerden birini seçebilirsin.", { k: K.ozel.length ? `<div class="orn">${K.ozel.map(o => `<button data-a="soyle" data-v="${kac(o.ad)}">${kac(o.ad)}</button>`).join("")}</div>` : "", d: (K.ozel.length ? [] : HAZIR.slice(0, 4).map(h => ["hazirsab", h[1], h[0]])).concat([["ozeller", "Düzenle", ""]]) }); return true;
    case "hazirOner": { const h = HAZIR.find(x => x[0] === k.s), s = hazirSablon(h); de(`Bu söze hazır iş bağlayabilirsin. Örneğin: ${s.l.join(", ")}.`, { d: [["hazirsab", "Kur", h[0]]], acik: true }); return true; }
    case "hazirKur": { const o = hazirBul(k.ad); if (!o) { const h = HAZIR.find(x => hzSade(x[1]) === hzSade(k.ad)); de(`“${h ? h[1] : k.ad}” daha hazır işin değil. Önce kuralım.`, { d: h ? [["hazirsab", "Kur", h[0]]] : [["ozeller", "Hazır işler", ""]] }); return true; } if (!hazirSaatli()) { de("Saate kurmak için uygulamanın yeni sürümünü kurman gerekiyor."); return true; } if (!k.g.length) { de("Hangi günler? “Her gün 23'te” ya da “hafta içi 9'da” gibi söyle.", { d: [["hazirac", "Elle seç", o.ad]] }); return true; }
      izin("bildirim", v => { if (!v) { de("Bildirim iznin kapalı, saate kuramadım.", { d: [["bildirimayar", "İzni aç", ""]] }); return; } hazirKimlik(o); o.z = { a: true, g: k.g, s: k.s, k: (o.z && o.z.k) || hazirRast(12) }; kaydet(); de(hazirEsitle(o) ? `Tamam. ${hazirZYaz(o.z)}, “${o.ad}” için bildirim çıkar; Başlat'a dokununca yaparım.` : "Saat kaydedilemedi.", { d: [["hazirac", "Değiştir", o.ad]] }); }); return true; }
    case "tuyg": { if (yokMu(k.u)) { yokYanit(k.u); return true; } const ok = k.s && yerelVar("sayfaAc") && yerel("sayfaAc", k.u, k.s) === true || yerel("uygAc", "com.tatlicilar." + k.u) === true; de(!ok ? EKSIK[k.u] + " açılamadı." : k.u === "tuzak" ? "Tuzak Avcısı açılıyor. Şüphelendiğin mesajı oraya yapıştır." : EKSIK[k.u].replace(/\?$/, "") + " açılıyor.", { sessiz: ok && k.u !== "tuzak" }); return true; }
    case "hop": await hopIs(k.k); return true;
    case "podIs": { if (yokMu("podcast")) { yokYanit("podcast"); return true; } const y = await kapi("podcast", k.k); de(y && y.tamam ? k.k === "sonraki" ? "Sonraki bölüm." : k.k === "ileri" ? "İleri sardım." : "Geri sardım." : "Tatlı Podcast şu an çalmıyor.", { sessiz: !!(y && y.tamam), d: y && y.tamam ? [] : [["soyle", "Podcast aç", "Podcast aç"]] }); return true; }
  }
  return false;
}

// ---- çalanlar: Tatlı Hoparlör, Radyo, Podcast ve telefondaki müzik uygulaması ---------------------------------------------------------------------
const hopDurum = async () => yokMu("hoparlor") ? null : kapi("hoparlor", "durum");
async function hopIs(ne) {
  if (yokMu("hoparlor")) return yokYanit("hoparlor"); const AC = [["uygac", "Tatlı Hoparlör'ü aç", "com.tatlicilar.hoparlor"]];
  if (ne === "ac") return de(yerel("uygAc", "com.tatlicilar.hoparlor") === true ? "Tatlı Hoparlör açılıyor." : "Tatlı Hoparlör açılamadı.", { sessiz: true });
  const d = await hopDurum(); if (!d) return yokYanit("hoparlor"); const og = d.oge && d.oge.ad ? d.oge.ad + (d.oge.kim ? ", " + d.oge.kim : "") : "";
  if (ne === "durum") return de(!d.acik ? "Tatlı Hoparlör şu an kapalı." : `Bu telefonla birlikte ${d.cihaz || 1} cihaz var. ` + (d.caliyor ? "Çalan: " + (og || "adı yok") + "." : "Şu an çalmıyor."), { d: d.acik ? [] : AC });
  if (ne === "cal" || ne === "devam") { if (d.acik && og) { const y = await kapi("hoparlor", "devam"); return de(y && y.tamam ? "Hoparlörlerde devam ediyor: " + og + "." : "Tatlı Hoparlör yanıt vermedi.", { sessiz: !!(y && y.tamam) }); } return de(yerel("uygAc", "com.tatlicilar.hoparlor") === true ? "Tatlı Hoparlör'de seçili bir şey yok. Açıyorum, ne çalacağını oradan seç." : "Tatlı Hoparlör açılamadı."); }
  if (!d.acik || !og && !d.caliyor) return de("Hoparlörler zaten çalmıyor.", { d: AC }); const y = await kapi("hoparlor", ne); de(y && y.tamam ? { dur: "Hoparlörleri durdurdum.", sonraki: "Sonraki.", onceki: "Önceki." }[ne] : "Tatlı Hoparlör yanıt vermedi.", { sessiz: !!(y && y.tamam) });
}
/** "Müziği durdur": çalan ne varsa susar. Çalan hiçbir şey yoksa öyle söylenir. */
async function durdurIs() {
  // Duraklat tuşu her durumda ve hemen gider: mikrofon için kısılan müzik geri gelmesin.
  const m = yerelVar("medya") ? yerel("medya", "dur") === true : null; yerel("muzikDur"); const [r, p, h] = await Promise.all([kapi("radyo", "dur"), kapi("podcast", "dur"), hopDurum()]); let oldu = !!(m || r && r.tamam || p && p.tamam);
  if (h && h.acik && h.caliyor) { const y = await kapi("hoparlor", "dur"); if (y && y.tamam) oldu = true; }
  de(oldu || m === null ? "Durdurdum." : S.sesli ? "Tamam, çalan varsa durdu." : "Çalan bir şey bulamadım.", { sessiz: true });
}
async function medyaIs(k) {
  const ne = k.k; if (!yerelVar("medya")) { if (ne === "devam") return radyo(""); return de("Şarkı değiştirmek için uygulamanın yeni sürümünü kurman gerekiyor."); }
  if (ne !== "devam") { const h = await hopDurum(); if (h && h.acik && h.caliyor) { const y = await kapi("hoparlor", ne); if (y && y.tamam) return de(ne === "sonraki" ? "Hoparlörlerde sonraki." : "Hoparlörlerde önceki.", { sessiz: true }); } }
  const ok = await medyaDene(ne); if (ok && ne === "devam" && KOPRU >= 6) { let c = false; for (let i = 0; i < 4 && !c; i++) { await new Promise(r => setTimeout(r, 500)); c = yerel("medya", "bak") === true; } if (!c) return de("Devam ettirecek bir şey bulamadım.", { d: [["soyle", "Radyoyu aç", "Radyoyu aç"]] }); }
  de(ok ? (ne === "sonraki" ? "Sonraki." : ne === "onceki" ? "Önceki." : "Devam ediyor.") : "Çalan bir şey bulamadım.", { sessiz: ok, d: ok ? [] : [["soyle", "Müziğe devam et", "Müziğe devam et"], ["soyle", "Radyoyu aç", "Radyoyu aç"]] });
}

// ---- sayfalar ------------------------------------------------------------------------------------------------------------------------------------
const hazirKimlik = o => { if (!o.id) o.id = "r" + hazirRast(8); return o.id; };
const hzAlt = o => [hazirZYaz(o.z), o.l.join(" · ")].filter(Boolean).join(" — ");
const hazirP = { ciz: () => { const s = HAZIR.filter(h => !hazirBul(h[1])); return `${ust("Hazır işler", yuv("ozelek", "arti", "Yeni hazır iş"))}<p class="not" style="padding-top:0">Bir söz seç, altına işleri sırala. Söyleyince hepsi sırayla yapılır.</p>${K.ozel.length ? `<div class="grp">${K.ozel.map((o, i) => `<div class="sat hzl"><button class="hza" data-a="ozelduz" data-v="${i}"><b>${kac(o.ad)}</b><small>${kac(hzAlt(o))}</small></button>${yuv("soyle", "cal", o.ad + " başlat", `data-v="${kac(o.ad)}"`)}</div>`).join("")}</div>` : ""}${s.length ? `<h2 class="bs">Hazır örnekler</h2><div class="grp">${s.map(h => satir(h[0] === "dukkan" ? "ozelornek" : "hazirsab", h[2], h[1], hazirSablon(h).l.join(" · "), `data-v="${h[0]}"`)).join("")}</div>` : ""}<p class="not">Arama, mesaj ve silme işlerinde her zaman sorarım. Bir iş olmazsa ötekiler sürer.</p>`; } };
const HZ_ONER = ["Hava nasıl", "Radyoyu aç", "Müziği durdur", "Listemi oku", "Hatırlatmalarım neler", "Ödenmemiş faturalarım ne", "Feneri kapat", "Telefonu sessize al", "Ses yüzde 50", "Haberleri oku", "Sürüş modunu aç", "Şarjım kaç", "Annemi ara"];
function hazirDuzAc(i, o) { const z = o.z || {}; S.hd = { i, ad: o.ad || "", soz: (o.soz || []).join(", "), l: o.l.slice(), a: !!z.a, g: z.g ? z.g.slice() : [1, 2, 3, 4, 5], s: z.s >= 0 ? hzSaat(z.s) : "09:00" }; const e = ustSayfa(); if (e && e.ad === "hazirduz") ciz(); else sayfaAc("hazirduz"); }
/** Eski çağrı adı: sınamalar ve öğretme penceresi kullanır. */
const ozelForm = (i, o) => hazirDuzAc(i, o);
const hazirOku = () => { const d = S.hd; if (!d || !$("#z_ad")) return; d.ad = deger("z_ad"); d.soz = deger("z_soz"); if ($("#z_saat")) d.s = deger("z_saat") || d.s; };
/** Yazılan işi listeye alır; anlaşılmayanı almaz. */
function hazirEkle(m) {
  hazirOku(); m = String(m || "").trim().replace(/\s+/g, " "); if (!m) return true; const d = S.hd; if (d.l.length >= 12) { serit("En çok 12 iş olur"); return false; }
  if (!hazirBul(m) && !ogrenBul(m) && !/^\s*\S+(?:\s+\S+)?['’](?:da|de|ta|te)\s/iu.test(m)) { const is = komutCoz(m, Date.now()).is; if (["bilinmiyor", "bos", "evet", "hayir", "vazgec", "sus", "tekrar", "yinele", "hazirOner", "hazirListe"].includes(is)) { const o = oneriBul(m, oneriAday(), 1)[0]; serit("Bunu anlamıyorum: " + m + (o ? ". Şunu dene: " + o : "")); return false; } }
  d.l.push(ilkB(m)); return true;
}
const hazirDuzP = { ciz: () => {
  const d = S.hd; if (!d) return ust("Hazır iş"); const T = d.l.map(hazirTur), acar = T.findIndex((t, i) => t.acar && i < d.l.length - 1), alt = t => [t.is === "ozel" ? "Hazır iş" : "", t.sorar ? "Önce sorar" : "", t.acar ? "Başka ekran açar" : ""].filter(Boolean).join(" · ");
  return `${ust(d.i == null ? "Yeni hazır iş" : "Hazır iş", d.i == null ? "" : yuv("ozelsil", "cop", "Hazır işi sil"))}${alan("z_ad", "Ne deyince", d.ad, 'placeholder="Dükkânı açıyorum" maxlength="60" autocomplete="off"')}${alan("z_soz", "Başka nasıl dersin? (isteğe bağlı, virgülle ayır)", d.soz, 'placeholder="Dükkânı açtım" maxlength="160" autocomplete="off"')}
  <h2 class="bs">Sırayla yapılacaklar</h2>${d.l.length ? `<ol class="grp hzd">${d.l.map((x, i) => `<li class="sat"><i>${i + 1}</i><span><b>${kac(x)}</b>${alt(T[i]) ? `<small>${alt(T[i])}</small>` : ""}</span>${i ? yuv("haziryuk", "ok", x + " yukarı al", `data-v="${i}"`) : '<i class="yu"></i>'}${yuv("hazircik", "kapat", x + " çıkar", `data-v="${i}"`)}</li>`).join("")}</ol>` : ""}
  <form data-g="hazirek"><label class="ara">${ik("arti")}<input id="z_yeni" enterkeyhint="done" autocomplete="off" maxlength="120" placeholder="İş ekle: Kral FM aç"><button aria-label="Ekle">${ik("arti")}</button></label></form>${cipler("hazirek", HZ_ONER.filter(x => !d.l.some(y => hzSade(y) === hzSade(x))).map(x => [x, x]), "", true)}
  ${acar >= 0 ? `<p class="not">“${kac(d.l[acar])}” başka ekran açar. En sona alırsan ötekiler yarım kalmaz.</p>` : ""}
  <h2 class="bs">Saate kur</h2><div class="grp">${hazirSaatli() ? anahtar("z_kur", "Saati gelince hatırlat", "Bildirim çıkar; sen başlatmadan hiçbir iş yapılmaz", d.a) + (d.a ? `<div class="hzg" role="group" aria-label="Günler">${[1, 2, 3, 4, 5, 6, 0].map(g => `<button data-a="hazirgun" data-v="${g}" class="${d.g.includes(g) ? "sec" : ""}" aria-pressed="${d.g.includes(g)}" aria-label="${HZG[g]}">${HZK[g]}</button>`).join("")}</div><label class="sat"><span><b>Saat</b></span><input type="time" id="z_saat" value="${kac(d.s)}"></label>` : "") : `<p class="not">Saate kurmak için uygulamanın yeni sürümü gerekir.</p>`}</div>
  <div class="cift hzk"><button class="iki" data-a="hazirdene">Kaydet ve dene</button><button class="ana" data-a="ozelkay">Kaydet</button></div>`; } };
/** Denetler ve kaydeder; olduysa sonra(o). */
function hazirKaydet(sonra) {
  const son = $("#z_yeni") ? deger("z_yeni") : ""; if (son.trim() && !hazirEkle(son)) return; hazirOku(); const d = S.hd, ad = d.ad.trim(), soz = d.soz.split(/[,;\n]/).map(x => x.trim()).filter(Boolean).slice(0, 5), dk = d.s.split(":").map(Number);
  if (!ad || !d.l.length) { serit("Bir söz ve en az bir iş yaz"); ciz(); return; } const hepsi = [ad].concat(soz), ay = hepsi.find(x => ROZEL.includes(komutCoz(x, Date.now()).is) || !hzSade(x)); if (ay) { serit("Bu söz yanıt için ayrılmış, başka bir ad yaz"); return; }
  const eski = d.i == null ? null : K.ozel[d.i], bk = K.ozel.find(o => o !== eski && hazirAdlar(o).some(x => hepsi.some(y => hzSade(y) === hzSade(x)))); if (bk) { serit(`Bu söz “${bk.ad}” işinde var`); return; } if (d.a && !d.g.length) { serit("En az bir gün seç"); return; }
  const y = { ad, l: d.l.slice() }; if (soz.length) y.soz = soz; if (eski && eski.id) y.id = eski.id; const kur = d.a && hazirSaatli(), ez = eski && eski.z; if (kur) { hazirKimlik(y); y.z = { a: true, g: d.g.slice(), s: dk[0] * 60 + dk[1], k: ez && ez.k || hazirRast(12) }; }
  const yaz = () => { if (eski) K.ozel[d.i] = y; else K.ozel.push(y); kaydet(); const ok = kur ? hazirEsitle(y) : hazirEsitle(y, true); S.hd = null; sayfaGeri(); if (kur) serit(!ok ? "Saat kaydedilemedi" : yerel("bildirimVar") === false ? "Kaydedildi, ama bildirimler kapalı" : hazirZYaz(y.z) + " bildirim çıkar"); if (sonra) sonra(y); }; if (kur) izin("bildirim", yaz); else yaz();
}
const HAZIR_TIK = {
  ozeller: () => sayfaAc("ozel"), ozelek: () => hazirDuzAc(null, { ad: "", l: [] }), ozelduz: d => hazirDuzAc(Number(d.v), K.ozel[d.v]), ozelornek: () => hazirDuzAc(null, hazirSablon(HAZIR[0])), hazirsab: d => { const h = HAZIR.find(x => x[0] === d.v); if (h) hazirDuzAc(null, hazirSablon(h)); }, hazirac: d => { const o = hazirBul(d.v); if (o) hazirDuzAc(K.ozel.indexOf(o), o); else sayfaAc("ozel"); },
  hazirek: d => { if (hazirEkle(d.v)) ciz(); }, haziryuk: d => { hazirOku(); const i = Number(d.v), l = S.hd.l; l.splice(i - 1, 0, l.splice(i, 1)[0]); ciz(); }, hazircik: d => { hazirOku(); S.hd.l.splice(Number(d.v), 1); ciz(); }, hazirgun: d => { hazirOku(); const g = Number(d.v), l = S.hd.g; if (l.includes(g)) l.splice(l.indexOf(g), 1); else l.push(g); ciz(); },
  ozelsil: () => { const i = S.hd.i, o = K.ozel[i]; if (!o) return; K.ozel.splice(i, 1); hazirEsitle(o, true); kaydet(); S.hd = null; sayfaGeri(); serit("Silindi", "Geri al", () => { K.ozel.splice(i, 0, o); if (o.z) hazirEsitle(o); kaydet(); ciz(); }); }, ozelkay: () => hazirKaydet(), hazirdene: () => hazirKaydet(o => calistir(o.ad, false))
};
const HAZIR_DEGIS = { z_kur: x => { hazirOku(); S.hd.a = x.checked; ciz(); } }, HAZIR_GONDER = { hazirek: () => { if (hazirEkle(deger("z_yeni"))) { $("#z_yeni").value = ""; ciz(); const e = $("#z_yeni"); if (e) e.focus(); } } };
