"use strict";
/* Hazır takımlar, dünya saati şehirleri, başucu saati, kayıp telefon kartı, tasarım dosyası. uyg.js'ten önce yüklenir; oradaki adları yalnız çağrılınca kullanır. */
const DUNYA = [["İstanbul", "Europe/Istanbul"], ["Lefkoşa", "Asia/Nicosia"], ["Bakü", "Asia/Baku"], ["Londra", "Europe/London"], ["Berlin", "Europe/Berlin"], ["Köln", "Europe/Berlin"], ["Viyana", "Europe/Vienna"], ["Zürih", "Europe/Zurich"], ["Amsterdam", "Europe/Amsterdam"], ["Brüksel", "Europe/Brussels"], ["Paris", "Europe/Paris"], ["Roma", "Europe/Rome"], ["Madrid", "Europe/Madrid"], ["Lizbon", "Europe/Lisbon"], ["Stockholm", "Europe/Stockholm"], ["Oslo", "Europe/Oslo"], ["Kopenhag", "Europe/Copenhagen"], ["Atina", "Europe/Athens"], ["Sofya", "Europe/Sofia"], ["Bükreş", "Europe/Bucharest"], ["Saraybosna", "Europe/Sarajevo"], ["Üsküp", "Europe/Skopje"], ["Kiev", "Europe/Kiev"], ["Moskova", "Europe/Moscow"], ["Mekke", "Asia/Riyadh"], ["Dubai", "Asia/Dubai"], ["Doha", "Asia/Qatar"], ["Kudüs", "Asia/Jerusalem"], ["Kahire", "Africa/Cairo"], ["Taşkent", "Asia/Tashkent"], ["Almatı", "Asia/Almaty"], ["Yeni Delhi", "Asia/Kolkata"], ["Bangkok", "Asia/Bangkok"], ["Pekin", "Asia/Shanghai"], ["Seul", "Asia/Seoul"], ["Tokyo", "Asia/Tokyo"], ["Sidney", "Australia/Sydney"], ["New York", "America/New_York"], ["Toronto", "America/Toronto"], ["Chicago", "America/Chicago"], ["Los Angeles", "America/Los_Angeles"], ["São Paulo", "America/Sao_Paulo"]];
/** Hazır takım: manzara ve ona uyan kutular. */
const TAKIM = [
  { ad: "Sakin sahil", manzara: "sahil", kutu: [{ t: "saat", zemin: "yok", golge: true, font: 1, o: "genis", vurgu: "#FFFFFF" }, { t: "gunes", z1: "#0E6E8C", saydam: 25, vurgu: "#FFD98A", kose: 40, o: "genis" }, { t: "pil", stil: "halka", z1: "#0E6E8C", saydam: 25, vurgu: "#FFD98A", kose: 40, o: "kare" }] },
  { ad: "Orman", manzara: "orman", kutu: [{ t: "saat", duzen: "dikey", zemin: "yok", golge: true, font: 6, vurgu: "#CFE8B8", o: "kare" }, { t: "takvim", z1: "#153528", saydam: 20, vurgu: "#8BC48A", kose: 30, o: "kare" }, { t: "alinti", z1: "#153528", saydam: 20, vurgu: "#8BC48A", font: 3, kose: 30, o: "genis" }] },
  { ad: "Neon", manzara: "retro", kutu: [{ t: "saat", zemin: "yok", golge: true, font: 2, yazi: "#FF9AD8", vurgu: "#35D6F0", o: "genis" }, { t: "yil", stil: "cubuk", z1: "#1A0838", saydam: 15, yazi: "#FFFFFF", vurgu: "#FF5F8A", kose: 45, o: "ince" }, { t: "pil", stil: "dilim", z1: "#1A0838", saydam: 15, vurgu: "#35D6F0", kose: 45, o: "kare" }] },
  { ad: "Kış akşamı", manzara: "kis", kutu: [{ t: "saat", z1: "#24344F", saydam: 25, font: 3, vurgu: "#F2C879", kose: 45, o: "genis" }, { t: "liste", z1: "#24344F", saydam: 25, vurgu: "#F2C879", kose: 45, o: "genis" }, { t: "takvim", z1: "#24344F", saydam: 25, vurgu: "#F2C879", kose: 35, o: "kare" }] },
  { ad: "Bahar", manzara: "bahar", kutu: [{ t: "saat", z1: "#FFFFFF", saydam: 15, font: 5, yazi: "#7A3E5B", vurgu: "#C2436B", kose: 60, o: "genis" }, { t: "takvim", z1: "#FFFFFF", saydam: 10, yazi: "#5A3A4A", vurgu: "#E8809A", kose: 35, o: "kare" }, { t: "not", z1: "#FFE9EF", yazi: "#7A3E5B", font: 5, hiza: "sol", kose: 20, o: "kare" }] },
  { ad: "Uzay", manzara: "uzay", kutu: [{ t: "saat", zemin: "yok", font: 1, vurgu: "#B9CCFF", o: "genis" }, { t: "dunya", z1: "#0B0E24", saydam: 30, vurgu: "#B9CCFF", kose: 35, o: "genis" }, { t: "yil", stil: "nokta", z1: "#0B0E24", saydam: 30, vurgu: "#FFB65C", kose: 25, o: "kare" }] },
  { ad: "Ebru", manzara: "ebru", kutu: [{ t: "saat", z1: "#F6EBD4", font: 3, yazi: "#123A5A", vurgu: "#C8453B", kose: 30, o: "genis" }, { t: "alinti", z1: "#F6EBD4", font: 3, yazi: "#123A5A", vurgu: "#C8453B", kose: 30, o: "genis" }, { t: "pil", stil: "halka", z1: "#F6EBD4", yazi: "#123A5A", vurgu: "#2F7F6B", kose: 100, o: "kare" }] },
  { ad: "Gece şehri", manzara: "gecesehir", kutu: [{ t: "saat", zemin: "yok", golge: true, font: 6, vurgu: "#FFC978", o: "genis" }, { t: "takvim", z1: "#0B1226", saydam: 25, vurgu: "#FFC978", kose: 25, o: "genis" }, { t: "pil", stil: "cubuk", z1: "#0B1226", saydam: 25, vurgu: "#FFC978", kose: 40, o: "genis" }] }
];
const VAKIT = [["sabah", "Sabah"], ["gunduz", "Gündüz"], ["aksam", "Akşam"], ["gece", "Gece"]];
const ALBUM_DK = [[0, "Her açılışta"], [5, "5 dakikada bir"], [15, "15 dakikada bir"], [60, "Saatte bir"], [360, "6 saatte bir"], [1440, "Günde bir"]];
const BRENK = [["#E08A3C", "Kehribar"], ["#C84A3A", "Kırmızı"], ["#7FB069", "Yeşil"], ["#6FA8DC", "Mavi"], ["#E8E3D8", "Beyaz"]];
const HAZIRLIK = [["cihaz", "Cihazımı Bul açık", "Ayarlar'da “Cihazımı Bul” diye ara, aç. Telefonun kaybolursa başka bir telefondan ya da bilgisayardan android.com/find adresine girip yerini görür, çaldırır, kilitlersin."], ["ekran", "Ekran kilidi var", "Desen yerine en az 6 haneli şifre ya da parmak izi kullan."], ["imei", "IMEI numarası kâğıtta yazılı", "Telefonun arama ekranında *#06# yaz. Çıkan numarayı evde bir kâğıda yaz. Çalınırsa polise ve operatöre bu numara gerekir."], ["sim", "SIM kart şifresi açık", "Ayarlar'da “SIM kilidi” diye ara. Açıksa bulan kişi kartını başka telefonda kullanamaz. Şifreyi üç kez yanlış girersen kart kilitlenir, önce operatörden öğren."], ["yedek", "Fotoğrafların yedeği var", "Fotoğraflarının başka bir yerde de durduğuna bak."]];

