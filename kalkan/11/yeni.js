"use strict";
/* Tatlı Kalkan — arayüz 6: uygulamalara göre kayıt, geçici izin, kural aktarma, hazır profiller, haftalık özet, tanıtım.
   uyg.js'ten önce yüklenir. Uygulamanın 1.5 sürümünü isteyen yerler KOPRU >= 4 ile ayrılır; 1.4'te gizlenir. */
const YENI = () => KOPRU >= 4;

// ---- geçici izin ("15 dakika izin ver") --------------------------------------------------------------------------------------------------
/** durum().gecici = "u:<paket>=<bitiş>;a:<adres>=<bitiş>;" → [{k, u, ad, son}] yalnız süresi dolmamışlar */
function geciciL(m, simdi) { return String(m || "").split(";").map(x => { const i = x.lastIndexOf("="); return i > 2 && /^[ua]:/.test(x) ? { k: x.slice(0, i), u: x[0] === "u", ad: x.slice(2, i), son: Number(x.slice(i + 1)) } : null; }).filter(x => x && x.son > (simdi || Date.now())); }
const kalanYaz = (z, simdi) => { const dk = Math.max(1, Math.ceil((z - (simdi || Date.now())) / 6e4)); return dk < 60 ? dk + " dk" : Math.floor(dk / 60) + " sa" + (dk % 60 ? " " + dk % 60 + " dk" : ""); };
const geciciKart = d => { const l = geciciL(d.gecici); return l.length ? `<div class="ikz gck"><b>Geçici izin var</b>${l.map(x => `<div><span>${kac(x.u ? uygAd(x.ad) : x.ad)} · ${kalanYaz(x.son)} kaldı</span><button class="bag" data-a="gecbit" data-v="${kac(x.k)}">Bitir</button></div>`).join("")}<p>Süre dolunca kendiliğinden yeniden engellenir.</p></div>` : ""; };
const gecSat = (k, ad) => YENI() ? satir("gecsor", "saat", ad, "Süre dolunca kendiliğinden yeniden engellenir", `data-v="${kac(k)}"`) : "";

