"use strict";
// Şarkı nöbeti, çalma günlüğü, Şarkı Karnem, radyolara gönder, hoparlörler. uyg.js'den önce yüklenir; oradaki K, S, D, TR, Y ancak çağrı anında kullanılır.
const NOBET_VAR = { acik: false, liste: [], kapsam: "fav", wifi: true, sarj: false, ara: 15, surekli: false, ssarj: true, sara: 5, sessiz: true, bas: 23, bit: 8, tekrar: 60, hafta: true };
const IZLE_KAC = 60, OLAY_KAC = 200, YAYIN_KB = 20, IS_KAC = 150, GONDER_ARA = 30 * 864e5;
const APPLE_LISTE = "https://rss.marketingtools.apple.com/api/v2/tr/music/most-played/100/songs.json", DEEZER_LISTE = "https://api.deezer.com/playlist/";
const KONU = "Şarkı tanıtımı: {sanatci} - {sarki}", METIN = "Merhaba {radyo},\n\n{sanatci} adlı sanatçının “{sarki}” şarkısını dinlemenizi ve uygun bulursanız yayın akışınıza almanızı rica ediyorum.\n\nDinlemek için: {link}\n\nYayına uygun ses dosyasını isterseniz hemen gönderebilirim.\n\nTeşekkürler,\n{ad}";
const kis = (x, n) => typeof x === "string" ? x.trim().slice(0, n) : "", say2 = (x, a, b, v) => { const n = Math.floor(+x); return n >= a && n <= b ? n : v; }, bagMi = u => typeof u === "string" && /^https?:\/\/[^\s"'<>]+$/i.test(u) ? u.slice(0, 600) : "";
/** Yabancı ya da bozuk kayıt ekranı bozmasın. */
function sarkiTemizle(v) {
  const n = v.nobet && typeof v.nobet === "object" ? v.nobet : {}, o = { ...NOBET_VAR };
  for (const a of ["acik", "wifi", "sarj", "surekli", "ssarj", "sessiz", "hafta"]) if (typeof n[a] === "boolean") o[a] = n[a];
  o.kapsam = n.kapsam === "tr" ? "tr" : "fav"; o.ara = [15, 30, 60, 120].includes(+n.ara) ? +n.ara : 15; o.sara = [3, 5, 10, 15].includes(+n.sara) ? +n.sara : 5; o.bas = say2(n.bas, 0, 23, 23); o.bit = say2(n.bit, 0, 23, 8); o.tekrar = [0, 60, 360, 1440].includes(+n.tekrar) ? +n.tekrar : 60;
  o.liste = (Array.isArray(n.liste) ? n.liste : []).filter(x => x && typeof x.i === "string" && /^[\w-]{1,40}$/.test(x.i) && (kis(x.s, 120) || kis(x.k, 120))).slice(0, IZLE_KAC).map(x => ({ i: x.i, s: kis(x.s, 120), k: kis(x.k, 120), n: x.n !== false, b: x.b === true }));
  v.nobet = o; const kim = new Set(o.liste.map(x => x.i));
  const r = v.karne && typeof v.karne === "object" ? v.karne : {}, l = {}, yer = {};
  for (const i of Object.keys(r.sarki && typeof r.sarki === "object" ? r.sarki : {})) if (kim.has(i)) { const x = r.sarki[i] || {}; l[i] = {}; for (const p of ["d", "a"]) { const y = x[p]; if (y && typeof y === "object") l[i][p] = y.v === true ? { v: true, ad: kis(y.ad, 160), u: bagMi(y.u), z: +y.z || 0 } : { v: false, z: +y.z || 0 }; } }
  const listeler = (Array.isArray(r.listeler) ? r.listeler : []).filter(x => x && /^\d{1,20}$/.test(x.id) && kis(x.ad, 80)).slice(0, 10).map(x => ({ id: x.id, ad: kis(x.ad, 80) }));
  for (const k of Object.keys(r.yer && typeof r.yer === "object" ? r.yer : {})) if (k === "apple" || listeler.some(x => x.id === k)) { const y = r.yer[k] || {}, m = {}; for (const i of Object.keys(y.m || {})) if (kim.has(i) && +y.m[i] > 0) m[i] = Math.floor(+y.m[i]); yer[k] = { z: +y.z || 0, m }; }
  v.karne = { z: +r.z || 0, sarki: l, listeler, yer, olay: (Array.isArray(r.olay) ? r.olay : []).filter(x => x && +x.z > 0 && typeof x.m === "string").slice(0, OLAY_KAC).map(x => ({ z: +x.z, m: x.m.slice(0, 240) })) };
  const g = v.gonder && typeof v.gonder === "object" ? v.gonder : {}, kisi = {};
  for (const i of Object.keys(g.kisi && typeof g.kisi === "object" ? g.kisi : {}).slice(0, 700)) { const x = g.kisi[i]; if (x && kis(x.ad, 120)) kisi[i] = { ad: kis(x.ad, 120), e: kis(x.e, 200), z: (Array.isArray(x.z) ? x.z : []).filter(t => +t > 0).slice(-20).map(Number) }; }
  v.gonder = { ad: kis(g.ad, 80), sarki: kis(g.sarki, 120), sanatci: kis(g.sanatci, 120), link: kis(g.link, 400), konu: kis(g.konu, 200) || KONU, metin: typeof g.metin === "string" && g.metin.trim() ? g.metin.slice(0, 4000) : METIN, kisi };
}
const nobetVar = () => typeof Y.nobetAyar === "function", hoparlorVar = () => typeof Y.hoparlorVar === "function" && yerel("hoparlorVar") === true;
const izleAd = x => x.s ? x.s + (x.k ? " · " + x.k : "") : x.k, yeniKimlik = () => "w" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
const nobetDurum = () => cozJ(yerel("nobetDurum"), {}) || {}, sayi = n => Math.round(n).toLocaleString("tr-TR");

// ---- izlenecek yayınlar ---------------------------------------------------------------------------------------------
const hlsMi = s => s.url.every(u => /\.m3u8(\?|$)/i.test(u));
/** Kapsamdaki radyolar: sevilenler ve istenirse bütün Türkiye listesi. */
const kapsamda = () => { const v = new Set(), l = []; for (const s of [...K.fav, ...(K.nobet.kapsam === "tr" ? gorunen(TR) : [])]) if (!v.has(s.id)) { v.add(s.id); l.push(s); } return l; };
let nobetSon = "", nobetZ = 0, nobetEslendi = false;
/** Sayfa açılınca bir kez: sürekli nöbet bildirimden bitirildiyse ya da kayıt başka telefondan geldiyse kendiliğinden yeniden başlamaz. */
function nobetEs() { if (nobetEslendi || !nobetVar()) return; nobetEslendi = true; if (K.nobet.surekli && nobetDurum().surekli !== true) { K.nobet.surekli = false; kaydet(); } }
/** Ayarı ve yayınları Android'e yollar; değişmediyse hiçbir şey yapmaz. */
function nobetYolla() {
  clearTimeout(nobetZ); if (!nobetVar()) return; nobetEs(); const n = K.nobet; if (!n.acik && !nobetSon && !nobetDurum().z) return;
  if (n.kapsam === "tr" && !TR.length) return; const sev = new Set(K.fav.map(s => s.id));
  const ist = n.acik ? kapsamda().filter(s => !hlsMi(s)).map(s => ({ id: s.id, ad: s.ad, logo: s.logo || "", f: sev.has(s.id) ? 1 : 0, url: urlSirala(s, true).map(x => x.u).filter(u => !/\.m3u8(\?|$)/i.test(u)).slice(0, 3) })) : [];
  const j = JSON.stringify({ ...n, liste: n.liste, ist }); if (j === nobetSon) return; if (yerel("nobetAyar", j) === true) nobetSon = j;
}
const nobetErtele = () => { clearTimeout(nobetZ); nobetZ = setTimeout(nobetYolla, 1500); };
function kapsamSay(d) {
  const l = kapsamda(), t = d.tur || {}, r = { hepsi: l.length, adli: 0, bos: 0, adsiz: 0, hls: 0, hata: 0, yok: 0 };
  for (const s of l) { const x = hlsMi(s) ? 3 : +t[s.id] || 0; r[["yok", "adli", "adsiz", "hls", "hata", "bos"][x] || "yok"]++; } return r;
}
/** Günlük internet tahmini, MB: ad okunan yayın başına yaklaşık 20 KB. */
function nobetMB(r) { const n = K.nobet, l = r.adli + r.yok; return n.surekli ? l * YAYIN_KB * 1440 / n.sara / 1024 : Math.min(IS_KAC, l) * YAYIN_KB * 1440 / n.ara / 1024; }

// ---- günlük ---------------------------------------------------------------------------------------------------------
const calinmalar = () => { const l = cozJ(yerel("calinmalar"), []); return (Array.isArray(l) ? l : []).filter(x => x && +x.z > 0 && typeof x.r === "string"); };
const gunBasi = n => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - n).getTime(); };
const topla = (l, f) => { const m = new Map(); for (const x of l) { const k = f(x), o = m.get(k) || { x, n: 0 }; o.n++; m.set(k, o); } return [...m.values()].sort((a, b) => b.n - a.n || b.x.z - a.x.z); };
/** Excel'in Türkçe ayarı noktalı virgül bekler; yayından gelen yazı formül olarak çalışmasın diye başına kesme konur. */
const csvHucre = x => { let s = String(x == null ? "" : x).replace(/[\r\n]+/g, " "); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
const tarihYaz = z => { const d = new Date(z); return d.getFullYear() + "-" + iki(d.getMonth() + 1) + "-" + iki(d.getDate()); };
const csvYap = l => [["Tarih", "Saat", "Şarkı", "Sanatçı", "Radyo", "Yayındaki yazı", "Eşleşme"], ...l.map(x => [tarihYaz(x.z), saatYaz(x.z), x.s, x.k, x.r, x.b, x.e === 1 ? "yalnız adı aynı" : "kesin"])].map(a => a.map(csvHucre).join(";")).join("\r\n") + "\r\n";
const GUNLUK_SEK = [["gun", "Bugün"], ["hafta", "7 gün"], ["hepsi", "Hepsi"]];
const gunlukSec = l => { const s = S.gunSek || "hafta", b = s === "gun" ? gunBasi(0) : s === "hafta" ? gunBasi(6) : 0; return l.filter(x => x.z >= b); };
const siraSatir = (l, ad) => l.slice(0, 8).map((o, i) => `<div class="satir"><i class="sira">${i + 1}</i><span class="ad"><b>${e(ad(o.x))}</b></span><span class="sagda">${o.n} kez</span></div>`).join("");
function gunlukAc() {
  const kay = S.pencere === "gunluk" && $(".pencere") ? $(".pencere").scrollTop : 0, hep = calinmalar(), l = gunlukSec(hep), radyo = topla(l, x => x.i), sarki = topla(l, x => x.w); S.gunL = l;
  pencere("gunluk", `<h2>Çalma günlüğü</h2><div class="sekmeler">${GUNLUK_SEK.map(x => `<button data-a="gunluksek" data-s="${x[0]}" aria-pressed="${(S.gunSek || "hafta") === x[0]}">${x[1]}</button>`).join("")}</div>
    ${l.length ? `<div class="kutular">${[["Kez", l.length], ["Radyo", radyo.length], ["Şarkı", topla(l, x => x.s || x.b).length]].map(x => `<div><span>${x[0]}</span><b>${x[1]}</b></div>`).join("")}</div>
    <div class="baslik"><h2>En çok çalan radyolar</h2></div>${siraSatir(radyo, x => x.r)}
    ${sarki.length > 1 ? `<div class="baslik"><h2>İzlediklerin</h2></div>${siraSatir(sarki, x => izleAd(x))}` : ""}
    <div class="baslik"><h2>Ne zaman, nerede</h2></div>${l.slice(0, 150).map((x, i) => `<button class="satir" data-a="gunkayit" data-n="${i}">${ik("nota")}<span class="ad"><b>${e(x.s || x.b)}</b><span>${e(x.r)} · ${zamanYaz(x.z)}${x.e === 1 ? " · yalnız adı aynı" : ""}${x.d ? " · dinlerken" : ""}</span></span></button>`).join("")}
    ${l.length > 150 ? `<p class="kucuk">İlk 150 kayıt gösteriliyor; tabloda ${l.length} kaydın hepsi var.</p>` : ""}
    <div class="ikili" style="margin-top:14px"><button class="dugme" data-a="guncsv">${ik("paylas")}Tablo olarak paylaş</button></div>`
    : `<p>${hep.length ? "Bu aralıkta yakalanan şarkı yok." : K.nobet.acik ? "Henüz yakalanan şarkı yok." : "Şarkı nöbeti kapalı. Açınca izlediğin şarkıların hangi radyoda, ne zaman çaldığı buraya yazılır."}</p>`}
    <p class="kucuk">Bu, yakalananların sayısıdır; gerçek çalma sayısı daha fazla olabilir. Şarkı adı yazmayan radyolar ve iki bakış arasında çalıp bitenler görünmez.</p>
    ${hep.length ? `<div class="ikili" style="margin-top:12px"><button class="dugme hafif" data-a="gunsil">Günlüğü sil</button></div>` : ""}`);
  $(".pencere").scrollTop = kay;
}

// ---- nöbet ekranı ---------------------------------------------------------------------------------------------------
const nOzet = () => { const n = K.nobet; return !n.liste.length ? "Şarkını yaz, hangi radyoda çaldığını haber vereyim" : n.acik ? `Açık · ${n.liste.length} izlenen · ${n.surekli ? "sürekli, " + n.sara : n.ara} dakikada bir` : `Kapalı · ${n.liste.length} izlenen`; };
const nAnahtar = (a, ad, alt) => `<button class="satir" role="switch" aria-checked="${!!K.nobet[a]}" data-a="nobetac" data-k="${a}"><span class="ad"><b>${ad}</b><span>${alt}</span></span><span class="anahtar"></span></button>`;
const nSecim = (a, ad, alt, l) => `<label class="satir"><span class="ad"><b>${ad}</b>${alt ? `<span>${alt}</span>` : ""}</span><select data-nobet="${a}">${l.map(x => `<option value="${x[0]}"${String(K.nobet[a]) === String(x[0]) ? " selected" : ""}>${x[1]}</option>`).join("")}</select></label>`;
const saatler = () => Array.from({ length: 24 }, (x, i) => [i, iki(i) + ".00"]);
function nobetAc() {
  const kay = S.pencere === "nobet" && $(".pencere") ? $(".pencere").scrollTop : 0, n = K.nobet, d = nobetDurum(), r = kapsamSay(d), izlenir = r.adli + r.yok, mb = nobetMB(r), hep = calinmalar(), hafta = hep.filter(x => x.z >= gunBasi(6)).length;
  pencere("nobet", `<h2>Şarkı nöbeti</h2><p>Radyoların yayında yazdığı şarkı adına bakar. İzlediğin şarkı çalınca haber verir ve günlüğe yazar; ses kaydetmez, dinlemez.</p>
    <button class="satir" data-a="izleyeni">${ik("arti")}<span class="ad"><b>Şarkı ya da sanatçı ekle</b><span>Kendi şarkıların ve sevdiklerin</span></span></button>
    ${n.liste.map(x => `<button class="satir" data-a="izleduz" data-i="${e(x.i)}">${ik(x.b ? "mikrofon" : "nota")}<span class="ad"><b>${e(x.s || x.k)}</b><span>${e([x.s ? x.k || "Sanatçı yazılmadı: yalnız adı aynı başka şarkı da çıkabilir" : "Sanatçının bütün şarkıları", x.b ? "Benim" : "", x.n ? "" : "haber verme"].filter(Boolean).join(" · "))}</span></span></button>`).join("")}
    ${n.liste.length ? nAnahtar("acik", "Nöbet", n.acik ? (d.z ? "Son bakış " + zamanYaz(d.z) + ", " + (d.adli || 0) + " yayının adı okundu" : "İlk bakış birazdan") : "Kapalı") : ""}
    ${n.acik && d.bildirim === false ? `<button class="satir dikkat" data-a="bildirimac">${ik("uyari")}<span class="ad"><b>Bildirimler kapalı</b><span>Haber gelsin diye izin ver</span></span></button>` : ""}
    <button class="satir" data-a="gunluk">${ik("saat")}<span class="ad"><b>Çalma günlüğü</b><span>${hep.length ? `Son 7 günde ${hafta} kez` : "Hangi radyoda, ne zaman çaldı"}</span></span></button>
    ${n.liste.length ? `<div class="baslik"><h2>Nereye bakılsın</h2></div>${nSecim("kapsam", "Radyolar", "Önce sevdiklerin", [["fav", "Sevdiklerim"], ["tr", "Bütün Türkiye"]])}
    <p class="kucuk" id="kapsam">${kapsamYazi(r, d)}</p>
    ${n.acik ? `<div class="ikili" style="margin-top:12px"><button class="dugme hafif" data-a="nobetsimdi"${d.suruyor ? " disabled" : ""}>${d.suruyor ? "Bakılıyor…" : "Şimdi bak"}</button></div>` : ""}
    <div class="baslik"><h2>Ne sıklıkta</h2></div>
    ${nSecim("ara", "Arka planda", "Telefon uyurken Android geciktirebilir", [[15, "15 dk"], [30, "30 dk"], [60, "1 saat"], [120, "2 saat"]])}
    ${nAnahtar("surekli", "Sürekli nöbet", "Şarjda duran eski telefon için. Bildirimi hep görünür, telefon uyumaz")}
    ${n.surekli ? nSecim("sara", "Sürekli nöbette", "", [[3, "3 dk"], [5, "5 dk"], [10, "10 dk"], [15, "15 dk"]]) + nAnahtar("ssarj", "Yalnız şarjdayken", "Fişten çekince bekler") + (n.acik ? `<div class="satir">${ik(d.servis && !d.bekle ? "radyo" : "uyari")}<span class="ad"><b>${d.servis ? d.bekle ? e(d.bekle) : "Nöbette" : "Başlamadı"}</b><span>${d.servis ? "Bildirimden bitirebilirsin" : "Uygulama açıkken birazdan başlar"}</span></span></div>` : "") : nAnahtar("sarj", "Yalnız şarjdayken bak", "Pil hiç harcanmasın")}
    ${nAnahtar("wifi", "Yalnız Wi-Fi'de", "Mobil internet harcanmaz")}
    <p class="kucuk">Günde en çok yaklaşık ${mb >= 1024 ? (mb / 1024).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + " GB" : sayi(mb) + " MB"} internet (tahmin)${d.gunBayt ? "; bugün " + boyYaz(d.gunBayt) : ""}. ${n.surekli ? `${n.sara} dakikada bir bakış, 4 dakikalık şarkıların ${n.sara <= 4 ? "hemen hepsini" : "yaklaşık yüzde " + Math.round(400 / n.sara) + "'ini"} yakalar.` : `${n.ara} dakikada bir bakış, 4 dakikalık bir şarkıyı kabaca ${Math.max(2, Math.round(n.ara / 4))} çalmada bir yakalar. Hepsini istersen sürekli nöbeti aç.`}${!n.surekli && izlenir > IS_KAC ? ` Her seferinde en çok ${IS_KAC} yayına bakılır, sıra dolaşır.` : ""} Pil azken bakılmaz.</p>
    <div class="baslik"><h2>Haber</h2></div>
    ${nSecim("tekrar", "Aynı şarkı için", "", [[0, "Her çalışta"], [60, "Saatte bir"], [360, "6 saatte bir"], [1440, "Günde bir"]])}
    ${nAnahtar("sessiz", "Gece haber verme", "Günlüğe yine yazılır")}${n.sessiz ? `<div class="ikili alanlar" style="margin-top:12px"><label class="alan">Başlangıç<select data-nobet="bas">${saatler().map(x => `<option value="${x[0]}"${n.bas === x[0] ? " selected" : ""}>${x[1]}</option>`).join("")}</select></label><label class="alan">Bitiş<select data-nobet="bit">${saatler().map(x => `<option value="${x[0]}"${n.bit === x[0] ? " selected" : ""}>${x[1]}</option>`).join("")}</select></label></div>` : ""}
    ${nAnahtar("hafta", "Haftalık özet", "Her hafta başı, kaç radyoda kaç kez")}` : ""}`);
  $(".pencere").scrollTop = kay;
}
function kapsamYazi(r, d) {
  if (!r.hepsi) return "Sevdiğin radyo yok. Radyolara kalp koy ya da bütün Türkiye'yi seç.";
  const p = [`${r.hepsi} radyo.`]; if (d.z) p.push(`Şarkı adı yazan: ${r.adli}.`);
  const iz = []; if (r.adsiz) iz.push(`${r.adsiz} radyo şarkı adı yayınlamıyor`); if (r.bos) iz.push(`${r.bos} radyo adı hep boş yolluyor`); if (r.hls) iz.push(`${r.hls} radyo parçalı yayın (HLS)`); if (iz.length) p.push("İzlenemez: " + iz.join(", ") + ".");
  if (r.hata) p.push(`${r.hata} radyoya şu an ulaşılamıyor, sonra yeniden denenir.`); if (r.yok) p.push(`${r.yok} radyoya henüz bakılmadı.`); return e(p.join(" "));
}
function izleAc(i, on) {
  const x = K.nobet.liste.find(y => y.i === i) || { s: "", k: "", n: true, b: false, ...(on || {}) }; S.izleI = i || "";
  pencere("izle", `<h2>${i ? "İzleneni değiştir" : "Şarkı ya da sanatçı ekle"}</h2><p>İkisini de yazarsan yanlış eşleşme azalır. Büyük-küçük harf, Türkçe harf ve “feat” farkı sorun olmaz. Yalnız sanatçı yazarsan bütün şarkıları izlenir.</p>
    <label class="alan">Şarkının adı<input id="i_s" maxlength="120" autocomplete="off" value="${e(x.s)}"></label><label class="alan">Sanatçı<input id="i_k" maxlength="120" autocomplete="off" value="${e(x.k)}"></label>
    <button class="satir tik" data-a="izletik" id="i_b" aria-pressed="${!!x.b}"><i></i><span class="ad"><b>Bu benim şarkım</b></span></button><button class="satir tik" data-a="izletik" id="i_n" aria-pressed="${x.n !== false}"><i></i><span class="ad"><b>Çalınca haber ver</b><span>Kapalıysa yalnız günlüğe yazılır</span></span></button>
    <div class="ikili" style="margin-top:14px">${i ? `<button class="dugme hafif" data-a="izlesil">Sil</button>` : `<button class="dugme hafif" data-a="nobet">Vazgeç</button>`}<button class="dugme" data-a="izlekaydet">Kaydet</button></div>`);
}
/** Elle açılınca izin istenir ve hemen yollanır. */
function nobetDegis() { kaydet(); nobetYolla(); if (S.sekme === "daha") { const t = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = t; } nobetAc(); }
window.nobetHaber = () => { const d = nobetDurum(); if (K.nobet.surekli && nobetSon && d.surekli === false) { K.nobet.surekli = false; nobetSon = ""; kaydet(); } if (S.pencere === "nobet") nobetAc(); else if (S.pencere === "gunluk") gunlukAc(); };

// ---- Şarkı Karnem ---------------------------------------------------------------------------------------------------
let webNo = 0; const webBek = {};
window.webGeldi = (no, m) => { const f = webBek[no]; delete webBek[no]; if (f) f(typeof m === "string" ? cozJ(m, null) : null); };
/** Açık uçtan JSON; ulaşılamazsa null. */
const webAl = a => new Promise(r => { const no = ++webNo; webBek[no] = r; setTimeout(() => { if (webBek[no]) window.webGeldi(no, null); }, 90000); yerel("web", no, a); });
const esSade = s => duz(String(s || "").replace(/[([{][^)\]}]*[)\]}]?/g, " ").replace(/\s(feat|ft|featuring)\b.*$/i, " ")).replace(/['’`]/g, "").replace(/[^a-z0-9а-я]+/g, " ").trim();
const esKisi = s => String(s || "").split(/\s*[,;&+/]\s*|\s+(?:feat|ft|featuring|x|ve|and)\.?\s+/i).map(esSade).filter(Boolean);
/** Listedeki parça izlenen mi: şarkı adı tıpatıp (parantez ve feat dışında), sanatçılardan biri ortak. */
const parcaMi = (w, ad, kim) => { const k = esKisi(w.k), l = [esSade(kim), ...esKisi(kim)], kisi = !k.length || k.some(x => l.includes(x)) || l.includes(esSade(w.k)); return w.s ? kisi && k.length > 0 && esSade(ad) === esSade(w.s) : k.length > 0 && kisi; };
const olayYaz = m => { K.karne.olay.unshift({ z: Date.now(), m }); K.karne.olay = K.karne.olay.slice(0, OLAY_KAC); };
const dzParca = x => ({ ad: x.title || "", kim: x.artist && x.artist.name || "", u: x.link || "" }), apParca = x => ({ ad: x.trackName || x.name || "", kim: x.artistName || "", u: x.trackViewUrl || x.url || "" });
/** Parçaları {ad, kim, u} olarak verir; ulaşılamadıysa null (yok demek değildir). */
async function listeAl(id) {
  if (id === "apple") { const j = await webAl(APPLE_LISTE), l = j && j.feed && j.feed.results; return Array.isArray(l) && l.length ? l.map(apParca) : null; }
  const j = await webAl(DEEZER_LISTE + id + "/tracks?limit=300"); return j && Array.isArray(j.data) && j.data.length ? j.data.map(dzParca) : null;
}
const listeAd = id => id === "apple" ? "Apple Müzik Türkiye ilk 100" : (K.karne.listeler.find(x => x.id === id) || { ad: "Liste" }).ad;
async function karneBak() {
  if (S.karneSur || !nobetVar() || typeof Y.web !== "function") return; S.karneSur = true; let hata = 0; const r = K.karne, l = K.nobet.liste.slice(); if (S.pencere === "karne") karneAc();
  try {
    for (const w of l) {
      if (!w.s || !w.k) continue; const q = encodeURIComponent(w.k + " " + w.s);
      for (const [p, ad, adres, sec] of [["d", "Deezer", "https://api.deezer.com/search?limit=25&q=" + q, j => Array.isArray(j.data) ? j.data.map(dzParca) : null], ["a", "Apple Müzik", "https://itunes.apple.com/search?country=TR&media=music&entity=song&limit=25&term=" + q, j => Array.isArray(j.results) ? j.results.map(apParca) : null]]) {
        const j = await webAl(adres), t = j && sec(j); if (!K.nobet.liste.some(x => x.i === w.i)) break; if (!t) { hata++; continue; }
        const b = t.find(x => parcaMi(w, x.ad, x.kim)), k = r.sarki[w.i] || (r.sarki[w.i] = {}), eski = k[p]; k[p] = b ? { v: true, ad: (b.kim + " - " + b.ad).slice(0, 160), u: bagMi(b.u), z: Date.now() } : { v: false, z: Date.now() };
        if (eski && !eski.v && b) olayYaz(`“${w.s}” artık ${ad}'te var`);      // bir kez bulunamaması kaldırıldığı anlamına gelmez, olay yazılmaz
      }
      if (S.pencere === "karne") karneAc();
    }
    for (const id of ["apple", ...r.listeler.map(x => x.id)]) {
      const t = await listeAl(id); if (!t) { hata++; continue; } if (id !== "apple" && !r.listeler.some(x => x.id === id)) continue;
      const m = {}, eski = r.yer[id]; for (const w of K.nobet.liste) { const n = t.findIndex(x => parcaMi(w, x.ad, x.kim)); if (n >= 0) m[w.i] = n + 1; }
      for (const w of K.nobet.liste) { const o = eski && eski.m[w.i]; if (m[w.i] && !o) olayYaz(`“${w.s || w.k}” listede: ${listeAd(id)}, ${m[w.i]}. sıra`); else if (o && !m[w.i]) olayYaz(`“${w.s || w.k}” listeden çıktı: ${listeAd(id)}`); }
      r.yer[id] = { z: Date.now(), m };
    }
    if (!l.length || hata < l.length * 2 + 1 + r.listeler.length) r.z = Date.now(); S.karneHata = hata;
  } finally { S.karneSur = false; kaydet(); if (S.pencere === "karne") karneAc(); }
}
/** Haftanın özeti: yakalananlar (önceki haftayla) ve karnedeki değişiklikler. */
function haftaOzet() { const l = calinmalar(), b = gunBasi(6), o = gunBasi(13), n = l.filter(x => x.z >= b), k = l.filter(x => x.z >= o && x.z < b).length; return { n: n.length, k, r: topla(n, x => x.i).length, olay: K.karne.olay.filter(x => x.z >= b) }; }
const karneYer = (w, p, ad) => { const x = (K.karne.sarki[w.i] || {})[p]; return !x ? `<span>${ad}: bakılmadı</span>` : x.v ? `<span>${ad}: var</span>` : `<span>${ad}: bulunamadı</span>`; };
function karneAc() {
  const kay = S.pencere === "karne" && $(".pencere") ? $(".pencere").scrollTop : 0, r = K.karne, h = haftaOzet(), l = K.nobet.liste;
  pencere("karne", `<h2>Şarkı Karnem</h2><p>İzlediğin şarkılar Deezer ve Apple Müzik'te var mı, seçtiğin listelere girdi mi. Dinlenme sayısını bu yerler vermiyor, o yüzden burada yok.</p>
    ${l.length ? `<div class="baslik"><h2>Son 7 gün</h2></div><div class="kutular"><div><span>Kez çaldı</span><b>${h.n}</b></div><div><span>Radyo</span><b>${h.r}</b></div><div><span>Önceki hafta</span><b>${h.k}</b></div></div>
    ${h.olay.map(x => `<div class="satir">${ik("yenile")}<span class="ad"><b>${e(x.m)}</b><span>${zamanYaz(x.z)}</span></span></div>`).join("") || `<p class="kucuk">Listelerde ve müzik uygulamalarında bu hafta değişiklik görülmedi.</p>`}
    <div class="ikili" style="margin:12px 0"><button class="dugme" data-a="karnebak"${S.karneSur ? " disabled" : ""}>${S.karneSur ? "Bakılıyor…" : "Şimdi bak"}</button><button class="dugme hafif" data-a="karnepaylas">Özeti paylaş</button></div>
    <p class="kucuk">${r.z ? "Son bakış " + zamanYaz(r.z) + ". " : ""}${S.karneHata ? S.karneHata + " yere ulaşılamadı. " : ""}Uygulamayı açtığında günde en çok bir kez yenilenir.</p>
    <div class="baslik"><h2>Şarkılar</h2></div>${l.map(w => { const x = K.karne.sarki[w.i] || {}, li = Object.keys(r.yer).filter(k => r.yer[k].m[w.i]); return `<div class="satir">${ik("nota")}<span class="ad"><b>${e(izleAd(w))}</b>${w.s && w.k ? karneYer(w, "d", "Deezer") + karneYer(w, "a", "Apple Müzik") : `<span>${w.s ? "Aramak için sanatçıyı da yaz" : "Sanatçı: yalnız listelere bakılır"}</span>`}${li.map(k => `<span>${e(listeAd(k))}: ${r.yer[k].m[w.i]}. sıra</span>`).join("")}</span></div>${x.d && x.d.u || x.a && x.a.u ? `<div class="ikili" style="margin:8px 0">${x.d && x.d.u ? `<button class="dugme hafif" data-a="webac" data-u="${e(x.d.u)}">Deezer</button>` : ""}${x.a && x.a.u ? `<button class="dugme hafif" data-a="webac" data-u="${e(x.a.u)}">Apple Müzik</button>` : ""}</div>` : ""}`; }).join("")}
    <div class="baslik"><h2>İzlenen listeler</h2></div><div class="satir">${ik("nota")}<span class="ad"><b>${listeAd("apple")}</b><span>${r.yer.apple ? zamanYaz(r.yer.apple.z) : "Henüz bakılmadı"}</span></span></div>
    ${r.listeler.map(x => `<div class="satir">${ik("nota")}<span class="ad"><b>${e(x.ad)}</b><span>Deezer · ${r.yer[x.id] ? zamanYaz(r.yer[x.id].z) : "henüz bakılmadı"}</span></span><button class="simge" data-a="listecik" data-i="${x.id}" aria-label="${e(x.ad)} listesini çıkar">${ik("kapat")}</button></div>`).join("")}
    ${r.listeler.length < 10 ? `<button class="satir" data-a="listeara">${ik("arti")}<span class="ad"><b>Deezer listesi ekle</b><span>Türkçe pop, yeni çıkanlar…</span></span></button>` : ""}`
    : `<div class="ikili"><button class="dugme" data-a="izleyeni">Şarkını ekle</button></div>`}`);
  $(".pencere").scrollTop = kay;
}
function listeAraAc() {
  const l = S.dzListe; pencere("listeara", `<h2>Deezer listesi ekle</h2><label class="alan">Listenin adı<input id="l_ad" enterkeyhint="search" autocomplete="off" placeholder="örn. türkçe pop" value="${e(S.dzAra || "")}"></label><div class="ikili"><button class="dugme hafif" data-a="karne">Geri</button><button class="dugme" data-a="listebul"${S.dzSur ? " disabled" : ""}>${S.dzSur ? "Aranıyor…" : "Ara"}</button></div>
    ${l === null ? `<p class="kucuk">Deezer'a ulaşılamadı.</p>` : l ? l.length ? l.map((x, n) => `<button class="satir" data-a="listeekle" data-n="${n}">${ik("arti")}<span class="ad"><b>${e(x.ad)}</b><span>${x.n} şarkı${x.kim ? " · " + e(x.kim) : ""}</span></span></button>`).join("") : `<p class="kucuk">Bu adla liste yok.</p>` : ""}`);
}
const karneMetni = () => { const h = haftaOzet(); return ["Şarkılarımın haftası", `Radyolarda ${h.n} kez yakalandı (${h.r} radyo), önceki hafta ${h.k}.`, ...topla(calinmalar().filter(x => x.z >= gunBasi(6)), x => x.i).slice(0, 5).map(o => `• ${o.x.r}: ${o.n} kez`), ...h.olay.map(x => "• " + x.m)].join("\n"); };

// ---- radyolara gönder -----------------------------------------------------------------------------------------------
const doldur = (m, r) => { const g = K.gonder, v = { radyo: r, sarki: g.sarki || "…", sanatci: g.sanatci || "…", link: g.link || "…", ad: g.ad || g.sanatci || "…" }; return m.replace(/\{(radyo|sarki|sanatci|link|ad)\}/g, (x, a) => v[a]); };
const gonderL = () => { const q = duz((S.gAra || "").trim()), il = S.gIl === undefined ? K.ayar.il : S.gIl; return gorunen(TR).filter(s => bagMi(s.ev) && (!il || s.il === il) && (!q || duz(s.ad).includes(q))); };
const gonderSatir = () => { const l = gonderL(); return (l.slice(0, 80).map(s => { const k = K.gonder.kisi[s.id], z = k && k.z[k.z.length - 1]; return `<button class="satir" data-a="gonderkime" data-i="${e(s.id)}">${ik(z ? "kalp" : "radyo", !!z)}<span class="ad"><b>${e(s.ad)}</b><span>${e([s.il, turAd(s), z ? "yazdın: " + zamanYaz(z) : ""].filter(Boolean).join(" · ") || s.ev.replace(/^https?:\/\/(www\.)?/i, "").split("/")[0])}</span></span></button>`; }).join("") || `<p>Sitesi bilinen radyo bulunamadı.</p>`) + (l.length > 80 ? `<p class="kucuk">${l.length} radyodan ilk 80'i. Şehir seç ya da adını yaz.</p>` : ""); };
function gonderAc() {
  const kay = S.pencere === "gonder" && $(".pencere") ? $(".pencere").scrollTop : 0, il = S.gIl === undefined ? K.ayar.il : S.gIl, iller = [...new Set(gorunen(TR).filter(s => s.il && bagMi(s.ev)).map(s => s.il))].sort((a, b) => a.localeCompare(b, "tr")), y = Object.values(K.gonder.kisi).filter(x => x.z.length);
  pencere("gonder", `<h2>Radyolara gönder</h2><p>Şarkını radyolara tek tek tanıt. Radyonun sitesinden iletişim adresini bul, taslağı ben hazırlayayım; e-postayı sen gönderirsin. Toplu gönderim yok: istenmeyen posta sayılır ve şarkına zarar verir.</p>
    <button class="satir" data-a="gonderayar">${ik("nota")}<span class="ad"><b>${K.gonder.sarki ? e(K.gonder.sarki + (K.gonder.sanatci ? " · " + K.gonder.sanatci : "")) : "Önce şarkını ve taslağı yaz"}</b><span>Şarkı, bağlantı ve e-posta metni</span></span></button>
    ${y.length ? `<button class="satir" data-a="gonderyazilan">${ik("saat")}<span class="ad"><b>Yazdıkların</b><span>${y.length} radyo</span></span></button>` : ""}
    <label class="kutu sarkiara" style="margin-top:12px">${ik("ara")}<input id="g_ara" type="search" enterkeyhint="search" placeholder="Radyo ara" value="${e(S.gAra || "")}" autocomplete="off"></label>
    <label class="satir"><span class="ad"><b>Şehir</b></span><select id="g_il"><option value="">Hepsi</option>${iller.map(x => `<option value="${e(x)}"${x === il ? " selected" : ""}>${e(x)}</option>`).join("")}</select></label><div id="gliste">${gonderSatir()}</div>`);
  $(".pencere").scrollTop = kay;
}
function gonderAyarAc() {
  const g = K.gonder, m = K.nobet.liste.filter(x => x.s); if (!g.sarki && m.length) { const b = m.find(x => x.b) || m[0]; g.sarki = b.s; g.sanatci = b.k; const x = K.karne.sarki[b.i] || {}; g.link = g.link || (x.d && x.d.u) || (x.a && x.a.u) || ""; }
  pencere("gonderayar", `<h2>Tanıtım taslağı</h2><label class="alan">Şarkı<input id="g_sarki" maxlength="120" autocomplete="off" value="${e(g.sarki)}"></label><label class="alan">Sanatçı<input id="g_sanatci" maxlength="120" autocomplete="off" value="${e(g.sanatci)}"></label><label class="alan">Dinleme bağlantısı<input id="g_link" type="url" maxlength="400" autocomplete="off" placeholder="https://" value="${e(g.link)}"></label><label class="alan">İmzan<input id="g_ad" maxlength="80" autocomplete="off" value="${e(g.ad)}"></label>
    <label class="alan">Konu<input id="g_konu" maxlength="200" autocomplete="off" value="${e(g.konu)}"></label><label class="alan">Metin<textarea id="g_metin" rows="9" maxlength="4000">${e(g.metin)}</textarea></label>
    <p class="kucuk">{radyo}, {sarki}, {sanatci}, {link} ve {ad} yerine doğrusu yazılır.</p><div class="ikili" style="margin-top:12px"><button class="dugme hafif" data-a="gondersifir">İlk metin</button><button class="dugme" data-a="gonderkaydet">Kaydet</button></div>`);
}
const gonderIst = i => TR.find(s => s.id === i) || (K.gonder.kisi[i] ? { id: i, ad: K.gonder.kisi[i].ad, ev: "" } : null);
function gonderKimeAc(i) {
  const s = gonderIst(i), k = K.gonder.kisi[i] || { e: "", z: [] }; if (!s) return; S.gKim = i; const son = k.z[k.z.length - 1], yakin = son > Date.now() - GONDER_ARA;
  pencere("gonderkime", `<h2>${e(s.ad)}</h2>${yakin ? `<div class="satir dikkat">${ik("uyari")}<span class="ad"><b>Bu radyoya yakında yazdın</b><span>${zamanYaz(son)}. Hemen yeniden yazmak iyi karşılanmaz.</span></span></div>` : ""}
    ${bagMi(s.ev) ? `<button class="satir" data-a="webac" data-u="${e(s.ev)}">${ik("dunya")}<span class="ad"><b>Sitesini aç</b><span>İletişim sayfasındaki e-posta adresini kopyala</span></span></button>` : ""}
    <label class="alan" style="margin-top:12px">Radyonun e-posta adresi<input id="g_e" type="email" inputmode="email" maxlength="200" autocomplete="off" value="${e(k.e)}"></label>
    <label class="alan">Konu<input id="g_k2" maxlength="300" value="${e(doldur(K.gonder.konu, s.ad))}"></label><label class="alan">Metin<textarea id="g_m2" rows="9" maxlength="6000">${e(doldur(K.gonder.metin, s.ad))}</textarea></label>
    <div class="ikili"><button class="dugme hafif" data-a="gonder">Geri</button><button class="dugme" data-a="gonderhazir">E-postada aç</button></div>
    ${k.z.length ? `<div class="baslik"><h2>Yazdığın zamanlar</h2></div>${k.z.slice().reverse().map(z => `<div class="satir">${ik("saat")}<span class="ad"><b>${zamanYaz(z)}</b></span></div>`).join("")}` : ""}`);
}

// ---- Daha satırları, hoparlör ---------------------------------------------------------------------------------------
const sarkiSatirlari = () => !nobetVar() ? "" : `<div class="baslik"><h2>Şarkılarım</h2></div>
    <button class="satir" data-a="nobet">${ik("radyo")}<span class="ad"><b>Şarkı nöbeti</b><span>${e(nOzet())}</span></span></button>
    <button class="satir" data-a="gunluk">${ik("saat")}<span class="ad"><b>Çalma günlüğü</b><span>Hangi şarkım, hangi radyoda, ne zaman</span></span></button>
    <button class="satir" data-a="karne">${ik("nota")}<span class="ad"><b>Şarkı Karnem</b><span>${K.karne.z ? "Son bakış " + zamanYaz(K.karne.z) : "Deezer, Apple Müzik ve listeler"}</span></span></button>
    <button class="satir" data-a="gonder">${ik("paylas")}<span class="ad"><b>Radyolara gönder</b><span>Tanıtım e-postası taslağı, kime ne zaman yazdın</span></span></button><div class="baslik"><h2>Diğer</h2></div>`;
const hoparlorSatir = () => hoparlorVar() ? `<button class="satir" data-a="hoparlorcal">${ik("ses")}<span class="ad"><b>Hoparlörlerde çal</b><span>Tatlı Hoparlör ile evdeki hoparlörlerde; bu telefon susar</span></span></button>` : "";
window.hoparlorSonuc = y => serit(y && y.tamam ? y.ekran ? "Tatlı Hoparlör açılıyor" : "Hoparlörlerde çalıyor" : y && y.hls ? "Bu yayının türü hoparlörlere yollanamıyor" : "Hoparlörlere yollanamadı");
/** Uygulama öne gelince: ayar tazelenir, karne günde en çok bir kez yenilenir. */
function sarkiOne() { if (!nobetVar()) return; nobetYolla(); window.nobetHaber(); if (K.karne.z && Date.now() - K.karne.z > 864e5 && K.nobet.liste.length && navigator.onLine !== false) karneBak(); }

const tikMi = id => $(id).getAttribute("aria-pressed") === "true";
const SARKI_EYLEM = {
  nobet: () => nobetAc(), gunluk: () => gunlukAc(), gunluksek: d => { S.gunSek = d.s; gunlukAc(); $(".pencere").scrollTop = 0; }, izleyeni: () => { if (K.nobet.liste.length >= IZLE_KAC) return serit(`En çok ${IZLE_KAC} şarkı izlenir`); izleAc(""); }, izleduz: d => izleAc(d.i), izletik: (d, b) => b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"),
  izleekle: d => { const p = sarkiBol(d.m) || ["", d.m]; if (K.nobet.liste.some(x => esSade(x.s) === esSade(p[1]) && esSade(x.k) === esSade(p[0]))) return nobetAc(); izleAc("", { s: p[1], k: p[0] }); },
  izlekaydet: () => { const s = kis($("#i_s").value, 120), k = kis($("#i_k").value, 120), l = K.nobet.liste; if (!s && !k) return serit("Şarkının ya da sanatçının adını yaz"); if (l.some(x => x.i !== S.izleI && esSade(x.s) === esSade(s) && esSade(x.k) === esSade(k))) return serit("Bu zaten listende");
    const y = { i: S.izleI || yeniKimlik(), s, k, n: tikMi("#i_n"), b: tikMi("#i_b") }, n = l.findIndex(x => x.i === y.i); if (n >= 0) { if (esSade(l[n].s + "|" + l[n].k) !== esSade(s + "|" + k)) { delete K.karne.sarki[y.i]; for (const a of Object.keys(K.karne.yer)) delete K.karne.yer[a].m[y.i]; } l[n] = y; } else { l.push(y); if (l.length === 1) { K.nobet.acik = true; yerel("bildirimIste"); } } nobetDegis(); },
  izlesil: () => { const n = K.nobet.liste.findIndex(x => x.i === S.izleI); if (n < 0) return nobetAc(); const x = K.nobet.liste.splice(n, 1)[0]; if (!K.nobet.liste.length) K.nobet.acik = false; nobetDegis(); serit("Silindi, günlükteki kayıtları duruyor", "Geri al", () => { K.nobet.liste.splice(n, 0, x); nobetDegis(); }); },
  nobetac: d => { nobetEs(); const n = K.nobet; if (!(d.k in NOBET_VAR)) return; n[d.k] = !n[d.k]; if (n[d.k] && (d.k === "acik" || d.k === "surekli")) { yerel("bildirimIste"); if (d.k === "surekli") n.acik = true; } nobetDegis(); }, nobetsimdi: () => { nobetYolla(); if (yerel("nobetTara") !== true) serit("Zaten bakılıyor"); setTimeout(() => { if (S.pencere === "nobet") nobetAc(); }, 300); },
  bildirimac: () => yerel("bildirimIste"),
  gunkayit: d => { const x = (S.gunL || [])[+d.n]; if (!x) return; S.gunX = x; pencere("gunkayit", `<h2>${e(x.s || x.b)}</h2><p>${e(x.r)} · ${zamanYaz(x.z)}${x.y - x.z > 90000 ? "–" + saatYaz(x.y) : ""}</p><div class="satir">${ik("nota")}<span class="ad"><b>${e(x.b)}</b><span>Yayındaki yazı${x.e === 1 ? "; sanatçı yazmadığı için başka bir şarkı da olabilir" : ""}</span></span></div><button class="satir" data-a="guncal">${ik("cal")}<span class="ad"><b>Bu radyoyu aç</b></span></button><button class="satir" data-a="gunkayitsil">${ik("sil")}<span class="ad"><b>Yanlış eşleşme, bu kaydı sil</b></span></button><div class="ikili" style="margin-top:12px"><button class="dugme hafif" data-a="gunluk">Geri</button></div>`); },
  guncal: () => { const i = S.gunX && S.gunX.i, l = [...K.fav, ...TR].filter(s => s.id === i); if (!l.length) return serit("Bu radyo artık listede yok"); kapat(); cal([l[0]], 0); }, gunkayitsil: () => { yerel("calinmaSil", S.gunX.z, S.gunX.i); gunlukAc(); },
  gunsil: () => pencere("gunsil", `<h2>Günlük silinsin mi?</h2><p>Yakalanan bütün kayıtlar silinir, geri alınamaz.</p><div class="ikili"><button class="dugme hafif" data-a="gunluk">Vazgeç</button><button class="dugme kirmizi" data-a="gunsilevet">Sil</button></div>`), gunsilevet: () => { yerel("calinmaSil", 0, ""); gunlukAc(); },
  guncsv: () => serit(yerel("csvPaylas", "calma-gunlugu", csvYap(gunlukSec(calinmalar()))) === true ? "Tablo İndirilenler klasörüne kaydedildi" : "Tablo yazılamadı"),
  karne: () => { karneAc(); if (!K.karne.z && K.nobet.liste.length) karneBak(); }, karnebak: () => karneBak(), karnepaylas: () => yerel("paylas", karneMetni()), listeara: () => { S.dzListe = undefined; listeAraAc(); }, listecik: d => { const r = K.karne; r.listeler = r.listeler.filter(x => x.id !== d.i); delete r.yer[d.i]; kaydet(); karneAc(); },
  listebul: async () => { const q = kis($("#l_ad").value, 80); if (!q || S.dzSur) return; S.dzAra = q; S.dzSur = true; listeAraAc(); const j = await webAl("https://api.deezer.com/search/playlist?limit=25&q=" + encodeURIComponent(q)); S.dzSur = false; S.dzListe = j && Array.isArray(j.data) ? j.data.filter(x => x && x.id && x.title).map(x => ({ id: String(x.id), ad: String(x.title), n: +x.nb_tracks || 0, kim: x.user && x.user.name || "" })) : null; if (S.pencere === "listeara") listeAraAc(); },
  listeekle: d => { const x = (S.dzListe || [])[+d.n], r = K.karne; if (!x) return; if (!r.listeler.some(y => y.id === x.id) && r.listeler.length < 10 && /^\d{1,20}$/.test(x.id)) r.listeler.push({ id: x.id, ad: x.ad.slice(0, 80) }); kaydet(); karneAc(); karneBak(); },
  webac: d => { if (bagMi(d.u)) yerel("ac", d.u); },
  gonder: () => gonderAc(), gonderayar: () => gonderAyarAc(), gondersifir: () => { $("#g_konu").value = KONU; $("#g_metin").value = METIN; },
  gonderkaydet: () => { const g = K.gonder; for (const [a, n] of [["sarki", 120], ["sanatci", 120], ["link", 400], ["ad", 80], ["konu", 200]]) g[a] = kis($("#g_" + a).value, n); g.konu = g.konu || KONU; g.metin = $("#g_metin").value.slice(0, 4000).trim() ? $("#g_metin").value.slice(0, 4000) : METIN; kaydet(); gonderAc(); },
  gonderkime: d => { if (!K.gonder.sarki) { serit("Önce şarkını yaz"); return gonderAyarAc(); } gonderKimeAc(d.i); },
  gonderhazir: () => { const m = $("#g_e").value.trim(), s = gonderIst(S.gKim); if (!/^[^\s@,;?&<>"]{1,64}@[^\s@,;?&<>"]+\.[^\s@,;?&<>".]{2,}$/.test(m)) return serit("Tek bir e-posta adresi yaz"); const k = K.gonder.kisi[s.id] || (K.gonder.kisi[s.id] = { ad: s.ad, e: "", z: [] }); k.e = m; kaydet();
    if (yerel("eposta", m, $("#g_k2").value, $("#g_m2").value) !== true) return serit("E-posta uygulaması bulunamadı"); pencere("gondersor", `<h2>Gönderdin mi?</h2><p>${e(s.ad)} için e-posta uygulaması açıldı. Gönderdiysen tarihini not edeyim.</p><div class="ikili"><button class="dugme hafif" data-a="gonder">Göndermedim</button><button class="dugme" data-a="gonderildi">Gönderdim</button></div>`); },
  gonderildi: () => { const k = K.gonder.kisi[S.gKim]; if (k) { k.z.push(Date.now()); k.z = k.z.slice(-20); kaydet(); } gonderAc(); },
  gonderyazilan: () => pencere("gonderyazilan", `<h2>Yazdıkların</h2>${Object.keys(K.gonder.kisi).map(i => ({ i, ...K.gonder.kisi[i] })).filter(x => x.z.length).sort((a, b) => b.z[b.z.length - 1] - a.z[a.z.length - 1]).map(x => `<button class="satir" data-a="gonderkime" data-i="${e(x.i)}">${ik("radyo")}<span class="ad"><b>${e(x.ad)}</b><span>${zamanYaz(x.z[x.z.length - 1])} · ${e(x.e)}${x.z.length > 1 ? " · " + x.z.length + " kez" : ""}</span></span></button>`).join("")}<div class="ikili" style="margin-top:12px"><button class="dugme hafif" data-a="gonder">Geri</button></div>`),
  hoparlorcal: () => { const s = simdi(); if (!s) return; yerel("hoparlorCal", JSON.stringify({ ad: s.ad, url: adresler(s, false) })); serit("Hoparlörlere yollanıyor…"); }
};
document.addEventListener("change", ev => {
  const a = ev.target.dataset && ev.target.dataset.nobet; if (a && a in NOBET_VAR) { K.nobet[a] = a === "kapsam" ? ev.target.value : +ev.target.value; nobetDegis(); }
  if (ev.target.id === "g_il") { S.gIl = ev.target.value; $("#gliste").innerHTML = gonderSatir(); }
});
let gAraZ = 0; document.addEventListener("input", ev => { if (ev.target.id === "g_ara") { S.gAra = ev.target.value; clearTimeout(gAraZ); gAraZ = setTimeout(() => { if (S.pencere === "gonder") $("#gliste").innerHTML = gonderSatir(); }, 150); } });