// ---- kayıt düzeltme ----------------------------------------------------------------------------------------------
function ekDuzelt() {
  const d = K.duvar, v = U.varsayilan.duvar, al = d.album = Object.assign({}, v.album, duzNesne(d.album) ? d.album : null), s = d.sahne, de = d.derin = Object.assign({}, v.derin, duzNesne(d.derin) ? d.derin : null);
  al.foto = Array.isArray(al.foto) ? al.foto.filter(f => typeof f === "string" && /^[a-z0-9]{1,30}$/.test(f)).slice(0, 40) : []; if (!ALBUM_DK.some(x => x[0] === al.degis)) al.degis = 60; al.yakin = al.yakin !== false; al.karart = typeof al.karart === "number" ? Math.max(0, Math.min(70, al.karart)) : 0; de.dokun = de.dokun === true; de.egme = de.egme === true;
  s.otosira = s.otosira === true; const e = duzNesne(s.sira) ? s.sira : {}; s.sira = {}; for (const [a] of VAKIT) s.sira[a] = MANZARA.some(m => m[0] === e[a]) ? e[a] : v.sahne.sira[a]; if (d.tur === "album" && !al.foto.length) d.tur = "sahne";
  const k = K.kilit, vk = U.varsayilan.kilit; for (const a of ["baslik", "tel", "not"]) k[a] = String(k[a] == null ? vk[a] : k[a]).slice(0, a === "tel" ? 40 : 120); if (k.arka !== "duz") k.arka = "duvar"; if (!/^#[0-9a-f]{6}$/i.test(k.zemin)) k.zemin = vk.zemin; if (!duzNesne(k.yapildi)) k.yapildi = {};
  const b = K.basucu, vb = U.varsayilan.basucu; if (!BRENK.some(x => x[0] === b.renk)) b.renk = vb.renk; if (!FONT.some(f => f[0] === b.font)) b.font = 1; b.isik = typeof b.isik === "number" ? Math.max(15, Math.min(100, b.isik)) : 60; for (const a of ["dikey", "tarih", "pil"]) b[a] = typeof b[a] === "boolean" ? b[a] : vb[a];
}
/** Kutu tasarımının sonradan eklenen alanları. */
function ekTasarim(x, y) {
  for (const [a, n] of [["metin", 400], ["yazan", 60], ["sehir", 40]]) if (typeof x[a] === "string") y[a] = x[a].slice(0, n);
  y.liste = (Array.isArray(x.liste) ? x.liste : []).filter(duzNesne).slice(0, 10).map(o => ({ ad: String(o.ad == null ? "" : o.ad).slice(0, 40), gun: tarihOlur(String(o.gun)) ? o.gun : gelecek(), heryil: o.heryil === true })); if (y.t === "liste" && !Array.isArray(x.liste)) y.liste = [{ ad: "Yılbaşı", gun: gelecek(), heryil: true }];
  y.sehirler = (Array.isArray(x.sehirler) ? x.sehirler : []).filter(duzNesne).map(o => DUNYA.find(d => d[1] === o.z && d[0] === o.ad)).filter(Boolean).slice(0, 4).map(d => ({ ad: d[0], z: d[1] })); if (y.t === "dunya" && !y.sehirler.length) y.sehirler = [0, 4, 37].map(i => ({ ad: DUNYA[i][0], z: DUNYA[i][1] }));
  if (y.t === "gunes") { const il = ILLER.find(i => i[0] === y.sehir) || ILLER.find(i => i[0] === K.duvar.sahne.sehir) || ILLER.find(i => i[0] === "Ankara"); y.sehir = il[0]; y.enlem = il[1]; y.boylam = il[2]; }
}

// ---- manzara küçük resimleri: bir kez çizilir, sonra bellekten -----------------------------------------------------------
const KUCUK = {};
const kucukU = m => `veri/duvar?g=108&y=192&dk=${m === "gecesehir" || m === "kutup" ? 1320 : 780}&d=${encodeURIComponent(JSON.stringify({ tur: "sahne", sahne: { manzara: m, hava: "parcali", enlem: 39.9, boylam: 32.9 } }))}`;
const kucukR = m => `<img data-m="${m}" alt="" ${KUCUK[m] ? `src="${KUCUK[m]}"` : "hidden"}>`;
let kucukK = [], kucukI = false;
function kucukler() { kucukK = $$("img[data-m][hidden]"); if (!kucukI) kucukSira(); }
function kucukSira() {
  let e; while ((e = kucukK.shift())) if (e.isConnected && e.hidden && yerelVar("duvarYaz")) break; if (!e) { kucukI = false; return; } const m = e.dataset.m; if (KUCUK[m]) { e.src = KUCUK[m]; e.hidden = false; kucukSira(); return; }
  kucukI = true; const r = new Image(); r.onload = () => { try { const c = document.createElement("canvas"); c.width = 108; c.height = 192; c.getContext("2d").drawImage(r, 0, 0, 108, 192); KUCUK[m] = c.toDataURL("image/jpeg", .85); } catch (x) { KUCUK[m] = r.src; } for (const x of $$(`img[data-m="${m}"]`)) { x.src = KUCUK[m]; x.hidden = false; } kucukSira(); }; r.onerror = () => { kucukSira(); }; r.src = kucukU(m);
}
const manzaraS = sec => `<div class="mser" id="mser">${MANZARA.map(m => `<button data-a="manzara" data-v="${m[0]}" class="${m[0] === sec ? "sec" : ""}" aria-pressed="${m[0] === sec}"><i>${kucukR(m[0])}</i><span>${m[1]}</span></button>`).join("")}</div>`;
document.addEventListener("scroll", v => { if (v.target.id === "mser") S.mk = v.target.scrollLeft; }, true);
function mserKoy() { const e = $("#mser"); if (!e) return; if (S.mk == null) { const s = e.querySelector(".sec"); if (s) e.scrollLeft = s.offsetLeft - e.clientWidth / 2 + 45; } else e.scrollLeft = S.mk; }

// ---- albüm ------------------------------------------------------------------------------------------------------------
function albumS() {
  const a = K.duvar.album; return `<h2 class="bs">Fotoğraflar</h2><div class="fotos">${a.foto.map((f, n) => `<button data-a="afsil" data-n="${n}" aria-label="${n + 1}. fotoğrafı çıkar"><img src="veri/foto?i=${f}" alt=""><i>${ik("kapat")}</i></button>`).join("")}${a.foto.length < 40 ? `<button data-a="afekle" aria-label="Fotoğraf ekle">${ik("arti")}</button>` : ""}</div><p class="not">${a.foto.length ? a.foto.length + " fotoğraf. " : ""}En çok 40. Asıl fotoğrafların değişmez.</p>
    ${a.foto.length ? `<div class="grp">${secim("d_albdk", "Değişsin", "", ALBUM_DK, a.degis)}${anahtar("d_albyk", "Yavaşça yaklaşsın", "Kapatırsan daha az pil harcar", a.yakin)}</div><div class="kart">${kaydirma("d_albkr", "Karartma", a.karart, 0, 70, yuzde)}</div>` : ""}`;
}

// ---- "Daha" sekmesi ------------------------------------------------------------------------------------------------------
const dahaS = () => ust("Daha") + guncelKart() + `<div class="grp">${satir("sayfa", "takim", "Hazır takımlar", "Birbirine uyan duvar kâğıdı ve kutular", 'data-v="takimlar"')}${satir("sayfa", "takvim", "Yaklaşan günler", "Geri sayımların tek listede", 'data-v="gunler"')}${satir("sayfa", "saat", "Başucu saati", "Şarjdayken tam ekran loş saat", 'data-v="basucu"')}${satir("sayfa", "kilit", "Kayıp telefon kartı", "Kilit ekranına “bulan arasın” yazısı", 'data-v="kilit"')}${satir("sayfa", "paylas2", "Tasarım paylaş ya da al", "Duvar kâğıdın ve kutuların tek dosyada", 'data-v="paylas"')}${satir("sayfa", "bilgi", "Yardım", "Kutu ya da duvar kâğıdı görünmüyorsa", 'data-v="yardim"')}</div>`;

const takimR = (t, n) => `<button class="tk" data-a="takimac" data-v="${n}"><span class="tkr">${kucukR(t.manzara)}${t.kutu.map((k, i) => `<img class="tk${i}" data-u="${kac(kutuU(duzTasarim(Object.assign({ i: "x" }, k)), null, 2))}" alt="" hidden>`).join("")}</span><b>${kac(t.ad)}</b></button>`;
const takimlarS = () => genisS(ust("Hazır takımlar") + `<p class="not">Birini seç: duvar kâğıdın değişir, kutuları listene eklenir. Hepsini sonra değiştirebilirsin.</p><div class="tkl">${TAKIM.map(takimR).join("")}</div>`);
function takimKur(n) {
  const t = TAKIM[n]; if (!t) return; if (K.kutu.length + t.kutu.length > 40) { serit("En çok 40 kutu tasarlanır. Önce birkaçını sil."); return; }
  const eski = tasarimAnlik(), l = t.kutu.map(k => kutuEkle(Object.assign({ ad: t.ad + " · " + TUR[k.t].toLocaleLowerCase("tr") }, k), k.t).i), s = K.duvar.sahne; K.duvar.tur = "sahne"; s.manzara = t.manzara; s.otosira = false; S.dt = "sahne"; S.mk = null; duvarDeg(); duvarYolla(); kutuYolla(); yazSimdi(); S.yol = [{ ad: "takimlar", p: {} }]; sayfaAc("takim", { l, ad: t.ad }); serit(t.ad + " kuruldu", "Geri al", () => { if (S.yol.length && ustSayfa().ad === "takim") S.yol.pop(); tasarimGeri(eski); });
}
function takimS(p) {
  const l = p.l.map(kutu).filter(Boolean), d = durum(); return ust(p.ad) + `<p class="not">Kutuları birer birer ana ekranına ekle. Telefon her seferinde sana sorar.</p>${d.secili === "cizim" ? `<p class="drm"><b>Duvar kâğıdın değişti</b></p>` : `<button class="ana genis" data-a="dkur">Duvar kâğıdı yap</button>`}
    ${l.map(k => `<div class="kart tkk"><div class="tkz"><img data-u="${kac(kutuU(k, null, 2))}" alt="" hidden></div><b>${TUR[k.t]}</b><div class="cift"><button class="iki" data-a="kac" data-v="${k.i}">Değiştir</button><button class="ana" data-a="kekle" data-v="${k.i}">Ekle</button></div></div>`).join("")}`;
}

// ---- başucu saati --------------------------------------------------------------------------------------------------------------
const basucuU = (g, y) => `veri/basucu?g=${g}&y=${y}&d=${encodeURIComponent(JSON.stringify(K.basucu))}&n=${Math.floor(Date.now() / 60000)}`;
function basucuS() {
  const b = K.basucu; return ust("Başucu saati") + `<div class="bvit"><img id="bon" data-u="${basucuU(640, 360)}" alt="Başucu saatinin önizlemesi" hidden></div><button class="ana genis" data-a="sayfa" data-v="basucuac">Saati aç</button><button class="iki genis" data-a="koruyucu">Şarjda kendiliğinden açılsın</button>
    <p class="not">İkinci düğme telefonun ekran koruyucu ayarını açar. Orada “Başucu saati”ni seç, “Şarj olurken” açılsın de. Bazı telefonlarda bu ayar yoktur.</p>
    <h2 class="bs">Renk</h2>${cipler("brenk", BRENK, b.renk)}<h2 class="bs">Yazı</h2>${cipler("bfont", FONT, b.font)}<div class="kart">${kaydirma("b_isik", "Parlaklık", b.isik, 15, 100, yuzde, 'step="5"')}</div>
    <div class="grp">${anahtar("b_dikey", "Saat ve dakika alt alta", "Telefon dik dururken", b.dikey)}${anahtar("b_tarih", "Tarihi göster", "", b.tarih)}${anahtar("b_pil", "Pili göster", "", b.pil)}</div><p class="dip">Saat her dakika azıcık yer değiştirir. Böylece ekranda iz kalmaz.</p>`;
}
const basucuAcS = () => `<button class="btam" data-a="geri" aria-label="Kapat"><img id="btam" alt="" hidden><span id="bnot" hidden></span></button>`;
const pilDurum = () => cozJ(yerel("pilDurum"), { pil: -1, sarj: true });
let bZ = 0, bSon = "";
function basucuTik(ilk) {
  const p = pilDurum(), k = Math.min(window.devicePixelRatio || 1, 1600 / Math.max(innerWidth, innerHeight)), u = basucuU(Math.round(innerWidth * k), Math.round(innerHeight * k)) + "&p=" + p.pil + (p.sarj ? "s" : ""); if (u !== bSon) { bSon = u; resimKoy($("#btam"), u); }
  if (ilk || p.sarj !== S.bsarj) { S.bsarj = p.sarj; yerel("ekranAcik", p.sarj === true); const n = $("#bnot"); if (n) { n.textContent = p.sarj ? "Kapatmak için dokun" : "Telefon şarjda değil: ekran bir süre sonra kapanır"; n.hidden = false; clearTimeout(S.bnz); S.bnz = setTimeout(() => { n.hidden = true; }, 5000); } }
}
function basucuBas() { bSon = ""; yerel("tamEkran", true); yerel("parlaklik", Math.max(1, Math.round(K.basucu.isik / 4))); basucuTik(true); clearInterval(bZ); bZ = setInterval(() => { if (!document.hidden) basucuTik(); }, 5000); }
function basucuBit() { clearInterval(bZ); bZ = 0; yerel("ekranAcik", false); yerel("parlaklik", -1); yerel("tamEkran", false); }
window.addEventListener("resize", () => { if (bZ) basucuTik(); });
window.koruyucuYok = () => serit("Bu telefonda ekran koruyucu ayarı açılamadı");

// ---- kayıp telefon kartı ----------------------------------------------------------------------------------------------------------
const kilitU = () => `veri/kilit?g=360&y=720&s=${S.sur || 0}&d=${encodeURIComponent(JSON.stringify({ baslik: K.kilit.baslik, tel: K.kilit.tel, not: K.kilit.not, arka: K.kilit.arka, zemin: K.kilit.zemin }))}`;
function kilitS() {
  const k = K.kilit, n = HAZIRLIK.filter(h => k.yapildi[h[0]]).length; return ust("Kayıp telefon kartı") + `<div class="tel"><img id="kon" data-u="${kac(kilitU())}" alt="Kilit ekranının önizlemesi" hidden></div>${k.kondu ? `<p class="drm"><b>Kilit ekranına konuldu · ${tarihYaz(k.kondu)}</b></p>` : ""}
    ${alan("l_baslik", "Yazı", k.baslik, 'maxlength="80" data-g="l_gir" data-ad="baslik"')}${alan("l_tel", "Aranacak numara", k.tel, 'maxlength="40" inputmode="tel" placeholder="Bir yakınının numarası" data-g="l_gir" data-ad="tel"')}${alan("l_not", "Alt yazı (istersen)", k.not, 'maxlength="120" data-g="l_gir" data-ad="not"')}
    <p class="not">Kendi numaranı değil, bir yakınının numarasını yaz: telefonun kaybolunca seninki çalmaz. Kilit ekranına bakan herkes bu yazıyı görür.</p>${bolme("larka", [["duvar", "Duvar kâğıdım"], ["duz", "Düz renk"]], k.arka)}${k.arka === "duz" ? cipler("lzemin", [["#243B55", "Lacivert"], ["#1F2A37", "Koyu gri"], ["#1B7A43", "Yeşil"], ["#7A2E3A", "Bordo"]], k.zemin) : ""}
    <button class="ana genis" data-a="kilityaz">Kilit ekranına koy</button>${k.kondu ? '<button class="iki genis" data-a="kilitsil">Kilit ekranından kaldır</button>' : ""}<p class="not">Yalnız kilit ekranı değişir, ana ekranın aynı kalır. Kilit ekranında şimdi duran resmin yerine geçer.</p>
    <h2 class="bs">Kaybolmadan önce · ${n}/${HAZIRLIK.length}</h2><div class="grp">${HAZIRLIK.map(h => anahtar("h_" + h[0], h[1], h[2], !!k.yapildi[h[0]]).replace("id=", 'data-d="h_deg" data-ad="' + h[0] + '" id=')).join("")}</div><p class="dip">Bu uygulama telefonunun yerini izlemez, yazdıklarını hiçbir yere göndermez.</p>`;
}
window.kilitBitti = (oldu, kondu) => { S.lis = false; if (!oldu) { serit(kondu ? "Kilit ekranı değiştirilemedi. Telefonun buna izin vermiyor olabilir." : "Kaldırılamadı"); return; } if (kondu) K.kilit.kondu = Date.now(); else delete K.kilit.kondu; kaydet(); serit(kondu ? "Kilit ekranına konuldu. Ekranı kapatıp aç, bak." : "Kilit ekranından kaldırıldı"); if (ustSayfa() && ustSayfa().ad === "kilit" && !S.pencere) ciz(); };

// ---- tasarım dosyası -------------------------------------------------------------------------------------------------------------------
const YAZILI = { ad: "", baslik: "", metin: "", yazan: "", liste: [], sehir: "", enlem: undefined, boylam: undefined };
/** Paylaşılan dosya: fotoğraf ve şehir hiç girmez; yazılar yalnız istenirse. */
function tasarimMetni(kutular, duvar, yazi) {
  const s = K.duvar.sahne, v = { tur: "ekran-tasarim", surum: 1, kutu: kutular.map(k => { const y = Object.assign({}, k, { foto: [], sehir: "", enlem: undefined, boylam: undefined }); delete y.i; return yazi ? y : Object.assign(y, YAZILI); }) }; if (duvar) v.duvar = { manzara: s.manzara, hava: s.hava, otosira: s.otosira, sira: s.sira, derin: K.duvar.derin, akici: K.duvar.akici }; return JSON.stringify(v);
}
const paylasS = () => ust("Tasarım dosyası") + `<h2 class="bs">Paylaş</h2><div class="grp">${anahtar("p_duvar", "Manzara ayarım", "", S.pd !== false)}${anahtar("p_kutu", "Kutularım", K.kutu.length ? K.kutu.length + " kutu" : "Henüz kutun yok", S.pk !== false && K.kutu.length > 0)}${anahtar("p_yazi", "Kutulardaki yazılar da girsin", "Notların, geri sayımların ve adları", S.py === true)}</div><button class="ana genis" data-a="tasver">Dosya yap ve paylaş</button><p class="not">Fotoğrafların, videon ve seçtiğin şehir dosyaya girmez. Dosya İndirilenler klasörüne de yazılır.</p><h2 class="bs">Al</h2><button class="iki genis" data-a="tasal">Tasarım dosyası seç</button><p class="not">Sana gelen dosyayı seç. Önce içinde ne olduğu gösterilir.</p>`;
function tasarimVer(l, duvar, yazi, ad) { if (!l.length && !duvar) { serit("Paylaşılacak bir şey seç"); return; } if (yerel("dosyaPaylas", ad, tasarimMetni(l, duvar, yazi)) !== true) serit("Dosya kaydedilemedi"); }
function tasarimAl(m) {
  const v = cozJ(m, null); if (!duzNesne(v) || v.tur !== "ekran-tasarim") return false; const l = (Array.isArray(v.kutu) ? v.kutu : []).filter(k => duzNesne(k) && TUR[k.t]).slice(0, 40).map(k => duzTasarim(Object.assign({}, k, { i: kimlik(), foto: [], sehir: "" }))), d = duzNesne(v.duvar) ? v.duvar : null, ms = d && MANZARA.find(x => x[0] === d.manzara); if (!l.length && !ms) { serit("Bu dosyada kullanılacak tasarım yok"); return true; }
  S.al = { l, d: ms ? d : null }; pencere("al", `<h2>Tasarım geldi</h2><p class="not">${[ms ? "Manzara: " + (d.otosira === true ? "günün saatine göre değişen" : ms[1]) : "", l.length ? l.length + " kutu" : ""].filter(Boolean).join(" · ")}</p>${l.length ? `<div class="kliste">${l.slice(0, 4).map(k => `<div class="kk"><div class="res"><img data-u="${kac(kutuU(k, null, 2))}" alt="" hidden></div></div>`).join("")}</div>` : ""}${l.length && ms ? '<button class="ana genis" data-a="alhepsi">Hepsini al</button><button class="iki genis" data-a="alkutu">Yalnız kutuları al</button>' : `<button class="ana genis" data-a="alhepsi">${ms ? "Duvar kâğıdımı değiştir" : "Kutuları ekle"}</button>`}<button class="iki genis" data-a="kapat">Vazgeç</button>`); onizle(); return true;
}
function alBitir(duvar) {
  const a = S.al; S.al = null; pencereKapat(); if (!a) return; const yer = 40 - K.kutu.length, l = a.l.slice(0, Math.max(0, yer)); K.kutu = K.kutu.concat(l);
  if (duvar && a.d) { const s = K.duvar.sahne, d = a.d; s.manzara = d.manzara; if (HAVA.some(h => h[0] === d.hava)) s.hava = d.hava; s.otosira = d.otosira === true; s.sira = d.sira; if (duzNesne(d.derin)) K.duvar.derin = d.derin; if ([0, 1, 2].includes(d.akici)) K.duvar.akici = d.akici; K.duvar.tur = "sahne"; S.dt = "sahne"; S.mk = null; }
  duzelt(); duvarDeg(); kutuDeg(); serit(l.length < a.l.length ? "Yer kalmadı: " + l.length + " kutu eklendi" : "Tasarım alındı"); S.yol = []; S.sekme = l.length ? "kutu" : "duvar"; ciz();
}

// ---- eylemler: uyg.js bunları kendininkilere katar ------------------------------------------------------------------------------------------
const EK_EYLEM = {
  takimac: d => sor("“" + TAKIM[d.v].ad + "” kullanılsın mı?", "Kullan", () => takimKur(Number(d.v)), "Manzaran değişir, " + TAKIM[d.v].kutu.length + " kutu listene eklenir. Şimdiki kutuların durur."),
  koruyucu: () => { yazSimdi(); yerel("koruyucu"); }, brenk: d => { K.basucu.renk = d.v; kaydet(); ciz(); }, bfont: d => { K.basucu.font = Number(d.v); kaydet(); ciz(); },
  larka: d => { K.kilit.arka = d.v; kaydet(); ciz(); }, lzemin: d => { K.kilit.zemin = d.v; kaydet(); ciz(); }, kilityaz: () => { if (S.lis) return; if (!K.kilit.tel.trim()) { serit("Önce aranacak numarayı yaz"); $("#l_tel").focus(); return; } const k = K.kilit; duvarYolla(); S.lis = true; yerel("kilitYaz", JSON.stringify({ baslik: k.baslik, tel: k.tel, not: k.not, arka: k.arka, zemin: k.zemin })); serit("Konuluyor…"); },
  kilitsil: () => { if (S.lis) return; S.lis = true; yerel("kilitSil"); },
  tasver: () => tasarimVer(S.pk !== false ? K.kutu : [], S.pd !== false, S.py === true, "Tatli-Ekran-tasarimi.json"), tasal: () => yerel("dosyaSec"), alhepsi: () => alBitir(true), alkutu: () => alBitir(false), kver: d => { const k = kutu(d.v); sor("Bu kutunun tasarımı paylaşılsın mı?", "Paylaş", () => tasarimVer([k], false, false, "Tatli-Ekran-kutusu.json"), "Renkleri, yazı tipi ve görünüşü gider. Fotoğrafların ve yazdıkların gitmez."); },
  afekle: () => { S.fk = "album"; yerel("sec", "album"); }, afsil: d => sor("Fotoğraf albümden çıkarılsın mı?", "Çıkar", () => { S.cop = cop().concat(K.duvar.album.foto); tasarimIs(() => { const a = K.duvar.album; a.foto.splice(Number(d.n), 1); if (!a.foto.length && K.duvar.tur === "album") K.duvar.tur = "sahne"; }, "Fotoğraf çıkarıldı"); }, "Galerindeki asıl fotoğraf silinmez."),
  lekle: d => { const k = kutu(d.v); if (k.liste.length >= 10) { serit("En çok 10 gün eklenir"); return; } k.liste.push({ ad: "", gun: gelecek(), heryil: false }); kutuDeg(); ciz(); const e = $("#o_ad" + (k.liste.length - 1)); if (e) e.focus(); }
};
const EK_DEGIS = {
  d_otosira: x => { K.duvar.sahne.otosira = x.checked; duvarDeg(); ciz(); }, d_vakit: x => { K.duvar.sahne.sira[x.dataset.ad] = x.value; duvarDeg(); ciz(); }, d_dokun: x => { K.duvar.derin.dokun = x.checked; duvarDeg(); }, d_egme: x => { K.duvar.derin.egme = x.checked; duvarDeg(); },
  d_albdk: x => { K.duvar.album.degis = Number(x.value); duvarDeg(); }, d_albyk: x => { K.duvar.album.yakin = x.checked; duvarDeg(); ciz(); }, b_dikey: x => { K.basucu.dikey = x.checked; kaydet(); ciz(); }, b_tarih: x => { K.basucu.tarih = x.checked; kaydet(); ciz(); }, b_pil: x => { K.basucu.pil = x.checked; kaydet(); ciz(); },
  h_deg: x => { K.kilit.yapildi[x.dataset.ad] = x.checked; kaydet(); ciz(); }, p_duvar: x => { S.pd = x.checked; }, p_kutu: x => { S.pk = x.checked; }, p_yazi: x => { S.py = x.checked; },
  k_dsec: x => { const k = kd(x.dataset), n = Number(x.dataset.sira), d = x.value === "" ? null : DUNYA[Number(x.value)]; if (d) k.sehirler[n] = { ad: d[0], z: d[1] }; else k.sehirler.splice(n, 1); k.sehirler = k.sehirler.filter(Boolean); kutuDeg(); ciz(); }, k_il: x => { const k = kd(x.dataset), il = ILLER.find(i => i[0] === x.value); k.sehir = il[0]; k.enlem = il[1]; k.boylam = il[2]; kutuDeg(); ciz(); }, o_yil: x => { kd(x.dataset).liste[Number(x.dataset.sira)].heryil = x.checked; kutuDeg(); onizle(); }
};
const EK_GIRDI = {
  l_gir: x => { K.kilit[x.dataset.ad] = x.value; kaydet(); resimKoy($("#kon"), kilitU()); }, b_isik: x => { K.basucu.isik = Number(x.value); $("#b_isik_o").textContent = yuzde(x.value); kaydet(); resimKoy($("#bon"), basucuU(640, 360)); }, d_albkr: x => { K.duvar.album.karart = Number(x.value); $("#d_albkr_o").textContent = yuzde(x.value); duvarDeg(); onizle(); },
  o_gir: x => { const o = kd(x.dataset).liste[Number(x.dataset.sira)], a = x.dataset.ad; if (a === "gun" && !tarihOlur(x.value)) return; o[a] = x.value; kutuDeg(); onizle(); }
};
/** Yeni kutu türlerinin kendine özgü ayarları. */
function ekKutuS(k, d, g, c) {
  const i = `data-n="${k.i}"`, metin = (ad, yer) => `<label class="alan"><span>${ad}</span><textarea id="k_metin" maxlength="400" rows="4" data-g="k_gir" ${i} data-ad="metin" placeholder="${yer}">${kac(k.metin)}</textarea></label>`;
  switch (k.t) {
    case "liste": return `<h2 class="bs">Günler</h2>${k.liste.map((o, n) => `<div class="kart olay">${alan("o_ad" + n, "Adı", o.ad, `maxlength="40" placeholder="Örnek: Düğün" data-g="o_gir" ${i} data-sira="${n}" data-ad="ad"`)}${alan("o_gun" + n, "Tarih", o.gun, `type="date" min="1900-01-01" max="2200-12-31" data-g="o_gir" ${i} data-sira="${n}" data-ad="gun"`)}<div class="olalt">${anahtar("o_yil" + n, "Her yıl", "", o.heryil).replace("id=", `data-d="o_yil" ${i} data-sira="${n}" id=`)}<button class="iki uyari" data-a="lsil" data-v="${k.i}" data-n="${n}">Çıkar</button></div></div>`).join("")}${gunlerS(k)}<button class="iki genis" data-a="lekle" data-v="${k.i}">Gün ekle</button><p class="not">En yakın gün en üstte durur. Geçen günler kendiliğinden kalkar.</p>`;
    case "dunya": return `<h2 class="bs">Şehirler</h2><div class="grp">${[0, 1, 2, 3].filter(n => n <= k.sehirler.length).map(n => { const s = k.sehirler[n]; return secim("k_ds" + n, (n + 1) + ". şehir", "", (n || !s ? [["", "Yok"]] : []).concat(DUNYA.map((x, j) => [j, x[0]])), s ? DUNYA.findIndex(x => x[0] === s.ad) : "").replace("<select id=", `<select data-d="k_dsec" ${i} data-sira="${n}" id=`); }).join("")}${d(anahtar("k_tarih", "Günü de göster", "Örnek: Sal 07:30", k.tarih), "tarih")}</div>`;
    case "not": return metin("Not", "Örnek: Ekmek, süt al") + c("hiza", [["sol", "Sola"], ["orta", "Ortaya"], ["sag", "Sağa"]]);
    case "alinti": return `<h2 class="bs">Söz</h2>${c("kaynak", [["hazir", "Her gün bir atasözü"], ["kendi", "Kendi sözüm"]])}${k.kaynak === "kendi" ? metin("Söz", "Sevdiğin bir söz") + g(alan("k_yazan", "Kimin sözü (istersen)", k.yazan, 'maxlength="60"'), "yazan") : ""}${c("hiza", [["sol", "Sola"], ["orta", "Ortaya"], ["sag", "Sağa"]])}`;
    case "gunes": return `<h2 class="bs">Şehir</h2><div class="grp">${secim("k_il", "Şehir", "Saatler telefonda hesaplanır, internet gerekmez", ILLER.map(x => [x[0], x[0]]), k.sehir).replace("<select id=", `<select data-d="k_il" ${i} id=`)}</div>`;
    case "yil": return `<h2 class="bs">Görünüş</h2>${c("stil", [["cubuk", "Çubuk"], ["halka", "Halka"], ["nokta", "Noktalar"]])}`;
    default: return "";
  }
}