// ---- kayıt: neden, uygulamalara göre -----------------------------------------------------------------------------------------------------
/** Kayıt satırındaki neden kodu ve takma adın hedefi → okunur yazı. */
function nedenTam(n, hedef) { if (!n) return ""; if (n[0] === "c") return "Arkasına gizlenen takipçi" + (hedef ? " (" + hedef + ")" : "") + ": " + nedenYaz(n.slice(1)); return nedenYaz(n); }
/** son(): [[an, adres, engel, paket, neden, hedef], …] → uygulamalara göre: [{p, n, e, z}] engellenen sayısına göre sıralı */
function uygGrup(l) { const g = {}; for (const x of l) { const p = x[3] || ""; const o = g[p] = g[p] || { p, n: 0, e: 0, z: 0 }; o.n++; if (x[2]) o.e++; if (x[0] > o.z) o.z = x[0]; } return Object.keys(g).map(k => g[k]).sort((a, b) => b.e - a.e || b.n - a.n); }
/** Bir uygulamanın adresleri: [{a, n, e, z, ne, h}] engellenenler önce, sonra sayıya göre */
function adresGrup(l, pk) { const g = {}; for (const x of l) { if ((x[3] || "") !== pk) continue; const o = g[x[1]] = g[x[1]] || { a: x[1], n: 0, e: 0, z: 0, ne: "", h: "" }; o.n++; if (x[2]) { o.e++; if (!o.ne) { o.ne = x[4] || ""; o.h = x[5] || ""; } } if (x[0] > o.z) o.z = x[0]; } return Object.keys(g).map(k => g[k]).sort((a, b) => (b.e > 0) - (a.e > 0) || b.n - a.n); }
const saklaYaz = k => k.gunluk === false ? "Kayıt tutulmuyor." : !YENI() || !k.sakla ? "Kayıt yalnız telefonun belleğinde durur, telefon kapanınca silinir." : "Kayıt bu telefonda " + k.sakla + " gün saklanır, sonra kendiliğinden silinir. Hiçbir yere gönderilmez.";
const uygkS = { ciz: p => {
  if (K.k.gunluk === false) return ust("Uygulamalara göre") + bos("liste", "Kayıt tutulmuyor", "Ayarlar'dan “Son istekleri göster”i açabilirsin.");
  const l = cozJ(yerel("son"), []);
  if (!p.u && p.u !== "") { const g = uygGrup(l).filter(x => !S.uara || sade(uygAd(x.p) || "bilinmeyen").includes(S.uara)); return `${ust("Uygulamalara göre", yuv("yenile", "yenile", "Yenile"))}<label class="ara">${ik("ara")}<input id="f_uara" type="search" placeholder="Uygulama ara" value="${kac(S.uara || "")}"></label>${g.length ? `<div class="grp">${g.map(x => `<button class="krt" data-a="uygksec" data-v="${kac(x.p)}">${simge(x.p)}<span><b>${kac(uygAd(x.p) || "Bilinmeyen uygulama")}</b><small>${x.n} istek · son ${saatYaz(x.z)}</small></span><em class="${x.e ? "e" : ""}">${x.e ? x.e + " engellendi" : "engel yok"}</em></button>`).join("")}</div><p class="not">${kac(saklaYaz(K.k))}</p>` : bos("liste", S.uara ? "Bulunamadı" : "Henüz istek yok", S.uara ? "" : "Kalkan açıkken uygulamaların bağlandığı adresler burada toplanır.")}`; }
  const f = S.uf || "e", hepsi = adresGrup(l, p.u), a = hepsi.filter(x => f === "h" || (x.e > 0) === (f === "e")).filter(x => !S.aara || x.a.includes(S.aara)), ad = uygAd(p.u) || "Bilinmeyen uygulama", gercek = p.u && p.u !== "android", gec = geciciL(durum().gecici).find(x => x.u && x.ad === p.u);
  return `${ust(ad, yuv("yenile", "yenile", "Yenile"))}<p class="not">Kayıtta ${hepsi.reduce((t, x) => t + x.n, 0)} istek var, ${hepsi.reduce((t, x) => t + x.e, 0)} tanesi engellendi.</p>${gercek ? `<div class="grp">${gec ? `<div class="sat sbt"><span><b>Geçici izin verildi</b><small>${kalanYaz(gec.son)} kaldı</small></span><button class="bag" data-a="gecbit" data-v="${kac(gec.k)}">Bitir</button></div>` : gecSat("u:" + p.u, "Bu uygulamaya bir süre izin ver")}${satir("haricsor", "uyg", K.k.haric.includes(p.u) ? "Kalkanın dışında" : "Kalkanın dışında tut", K.k.haric.includes(p.u) ? "Reklamları görünür. Geri almak için dokun" : "Bu uygulama hiç süzülmez", `data-v="${kac(p.u)}"`)}</div>` : ""}
  ${bolme("uf", [["e", "Engellenen"], ["g", "Geçen"], ["h", "Hepsi"]], f)}<label class="ara">${ik("ara")}<input id="f_aara" type="search" placeholder="Adres ara" value="${kac(S.aara || "")}"></label>
  ${a.length ? `<div class="grp">${a.slice(0, 150).map(x => { const iz = kapsar(K.k.izin, x.a), en = kapsar(K.k.engel, x.a), saatli = x.ne === "p" || x.ne === "k"; return `<div class="krt adr"><button data-a="istekad" data-v="${kac(x.a)}" data-p="${kac(p.u)}" data-n="${kac(x.ne)}" data-h="${kac(x.h)}"><b>${kac(x.a)}</b><small>${iz ? "İzin verdin" : en ? "Sen engelledin" : x.e ? kac(nedenTam(x.ne, x.h)) : "Geçti"} · ${x.n} kez · ${saatYaz(x.z)}</small></button>${saatli && !iz && !en ? "" : `<button class="bag" data-a="uygkur" data-k="${iz ? "izinsil" : en ? "engelsil" : x.e ? "izin" : "engel"}" data-v="${kac(iz || en || x.a)}">${iz || en ? "Geri al" : x.e ? "İzin ver" : "Engelle"}</button>`}</div>`; }).join("")}</div>${a.length > 150 ? '<p class="not">İlk 150 adres gösteriliyor; aradığını bulmak için arama kutusunu kullan.</p>' : ""}` : `<p class="not">${S.aara ? "Aradığın adres bulunamadı." : f === "e" ? "Bu uygulamanın engellenen isteği yok." : "Gösterilecek istek yok."}</p>`}
  <p class="not">İzin verdikten sonra uygulamayı kapatıp yeniden aç. ${kac(saklaYaz(K.k))}</p>`; }, kapandi() { S.aara = ""; S.uf = "e"; } };

// ---- kuralları dışarı ver, içeri al --------------------------------------------------------------------------------------------------------
/** Kurallar düz yazı olarak: engel satırı "ornek.com", izin satırı "@@ornek.com". */
function kuralYaz(k) { return ["# Tatlı Kalkan kuralları", "# Engellenenler"].concat(k.engel.slice().sort(), ["# İzin verilenler (başında @@)"], k.izin.slice().sort().map(x => "@@" + x)).join("\n") + "\n"; }
/**
 * Yapıştırılan yazıyı kurallara çevirir. Anlaşılan biçimler: "ornek.com", "@@ornek.com" (izin), "0.0.0.0 ornek.com", "||ornek.com^",
 * "@@||ornek.com^", yıldızlı desen. "#" ve "!" ile başlayan satırlar açıklamadır. duz: "@@"sız satırlar nereye ("engel" | "izin").
 */
function kuralOku(m, duz) {
  const y = { engel: [], izin: [], atlanan: 0 };
  for (let s of String(m || "").split(/\r?\n/).slice(0, 5000)) {
    s = s.replace(/\s+#.*$/, "").trim(); if (!s || s[0] === "#" || s[0] === "!") continue; let k = duz === "izin" ? "izin" : "engel";
    if (s.startsWith("@@")) { k = "izin"; s = s.slice(2); } s = s.replace(/^(0\.0\.0\.0|127\.0\.0\.1)\s+/, "").replace(/^\|\|/, "").replace(/\^.*$/, "");
    const a = /\s/.test(s) ? "" : kuralAdi(s); if (!a || a === "localhost") { y.atlanan++; continue; } if (!y[k].includes(a)) y[k].push(a);
  }
  y.izin = y.izin.filter(x => !y.engel.includes(x)); return y;
}
/** Okunan kuralları eldekilere katar (yeni gelen, öbür listedeki aynı kuralın yerine geçer). Dönen: eklenen sayısı. */
function kuralKat(k, y) { let n = 0; for (const t of ["engel", "izin"]) { const o = t === "engel" ? "izin" : "engel"; for (const a of y[t]) { if (k[t].length >= 500 && !k[t].includes(a)) continue; k[o] = k[o].filter(x => x !== a); if (!k[t].includes(a)) { k[t].push(a); n++; } } } return n; }
const iceP = () => `<h2>Kuralları içeri al</h2><p class="not">Her satıra bir adres yaz ya da başka bir yerden kopyaladığın listeyi yapıştır. Başında “@@” olan satır izin sayılır.</p><label class="alan"><span>Adresler</span><textarea id="f_ice" rows="6" autocapitalize="none" spellcheck="false" placeholder="ornek.com&#10;@@izinli.com">${kac(S.ice || "")}</textarea></label>${bolme("icek", [["engel", "Engellensin"], ["izin", "İzin verilsin"]], S.icek || "engel")}<button class="iki genis" data-a="icepano">Panodakini yapıştır</button><button class="ana genis" data-a="iceal">İçeri al</button><button class="bag tek" data-a="kapat">Vazgeç</button>`;
const kurAktar = () => `<div class="cift akt"><button class="iki" data-a="kurice">İçeri al</button><button class="iki" data-a="kurdisa">Dışarı ver</button></div>`;

// ---- hazır profiller -----------------------------------------------------------------------------------------------------------------------
const PROFIL = [
  ["sade", "Yalnız reklam", "Reklamlar, dolandırıcı ve virüslü siteler kesilir. Başka hiçbir şeye dokunulmaz.", { seviye: 1, kotu: true, sahte: true, yetiskin: false, kumar: false, sosyal: false, aile: false, guvenli: false }],
  ["guclu", "Reklam ve takip", "Takip adresleri de kesilir. Arada bir uygulama ya da site bozulabilir.", { seviye: 2, kotu: true, sahte: true, yetiskin: false, kumar: false, sosyal: false, aile: false, guvenli: false }],
  ["genc", "Genç (13–17 yaş)", "Yetişkin siteleri, kumar ve bahis kapalı; aramalarda uygunsuz sonuçlar gizli. Sosyal medya açık.", { seviye: 1, kotu: true, sahte: true, yetiskin: true, kumar: true, sosyal: false, aile: true, guvenli: true }],
  ["cocuk", "Çocuk (12 yaş ve altı)", "Gençtekilerin hepsi, üstüne sosyal medya da kapalı. WhatsApp ve YouTube çalışır.", { seviye: 1, kotu: true, sahte: true, yetiskin: true, kumar: true, sosyal: true, aile: true, guvenli: true }]
];
const profilUyar = (k, v) => Object.keys(v).every(a => k[a] === v[a]);
const profilAd = k => { const p = PROFIL.find(x => profilUyar(k, x[3])); return p ? p[1] : "Kendi ayarın"; };
const profilS = { ciz: () => `${ust("Hazır profiller")}<p class="not">Telefonu kim kullanıyorsa ona uygun olanı seç; listeler ve korumalar bir kalemde ayarlanır. Sonra Ayarlar'dan tek tek değiştirebilirsin.</p><div class="grp">${PROFIL.map(x => { const s = profilUyar(K.k, x[3]); return `<button class="sat prf ${s ? "sec" : ""}" data-a="profilsec" data-v="${x[0]}" aria-pressed="${s}"><span><b>${kac(x[1])}</b><small>${kac(x[2])}</small></span>${s ? ik("tamam") : ""}</button>`; }).join("")}</div><p class="not">Çocuk ve genç profilinde adres soruları Cloudflare'ın aile sunucusuna gider. Hiçbir süzgeç her şeyi yakalayamaz; yeni açılan bir site listeye girene kadar geçebilir.</p><div class="grp">${satir("pinac", "kilit", "Şifre kilidi", K.k.pin ? "Açık" : "Çocuk kalkanı kapatamasın, ayarı değiştiremesin")}${satir("sayfa", "saat", "Saatli engel", "Ödev saati, gece interneti", 'data-v="prog"')}</div>` };

// ---- haftalık özet --------------------------------------------------------------------------------------------------------------------------
/** Son 7 gün (bugün dahil) ve ondan önceki 7 gün. gunDizi (rapor.js) ile aynı gün hesabı. */
function haftaOzet(g, simdi) {
  const l = gunDizi(g, 14, simdi), bu = l.slice(7), on = l.slice(0, 7), t = (a, k) => a.reduce((s, x) => s + x[k], 0), en = bu.slice().sort((a, b) => b.e - a.e)[0], doluOn = on.filter(x => x.i > 0).length;
  return { gun: bu, e: t(bu, "e"), i: t(bu, "i"), oe: t(on, "e"), oran: t(bu, "i") ? Math.round(t(bu, "e") / t(bu, "i") * 100) : 0, en: en && en.e ? en : null, fark: doluOn >= 5 && t(on, "e") ? Math.round((t(bu, "e") / t(on, "e") - 1) * 100) : null };
}
const haftaMetin = o => `Tatlı Kalkan son 7 günde ${sayi(o.e, 0)} reklam ve takip isteğini durdurdu (bütün isteklerin %${o.oran}'${ekiYuz(o.oran)}).`;
const haftaS = { ciz: () => {
  const s = sayac(), o = haftaOzet(s.g, Date.now()), en = Math.max(1, ...o.gun.map(x => x.e)), bas = ust("Haftalık özet", o.e ? yuv("haftapay", "paylas", "Özeti paylaş") : ""), bild = YENI() ? `<div class="grp">${anahtar("a_haftalik", "Pazartesi günleri bildirim gönder", "Geçen haftanın sayıları tek bildirimle gelir", K.k.haftalik)}${K.k.haftalik ? satir("ozetdene", "bilgi", "Bildirimi şimdi dene", "") : ""}</div>` : "";
  if (!o.i) return bas + bos("grafik", "Henüz özet yok", "Kalkan birkaç gün açık kalınca burası dolar.") + bild + `<div class="grp">${oneriSat()}</div>`;
  const enl = (t, ad) => { const m = Object.keys(s[t]).map(k => [k, s[t][k]]).sort((a, b) => b[1] - a[1]).slice(0, 3); return m.length ? `<h2 class="bs">${ad}</h2><div class="grp">${m.map(x => `<div class="krt">${t === "u" ? simge(x[0]) : ""}<span><b>${kac(t === "u" ? uygAd(x[0]) : x[0])}</b></span><em class="n">${kisaSayi(x[1])}</em></div>`).join("")}</div>` : ""; };
  return `${bas}<div class="buy"><div><small>Bu hafta engellenen</small><b>${kisaSayi(o.e)}</b><small>${kisaSayi(o.i)} isteğin %${o.oran}'${ekiYuz(o.oran)}</small></div><div><small>Önceki hafta</small><b>${kisaSayi(o.oe)}</b><small>${o.fark == null ? "karşılaştırma için erken" : o.fark === 0 ? "aynı" : "%" + Math.abs(o.fark) + (o.fark > 0 ? " arttı" : " azaldı")}</small></div></div>
  <div class="kart"><b>Gün gün</b><div class="grf">${o.gun.map((x, i) => `<div class="${i === 6 ? "bu" : ""}"><small>${x.e ? kisaSayi(x.e) : ""}</small><i style="height:${(x.e / en * 72).toFixed(1)}%"></i><small>${i === 6 ? "Bugün" : new Date(x.t).toLocaleDateString("tr-TR", { weekday: "short" })}</small></div>`).join("")}</div></div>
  <div class="grp">${oneriSat()}</div>${o.en ? `<p class="not">En yoğun gün ${new Date(o.en.t).toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })}: ${sayi(o.en.e, 0)} istek durduruldu.</p>` : ""}${bild}${enl("u", "En çok engellenen uygulamalar")}${enl("a", "En çok engellenen adresler")}
  <p class="not">Uygulama ve adres sıralaması sayaçların başından beridir. Bir reklam birkaç istek yapabilir; sayı, görmediğin reklam sayısı değil, durdurulan istek sayısıdır.</p><div class="grp">${satir("sayfa", "grafik", "Son 30 gün", "Günlük sayılar", 'data-v="rapor"')}</div>`; } };

// ---- tanıtım: ilk açılışta, sonra Ayarlar'dan ---------------------------------------------------------------------------------------------
const TANIT = [
  ["Tatlı Kalkan ne yapar?", "Uygulamalar ve siteler reklam göstermek için reklam şirketlerinin adreslerine bağlanır. Kalkan bu adresleri tanır ve “böyle bir adres yok” der; reklam hiç yüklenmez, internet paketin de boşa gitmez.", "Sayfaların ve yazışmaların içine bakmaz, şifrelerini görmez. Yalnız “bu uygulama hangi adrese bağlanmak istiyor” sorusuna bakar."],
  ["Telefon bir izin soracak", "Android bu işi yalnız “VPN” adıyla yaptırır; o yüzden “VPN bağlantı isteği” diye sorar. Kalkan gerçek bir VPN gibi internetini başka yere taşımaz: süzme işi bu telefonun içinde olur.", "Kalkan açıkken ekranın üstünde küçük bir anahtar simgesi durur. Bu, kalkanın çalıştığını gösterir; kaygılanacak bir şey değildir."],
  ["Her şeyi engelleyemez", "YouTube, Instagram, Facebook ve TikTok'un kendi içindeki reklamlar kesilemez: reklam, videoyla aynı yerden gelir.", "Başka bir VPN ile aynı anda çalışmaz; biri açılınca öbürü kapanır. Telefonun “Özel DNS” ayarı açıksa kalkan istekleri göremez, ana ekranda uyarır."],
  ["Bir şey bozulursa", "Bir uygulama ya da site açılmazsa İstekler'de hangi adresinin engellendiğini görür, tek dokunuşla izin verirsin. İstersen o uygulamaya 15 dakikalığına izin verip deneyebilirsin.", "Girdiğin adreslerin kaydı yalnız bu telefonda durur, hiçbir yere gönderilmez; istediğin an silebilirsin."]
];
function tanit(i) {
  i = Math.max(0, Math.min(TANIT.length - 1, Number(i) || 0)); const x = TANIT[i], son = i === TANIT.length - 1, d = durum(); if (!K.tanit) { K.tanit = true; kaydet(); ciz(); }
  pencere("tanit", `<div class="tnt"><div class="tnn" aria-hidden="true">${TANIT.map((_, k) => `<i class="${k === i ? "sec" : ""}"></i>`).join("")}</div><h2>${kac(x[0])}</h2><p class="not">${kac(x[1])}</p><p class="not">${kac(x[2])}</p></div>${son ? (d.acik ? `<button class="ana genis" data-a="kapat">Tamam</button>` : `<button class="ana genis" data-a="${d.izin || d.baskaVpn ? "ac" : "vpnver"}">Kalkanı aç</button><button class="bag tek" data-a="kapat">Sonra</button>`) : `<button class="ana genis" data-a="tanit" data-v="${i + 1}">Devam</button><button class="bag tek" data-a="kapat">Atla</button>`}`);
}
const tanitKart = () => !K.tanit && !K.tanitKapali ? `<div class="kart tnk"><b>İlk kez mi açıyorsun?</b><p class="not">Kalkan nasıl çalışır, üstte çıkan anahtar simgesi nedir, neyi engelleyemez: dört kısa adımda.</p><div class="cift"><button class="iki" data-a="tanitkapat">Gerek yok</button><button class="ana" data-a="tanit" data-v="0">Göster</button></div></div>` : "";

const YENI_EYLEM = {
  tanit: d => tanit(d.v), tanitkapat: () => { K.tanitKapali = true; kaydet(); ciz(); },
  gecsor: d => pencere("gec", `<h2>Ne kadar izin verilsin?</h2><p class="not">${d.v[0] === "u" ? kac(uygAd(d.v.slice(2))) + " bu sürede reklam listelerine takılmadan bağlanır." : kac(d.v.slice(2)) + " ve altındaki adresler bu sürede engellenmez."} Saatli engel ve kesilen internet sürer.</p><div class="grp">${[[15, "15 dakika"], [60, "1 saat"], [240, "4 saat"]].map(x => satir("gecver", "saat", x[1], "", `data-k="${kac(d.v)}" data-v="${x[0]}"`)).join("")}</div><button class="bag tek" data-a="kapat">Vazgeç</button>`),
  gecver: d => { pencereKapat(); if (!YENI()) { serit("Bunun için uygulamanın yeni sürümü gerekiyor"); return; } yerel("geciciIzin", d.k, Number(d.v)); serit((d.k[0] === "u" ? uygAd(d.k.slice(2)) : d.k.slice(2)) + " için " + (d.v < 60 ? d.v + " dakika" : d.v / 60 + " saat") + " izin verildi" + (durum().acik ? "" : ". Kalkan açılınca geçerli olur")); ciz(); },
  gecbit: d => { yerel("geciciIzin", d.v, 0); serit("Geçici izin bitti"); ciz(); },
  uygksec: d => sayfaAc("uygk", { u: d.v }), uf: d => { S.uf = d.v; ciz(); },
  uygkur: d => { const sil = d.k === "izinsil" || d.k === "engelsil", k = d.k.replace("sil", ""); if (sil) { K.k[k] = K.k[k].filter(x => x !== d.v); uygula(); serit("Geri alındı"); } else { if (K.k[k].length >= 500 && !K.k[k].includes(d.v)) { serit("En çok 500 kural olur"); return; } const o = kSakla(["izin", "engel"]); kural(k, d.v); geriSerit(d.v + (k === "izin" ? " artık geçecek" : " engellendi"), o); } ciz(); },
  kayitsil: () => sor("Kayıt silinsin mi?", "Sil", () => { yerel("sonSil"); S.sonM = ""; ciz(); serit("Kayıt silindi"); }, "İstekler listesi boşalır. Engelleme sürer; sayaçlar ve grafikler silinmez."),
  kurdisa: () => { if (!K.k.izin.length && !K.k.engel.length) { serit("Dışarı verilecek kural yok"); return; } pencere("disa", `<h2>Kuralları dışarı ver</h2><p class="not">${K.k.engel.length} engel, ${K.k.izin.length} izin kuralı düz yazı olarak verilir. Başka bir telefonda “İçeri al” ile yükleyebilirsin.</p><div class="grp">${satir("disapay", "paylas", "Paylaş", "WhatsApp, e-posta, notlar")}${satir("disadosya", "indir", "İndirilenler'e kaydet", "kalkan-kurallar.txt")}${satir("disakop", "kopya", "Kopyala", "")}</div><button class="bag tek" data-a="kapat">Kapat</button>`); },
  disapay: () => { pencereKapat(); yerel("paylas", kuralYaz(K.k)); }, disakop: () => { pencereKapat(); yerel("kopyala", kuralYaz(K.k)); serit("Kopyalandı"); },
  disadosya: () => { pencereKapat(); serit(yerel("disari", "kalkan-kurallar.txt", "text/plain", kuralYaz(K.k)) === false ? "Kaydedilemedi" : "İndirilenler'e kaydedildi"); },
  kurice: () => { S.ice = ""; S.icek = "engel"; pencere("ice", iceP()); }, icek: d => { S.icek = d.v; const t = $("#f_ice"); if (t) S.ice = t.value; pencere("ice", iceP()); },
  icepano: () => { const m = yerel("panoOku") || ""; if (!m) { serit("Panoda yazı yok"); return; } S.ice = m.slice(0, 200000); pencere("ice", iceP()); },
  iceal: () => { const t = $("#f_ice"); if (t) S.ice = t.value; const y = kuralOku(S.ice, S.icek || "engel"); if (!y.engel.length && !y.izin.length) { serit(y.atlanan ? "Hiçbir satır adres gibi değil" : "Önce adresleri yaz ya da yapıştır"); return; } const n = kuralKat(K.k, y); S.ice = ""; uygula(); pencereKapat(); ciz(); serit(n + " kural eklendi" + (y.atlanan ? ", " + y.atlanan + " satır anlaşılamadı" : "")); },
  profilsec: d => { const p = PROFIL.find(x => x[0] === d.v); if (!p) return; const o = kSakla(Object.keys(p[3])); Object.assign(K.k, p[3]); uygula(true, true); ciz(); if ((d.v === "cocuk" || d.v === "genc") && !K.k.pin) pencere("prfpin", `<h2>${kac(p[1])} profili açıldı</h2><p class="not">Listeler birazdan iner. Çocuğun kalkanı kapatamaması ve bu ayarı değiştirememesi için bir şifre koymanı öneririz.</p><button class="ana genis" data-a="pinac">Şifre koy</button><button class="bag tek" data-a="kapat">Şimdi değil</button>`); else geriSerit(p[1] + " profili açıldı", o, true, true); },
  haftapay: () => yerel("paylas", haftaMetin(haftaOzet(sayac().g, Date.now()))), ozetdene: () => { yerel("ozetGoster"); serit("Bildirim gönderildi. Gelmediyse bildirim iznini aç ya da henüz sayı yok"); },
  kutuekle: () => { if (YENI() && yerel("kutuEkle") === true) { serit("Telefonun açtığı pencerede “Ekle”ye dokun"); return; } pencere("kutu", `<h2>Ana ekrana kutu ekle</h2><p class="not">Ana ekranda boş bir yere uzun bas, “Widget'lar” (Araçlar) bölümünü aç, Tatlı Kalkan'ı bulup ana ekrana sürükle.</p><p class="not">Kutuda kalkanın açık olup olmadığı, bugün kaç isteğin engellendiği ve tek düğme durur.${YENI() ? "" : " Kutu, uygulamanın 1.5 sürümüyle gelir."}</p><button class="ana genis" data-a="kapat">Tamam</button>`); }
};
const YENI_DEGIS = {
  a_takma: x => { K.k.takma = x.checked; uygula(); }, a_sakla: x => { K.k.sakla = Number(x.value) || 0; uygula(); ciz(); },
  a_haftalik: x => { K.k.haftalik = x.checked; uygula(); ciz(); if (x.checked && yerel("izinVar", "bildirim") === false) izin("bildirim", v => serit(v ? "Bildirim açıldı" : "Bildirim izni verilmedi; özet gelmez")); }
};
const YENI_GIRDI = { f_uara: x => { S.uara = sade(x.value); ciz(); }, f_aara: x => { S.aara = sade(x.value); ciz(); }, f_ice: x => { S.ice = x.value; } };
