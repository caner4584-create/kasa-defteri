"use strict";
/* Tablet düzeni (arayüz 20): solda uygulama çubuğu, ortada harita, yanda seçilen kartlar; tam ekran uygulama sayfası, yan yana açma, iki sütunlu sayfalar,
   yolcu kipi, boş ekran saati. Telefon düzeni değişmez: buradaki her şey TAB açıkken çalışır, görünümü tablet.css'te "tab" sınıfının altındadır.
   Radar ve hız sınırı kartı radar.js'in RAD nesnesini çizer. */
let TAB = false;
const DZ = { w: 0, h: 0, yat: true }, DOK = { z: Date.now(), yut: false }, KH = {}, KAYD = {}, SRJ = { var: false }, BSA = { z: 0, n: 0 }, PANL = { l: [] };
/** Cihazın donanımı (köprü 8): {tel, gps, ince}. Eski APK'da boş kalır, o zaman hiçbir şey gizlenmez. */
let CHZ = {}; const cihazOku = () => { const c = cozJ(yerel("cihaz"), {}); CHZ = c && typeof c === "object" && !Array.isArray(c) ? c : {}; };
const telVar = () => !(TAB && CHZ.tel === false), yanVar = () => yerelVar("uygYan");

/** "Telefon" geçen kısa uyarılar tablette "tablet" der. */
const cz = m => TAB ? m.replace(/Telefon(un|u|da)/g, (x, e) => "Tablet" + ({ un: "in", u: "i", da: "te" })[e]).replace(/telefon(un|u|da)/g, (x, e) => "tablet" + ({ un: "in", u: "i", da: "te" })[e]) : m;

// ---- düzen: otomatik, telefon, tablet ----------------------------------------------------------------------------------------
/** Pencerenin ölçüsü. Klavye açılınca ekran kısalır; düzen o yüzden değişmesin diye yazarken eski yükseklik sayılır. */
function duzenOlc() { const w = window.innerWidth; let h = window.innerHeight; if (yaziyor() && w === DZ.w) h = Math.max(h, DZ.h); DZ.w = w; DZ.h = h; DZ.yat = w > h; }
/** Düzeni uygular; ekranın yeniden çizilmesi gerekiyorsa true. */
function duzenKur() {
  duzenOlc(); const e = [TAB, document.documentElement.className].join(); TAB = K.duzen === "tab" || K.duzen !== "tel" && Math.min(DZ.w, DZ.h) >= 600;
  const s = document.documentElement.classList; s.toggle("tab", TAB); s.toggle("yat", TAB && DZ.yat); s.toggle("dik", TAB && !DZ.yat); s.toggle("dar", TAB && DZ.w < 600); s.toggle("kisa", TAB && DZ.h < 500); s.toggle("sik", TAB && DZ.w < 1180);
  if (!TAB) { S.yolcu = 0; S.tam = false; bosKapat(); } return e !== [TAB, document.documentElement.className].join();
}
function duzenDegis() { if (document.documentElement.classList.contains("pip")) return; if (duzenKur()) { tema(); ciz(); } else if (TAB) altCiz(); if (TAB && S.acik && S.acik.sigdir) S.acik.sigdir(); }
window.addEventListener("resize", () => { clearTimeout(DZ.t); DZ.t = setTimeout(duzenDegis, 220); });
// Ortak dosyadaki iki parça tablette başka çalışır: alt çubuğun yerine yandaki çubuk, geniş ekranda biraz büyük yazı.
const temelAlt = altCiz, temelTema = tema;
altCiz = function () { if (TAB) rayCiz(); else temelAlt(); };
tema = function () { temelTema(); if (TAB && Math.min(DZ.w, DZ.h) >= 720) document.documentElement.style.fontSize = 17.6 * (K.ayar.yazi || 1) + "px"; };
const DUZENL = [["oto", "Otomatik"], ["tel", "Telefon"], ["tab", "Tablet"]];
/* yalnız ilk ekranda sorulur; kişi başka sayfaya geçtiyse dokunuşunun önüne çıkmaz */
function duzenSor() {
  if (K.duzenSor) return; if (S.pencere || S.sekme !== "surus" || document.documentElement.classList.contains("pip")) { setTimeout(duzenSor, 1500); return; }
  const o = Math.min(DZ.w, DZ.h) >= 600 ? "tablet" : "telefon", k = (v, ad, alt, c) => `<button class="dzs" data-a="duzensec" data-v="${v}"><i class="${c}" aria-hidden="true"><u></u><u></u><u></u></i><span><b>${ad}</b><small>${alt}</small></span></button>`;
  pencere("duzen", `<h2>Ekran nasıl olsun?</h2><p class="not">Sonra Ayarlar → Ekran düzeni'nden değiştirirsin.</p>${k("oto", "Otomatik", "Ekranın boyuna göre seçilir. Bu ekran için: " + o, o === "tablet" ? "t" : "f")}${k("tel", "Telefon", "Tek sütun, büyük düğmeler", "f")}${k("tab", "Tablet", "Büyük harita, yanında senin seçtiğin kartlar", "t")}`, () => { K.duzenSor = 1; kay(); harIlkIzin(); });
}
function duzenSec(v) { K.duzen = v; K.duzenSor = 1; kay(); duzenKur(); tema(); yerel("tamEkran", !!(TAB && K.tb.cubuk)); if (S.pencere === "duzen") pencereKapat(); ciz(); if (v === "tab" && Math.min(window.innerWidth, window.innerHeight) < 500) serit("Bu ekran küçük, tablet düzeni sıkışabilir"); }

// ---- soldaki (dik ekranda alttaki) çubuk --------------------------------------------------------------------------------------
const rayB = (a, i, ad, v, sec) => `<button data-a="${a}" ${v ? `data-v="${v}"` : ""} class="${sec ? "sec" : ""}" ${sec ? 'aria-current="page"' : ""}>${ik(i)}<span>${ad}</span></button>`;
function rayH() {
  const u = ustAd(), ana = S.sekme === "surus" && !S.yol.length, sabit = telVar() ? 6 : 5, yer = Math.floor(((DZ.yat ? DZ.h : DZ.w) - 16) / 70) - sabit, l = hizliL(Math.max(0, Math.min(8, yer)));
  return rayB("ray", "direksiyon", "Sürüş", "", ana) + rayB("ray", "izgara", "Uygulama", "uygulamalar", u === "uygulamalar") + rayB("ray", "yon", "Yol tarifi", "yon", /^(yon|sonuc|rota|donus)$/.test(u))
    + `<div class="rayu">${l.map(p => `<button data-a="uygac" data-v="${kac(p)}" aria-label="${kac(uygAd(p))}"><img src="veri/ikon?p=${encodeURIComponent(p)}" alt=""></button>`).join("")}</div>`
    + (telVar() ? rayB("ray", "tel", "Telefon", "kisiler", u === "kisiler") : "") + rayB("ray", "ayar", "Ayarlar", "#ayar", S.sekme === "ayar") + `<button class="mk" data-a="konus" aria-label="Konuş">${ik("mik")}<span>Konuş</span></button>`;
}
function rayCiz() { const a = $("#alt"), h = rayH(); if (KH.ray !== h || !a.firstChild) { KH.ray = h; a.innerHTML = h; } a.setAttribute("aria-label", "Uygulama çubuğu"); }

// ---- iki sütunlu sayfalar -------------------------------------------------------------------------------------------------------
/** Tablette sol ve sağ sütun, telefonda sayfanın kendisi. o.sol / o.sag: sütunların içi; o.har: sağdaki haritaya sığdırılacak yerler ya da null (araç izlenir). */
function IKI(d, o) {
  const y = Object.assign({}, d, {
    ciz: p => { if (!TAB) return d.ciz(p); const s = (o.sol || d.ciz)(p), r = o.sag ? o.sag(p) : ""; return `<div class="ikis ${o.s || ""}${r ? "" : " tek"}"><section class="kyd" id="t_sol">${s}</section>${r ? `<section class="kyd${r.startsWith('<div id="t_pan"') ? " hrs" : ""}" id="t_sag">${r}</section>` : ""}</div>`; },
    acildi(p) { kayGeri(); if (d.acildi) d.acildi(p); if (TAB) y.sigdir(); }, yenilendi(p) { kayGeri(); if (d.yenilendi) d.yenilendi(p); if (TAB) y.sigdir(); },
    kapandi() { if (d.kapandi) d.kapandi(); if (o.har) { HAR.sig = null; HAR.serb = null; } }, sigdir() { if (o.har && $("#t_pan")) panSigdir(o.har()); }
  });
  Object.defineProperty(y, "tam", { enumerable: true, get: () => TAB || !!d.tam }); return y;
}
document.addEventListener("scroll", v => { const e = v.target; if (e.classList && e.classList.contains("kyd") && S.cizili) KAYD[S.cizili + "#" + e.id] = e.scrollTop; }, true);
/** Sütunların kaydırma yeri: sayfa yeni açıldıysa baştan, yeniden çizildiyse ya da geri dönüldüyse kaldığı yerden. */
function kayGeri() { const ad = S.cizili; $$(".kyd").forEach(e => { const k = ad + "#" + e.id; if (S.kay[ad] == null && KAYD[k] && S.kaydir !== ad) delete KAYD[k]; e.scrollTop = KAYD[k] || 0; }); S.kaydir = ad; }
const harPanH = () => HARVAR ? `<div id="t_pan">${haritaH({ hizsiz: true, bansiz: true })}</div>` : "";
/** Yan haritaya yerleri sığdırır. l: [{la, lo, t: yazı, c: sınıf}] ya da null (araç izlenir). */
function panSigdir(l) {
  const e = $("#t_har"); PANL.l = l || []; if (!e) return;
  if (l && l.length) { const k = [90, 180, -90, -180]; for (const n of l) { k[0] = Math.min(k[0], n.la); k[1] = Math.min(k[1], n.lo); k[2] = Math.max(k[2], n.la); k[3] = Math.max(k[3], n.lo); } const s = ROTA.sigdir(k, e.clientWidth, e.clientHeight, 70); s.z = Math.min(16, s.z); HAR.sig = Object.assign(s, { kal: true }); } else HAR.sig = null;
  haritaCiz();
}
window.harKat.push({ ciz(e, P, z, o) { const h = !$("#t_pan") ? "" : PANL.l.filter(n => !n.gizli).map(n => { const p = P(n.la, n.lo); return `<i class="tpin ${n.c || ""}" style="left:${p[0].toFixed(0)}px;top:${p[1].toFixed(0)}px;transform:translate(-50%,-100%) rotate(${(-o.aci).toFixed(1)}deg)">${kac(n.t)}</i>`; }).join(""); if (e.innerHTML !== h) e.innerHTML = h; } });
const benNokta = () => YER ? [{ la: YER.lat, lo: YER.lon, gizli: true }] : [];
const adimlar = (R, i, m, n) => R.a.slice(i, i + (n || 60)).map(x => `<div class="sat"><i class="rdo">${okH(ROTA.ok(x))}</i><span><b>${kac(ROTA.kisa(x))}</b>${ROTA.yolAd(x) ? `<small>${kac(ROTA.yolAd(x))}</small>` : ""}</span><i class="skm">${ROTA.mesafeYaz(Math.max(0, x.m - m))}</i></div>`).join("");
/** Yol önizlemesinin altında seçili yolun dönüşleri. */
const tabAdimH = o => { const x = o.durum === "tamam" && o.l[o.sec]; return x ? `<div class="grp rdl tadim">${adimlar(x.R, 0, 0)}</div>` : ""; };

// ---- radar ve hız sınırı (radar.js'in RAD nesnesi) ------------------------------------------------------------------------------------
const radarVar = () => typeof RAD !== "undefined" && !!RAD && (typeof radAcik !== "function" || radAcik());
/** Yuvarlak hız sınırı levhası. Tahminse kesik çerçevelidir: tabelayla karışmasın. */
const levhaH = (n, kayn, c) => `<span class="lvh ${kayn === "tahmin" ? "tah" : ""} ${c || ""}" role="img" aria-label="Hız sınırı ${n}${kayn === "tahmin" ? ", tahmini" : ""}">${n}</span>`;
const RADTUR = { sabit: "Radar", ortalama: "Ortalama hız bölgesi", isik: "Işıklı kavşak radarı", gecit: "Tren yolu geçidi" }, radUz = m => m >= 950 ? sayi(m / 1000, 1) + "\u00a0km" : Math.max(10, Math.round(m / 10) * 10) + "\u00a0m";
const asimMi = n => !!n && Date.now() - YERZ < 6000 && HIZ > n + 3;
/** Haritanın üstündeki levha ve sıradaki radarın uzaklığı. */
function limitH() {
  if (!radarVar() || RAD.veri !== "var" || gpsDurum() === "yok") return ""; const s = RAD.sonraki;
  return (RAD.limit ? levhaH(RAD.limit, RAD.limitKay, asimMi(RAD.limit) ? "ustu" : "") + (RAD.limitKay === "tahmin" ? "<small>tahmini</small>" : "") : "") + (s && s.m <= 2000 ? `<b class="hrad${s.m < 500 ? " yak" : ""}">${kac(RADTUR[s.tur] || "Radar")}<br>${radUz(s.m)}${s.hiz ? " · " + s.hiz : ""}</b>` : "");
}
function radKartH(b) {
  if (!radarVar()) return ""; const s = RAD.sonraki, k = RAD.koridor, bs = m => kartBos("radar", b ? "Radar ve hız sınırı" : "Radar", m);
  if (gpsDurum() === "yok") return bs("GPS yok, çalışmaz"); if (RAD.veri === "yukleniyor") return bs(YER ? "Veri yükleniyor" : "Yerin bekleniyor"); if (RAD.veri !== "var") return bs("Bu bölge için radar verisi yok");
  const alt = s ? `<b class="kbr${s.m < 500 ? " uyr" : ""}">${radUz(s.m)}</b><small>${kac(RADTUR[s.tur] || "Radar")}${s.hiz ? " · " + s.hiz : ""}</small>` : `<b class="ince">İleride kayıtlı radar yok</b>${(() => { const st = RH.st, d = st && st.R.rad; if (!d) return ""; const m = st.m || 0, n = d.sabit.filter(x => x.m > m); return n.length ? `<small>Yolda ${n.length} radar, ilki ${radUz(n[0].m - m)}</small>` : ""; })()}${b ? "<small>Kayıtlı olmayan radar olabilir</small>" : ""}`;
  return `<div class="krd${b ? " b" : ""}">${RAD.limit ? levhaH(RAD.limit, RAD.limitKay, asimMi(RAD.limit) ? "ustu" : "") : '<span class="lvh bos" role="img" aria-label="Hız sınırı bilinmiyor">–</span>'}<div>${b && RAD.yol ? `<small class="yad">${kac(RAD.yol)}</small>` : ""}${RAD.limit && RAD.limitKay === "tahmin" ? `<small>${b ? "Sınır tahmini" : "Tahmini"}</small>` : ""}${k ? `<b class="${k.hiz && k.ort > k.hiz ? "uyr" : ""}">Ortalaman ${Math.round(k.ort)}${k.hiz ? " / " + k.hiz : ""}</b>${k.one > 0 ? `<small>${k.one} ile git, düşsün</small>` : ""}` : ""}${alt}</div></div>`;
}
/** radar.js her değişiklikte çağırır. */
window.radGeldi = () => { const e = $("#t_hlim"), h = limitH(); if (e && e.innerHTML !== h) e.innerHTML = h; if (TAB) tabYaz(); };

// ---- kartlar -----------------------------------------------------------------------------------------------------------------------
const kartBos = (i, b, k) => `<div class="kbos">${ik(i)}<span><b>${kac(b)}</b><small>${kac(k)}</small></span></div>`, kBas = (i, ad) => `<small class="kbs">${ik(i)}${kac(ad)}</small>`;
const kDug = (a, i, ad, v) => `<button class="kdg" data-a="${a}" ${v != null ? `data-v="${kac(v)}"` : ""}>${ik(i)}<span>${kac(ad)}</span></button>`;
const uygDug = (p, ad) => `<button class="kuy" data-a="uygac" data-v="${kac(p)}" ${ad ? "" : `aria-label="${kac(uygAd(p))}"`}><img src="veri/ikon?p=${encodeURIComponent(p)}" alt="">${ad ? `<span>${kac(uygAd(p))}</span>` : ""}</button>`;
const MESU = ["com.whatsapp", "com.whatsapp.w4b", "org.telegram.messenger", "com.google.android.apps.messaging", "com.samsung.android.messaging", "org.thoughtcrime.securesms", "com.instagram.android"];
/** En çok açılanlar; yetmezse kendi seçtikleri. */
const sikL = n => { const s = K.uygSay, l = Object.keys(s).filter(p => s[p] > 1 && kuruluMu(p)).sort((a, b) => s[b] - s[a]); return l.concat(K.uyg.filter(p => kuruluMu(p) && !l.includes(p))).slice(0, n); };
let TMB = 0;
function tabMuzH() {
  if (MED.izin === false || !MED.genel) return calanH(); const c = MED.cal, kn = [["radyo", "nota", "Radyo"], ["podcastac", "ses", "Podcast"]], uy = [DIS.sp[0], DIS.ytm[0], DIS.yt[0]].filter(kuruluMu).slice(0, TMB > 1 ? 3 : 2);
  return `<div class="kmz${TMB ? " b" : ""}${TMB > 1 ? " o" : ""}"><div class="kmu"><span class="kp">${ik("nota")}</span><span><b>Müzik</b><small>${c ? "Çalıyor" : "Son dinlediğini sürdür"}</small></span></div><div class="kmd"><button data-a="med" data-v="onceki" aria-label="Önceki">${ik("onceki")}</button><button class="by" data-a="medgen" aria-label="${c ? "Duraklat" : "Çal"}">${ik(c ? "dur" : "cal")}</button><button data-a="med" data-v="sonraki" aria-label="Sonraki">${ik("sonraki")}</button></div>${TMB ? `<div class="kmk">${kn.map(x => kDug(x[0], x[1], x[2])).join("")}${uy.map(p => uygDug(p)).join("")}</div>` : ""}</div>`;
}
const gosH = b => `<div class="gost ${b ? "" : "kc"}">${b ? gosterge() : ""}<div class="hiz" data-a="sinirsec"><b id="t_hiz">–</b><small>km/sa</small><p id="t_yol"></p>${b ? '<p class="pus" id="t_pus"></p>' : ""}</div></div>`;
/** Geniş göstergenin altındaki satır. */
const gosAltH = () => { const sn = D.acik ? (Date.now() - D.bas) / 1000 : 0; return [["Yol", D.acik ? kmy(D.km || 0) : "–"], ["Süre", D.acik ? sure(sn) : "–"], ["Ortalama", sn > 60 ? Math.round((D.km || 0) / sn * 3600) + " km/sa" : "–"], ["Uyarı sınırı", K.sinir ? K.sinir + " km/sa" : "Kapalı"]].map(x => `<div><small>${x[0]}</small><b>${x[1]}</b></div>`).join(""); };
const gunBasi = () => new Date().setHours(0, 0, 0, 0);
const hedefL = () => K.yerler.slice(0, 4).map((y, i) => kDug("git", YT[y.tur], y.ad, i)).concat(K.yerler.length ? [] : [kDug("yerekle", "ev", "Evi ekle")], (K.son || []).slice(0, 2).map((x, i) => kDug("songit", "saatik", x.q, i)), [kDug("yakin", "pompa", "Benzinlik", "benzin istasyonu")]);
/** Kartlar. h(b): içi (b: büyük); canli: saniyede bir yeniden hesaplanır, değiştiyse yazılır; a: karta dokununca; var: bu cihazda gösterilebilir mi. */
const KRT = {
  yol: { ad: "Yol tarifi", ik: "yon", h: b => RH.st ? rotaSerH() + `<div class="ksr" data-k="siradaki">${KRT.siradaki.h()}</div>` : `<div id="t_alis">${alisH()}</div><button class="nere" data-a="yon">${ik("ara")}<span>${b ? "Nereye gidiyoruz?" : "Nereye?"}</span></button><div class="khd">${hedefL().slice(0, b ? 3 : 2).join("")}</div>` },
  hiz: { ad: "Hız göstergesi", ik: "hizgos", h: b => gosH(b) },
  radar: { ad: "Radar ve hız sınırı", ik: "radar", canli: true, var: () => radarVar(), h: radKartH },
  muzik: { ad: "Müzik", ik: "nota", h: b => { TMB = b ? 1 : 0; return `<div id="t_med">${medH = tabMuzH()}</div>`; } },
  hava: { ad: "Hava", ik: "parcali", canli: true, h: b => HV ? `<div class="khv">${ik(HV.i[0])}<span><b>${HV.s}°</b><small class="${HV.u ? "uyr" : ""}">${kac(HV.u || HV.i[1])}</small></span></div>${b && HV.sa && HV.sa.length > 2 ? `<div class="kst">${HV.sa.slice(1, 7).map(x => `<div><small>${kac(x.t)}</small><b>${x.d}°</b><small>${x.y >= .1 ? sayi(x.y, 1) + " mm" : "kuru"}</small></div>`).join("")}</div>` : ""}` : kartBos("parcali", "Hava", YER ? "Bilgi bekleniyor" : "Yerin bekleniyor") },
  park: { ad: "Arabam (park yeri)", ik: "park", canli: true, a: "park", h: () => { if (!PARK) return kartBos("park", "Arabam", D.acik ? "Sürüş bitince yazılır" : "Park yeri yok"); const m = YER && Date.now() - YER.z < 6e5 ? uzak(YER.lat, YER.lon, PARK.lat, PARK.lon) * 1000 : null; return `${kBas("park", "Arabam")}<b class="kby">${m == null ? "Kayıtlı" : m < 30 ? "Burada" : m < 1000 ? Math.round(m / 10) * 10 + " m" : kmy(m / 1000)}</b><small>${kac(PARK.not || once(PARK.z))}</small>`; } },
  arama: { ad: "Sık arananlar", ik: "tel", var: () => telVar(), h: b => K.kisi.length ? kBas("tel", "Sık arananlar") + `<div class="khd">${K.kisi.slice(0, b ? 4 : 2).map((k, i) => kDug("kisiara", "tel", k.ad, i)).join("")}</div>` : kBas("tel", "Sık arananlar") + kDug("kisiekle", "arti", "Rehberden ekle") },
  mesaj: { ad: "Mesajlar", ik: "mesaj", h: b => { if (MESVAR) return kBas("mesaj", "Mesajlar") + kDug("mesajlar", "mesaj", MSJ.filter(x => !x.okundu).length + " yeni mesaj"); const u = MESU.filter(kuruluMu).slice(0, b ? 4 : 2); return kBas("mesaj", "Mesaj gönder") + `<div class="khd">${kDug("varis", "saatik", "Varış saatim")}${b ? kDug("konumgon", "konum", "Konumum") : ""}</div>${u.length ? `<div class="kul">${u.map(p => uygDug(p)).join("")}</div>` : ""}${b ? '<small class="kn">Gelen mesajları okumaz, bildirim izni istemez.</small>' : ""}`; } },
  bakim: { ad: "Yakıt ve bakım", ik: "anahtar", h: b => { const x = bakSira()[0]; return kBas("anahtar", "Yakıt ve bakım") + `<button class="kst1" data-a="bakac"><b class="${x && x.d.k !== "iyi" ? "uyr" : ""}">${x ? kac(bakAd(x.b)) : "Bakım günü yok"}</b><small>${x ? kac(x.d.metin || "Kayıtlı") : "Muayene, sigorta, yağ"}</small></button>${b ? `<small class="kn">${kac(masOzet())}</small>` : ""}<div class="khd">${kDug("myeni", "yakit", "Yakıt aldım", "yakit")}${b ? kDug("masac", "istat", "Defter") : ""}</div>`; } },
  ozet: { ad: "Yol özeti", ik: "yol", canli: true, a: "ozetac", h: b => { const o = D.acik ? { km: D.km || 0, sn: (Date.now() - D.bas) / 1000 } : yolOzet(YOL, gunBasi(), Date.now() + 1), h2 = yolOzet(YOL, haftaBasi(Date.now()), Date.now() + 1); return `${kBas("yol", D.acik ? "Bu sürüş" : "Bugün")}<b class="kby">${kmy(o.km)}</b><small>${sure(o.sn)}${b && D.acik && o.sn > 60 ? " · ortalama " + Math.round(o.km / o.sn * 3600) + " km/sa" : ""}</small>${b ? `<small>Bu hafta ${kmy(h2.km)}, ${h2.n} yol${h2.p != null ? " · puan " + h2.p : ""}</small>` : ""}`; } },
  saat: { ad: "Saat", ik: "saatik", canli: true, a: "bsaat", h: () => `<b class="kby sa">${saatYaz(Date.now())}</b><small>${new Date().toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })}</small>` },
  uyg: { ad: "Sık uygulamalar", ik: "izgara", h: b => { const l = sikL(b ? 8 : 4); return l.length ? `<div class="kug${b ? " b" : ""}">${l.map(p => uygDug(p, b)).join("")}</div>` : kBas("izgara", "Uygulamalar") + kDug("ray", "arti", "Uygulama seç", "uygulamalar"); } },
  cift: { ad: "Yan yana aç", ik: "ikili", var: () => yanVar(), h: b => { const l = K.cift.filter(kuruluMu).slice(0, b ? 4 : 2); return kBas("ikili", "Yan yana aç") + (l.length ? `<div class="kul">${l.map(p => `<button class="kuy" data-a="yanac" data-v="${kac(p)}" aria-label="${kac(uygAd(p))} yan yana"><img src="veri/ikon?p=${encodeURIComponent(p)}" alt=""></button>`).join("")}</div>` : kDug("ciftekle", "arti", "Çift ekle")); } },
  harita: { ad: "Harita", ik: "harita", var: () => HARVAR, h: () => haritaH({ hizsiz: true, kim: true, ek: buyutH() }) },
  siradaki: { gizli: true, canli: true, h: () => { const st = RH.st, s = st && !RH.hesap ? adimlar(st.R, st.adim + 1, st.m, 2) : ""; return s ? `<div class="grp rdl">${s}</div>` : ""; } },
  gosalt: { gizli: true, canli: true, h: gosAltH }
};
const HAZIRD = {
  harita: { ad: "Harita ağırlıklı", orta: "harita", oran: 2, k: [["yol", 1], ["hiz", 0], ["radar", 0], ["muzik", 1], ["hava", 0], ["park", 0]] },
  hiz: { ad: "Gösterge ağırlıklı", orta: "hiz", oran: 2, k: [["harita", 1], ["yol", 1], ["radar", 0], ["muzik", 1]] },
  muzik: { ad: "Müzik ağırlıklı", orta: "muzik", oran: 2, k: [["harita", 1], ["hiz", 0], ["radar", 0], ["yol", 1]] }
};
const kartKoy = k => k.map(x => ({ id: x[0], b: x[1] })), kartVar = id => !!KRT[id] && !KRT[id].gizli && (!KRT[id].var || KRT[id].var());
/** Ortadaki büyük alan. Yol tarifi sürerken harita hiçbir yerde yoksa ortaya gelir; haritası olmayan eski APK'da gösterge. */
function tabOrta() { const o = K.tb.orta; if (!HARVAR) return o === "muzik" ? o : "hiz"; return RH.st && o !== "harita" && !K.tb.k.some(x => x.id === "harita") ? "harita" : o; }
const tabHaritaVar = () => ikiMi() ? S.tam || ikiSu().includes("harita") : tabOrta() === "harita" || S.tam || K.tb.k.some(x => x.id === "harita");
/** Sürerken iki büyük kart (K.tb.iki, K.tb.cl: soldaki ve sağdaki). Yol tarifi sürerken ikisinde de yol yoksa sağdaki yerini haritaya bırakır. */
const IKIL = ["harita", "yol", "hiz", "muzik", "radar", "hava", "mesaj", "uyg"], ikiL = l => { const s = (Array.isArray(l) ? l : []).filter((a, i, d) => IKIL.includes(a) && d.indexOf(a) === i).slice(0, 2); for (const a of IKIL) if (s.length < 2 && !s.includes(a)) s.push(a); return s; };
const ikiMi = () => !!(TAB && K.tb.iki && D.acik);
function ikiSu() { const l = K.tb.cl.filter(kartVar); for (const a of ["hiz", "yol", "muzik"]) if (l.length < 2 && !l.includes(a)) l.push(a); if (RH.st && HARVAR && !l.includes("harita") && !l.includes("yol")) l[1] = "harita"; return l; }
function ikiCiz(id) { if (id === "harita") return haritaH({ hizsiz: ikiSu().includes("hiz"), kim: ikiSu().includes("hiz"), ek: buyutH() }); if (id === "hiz") return `<div class="kk orta k-hiz g" id="t_gost">${gosH(true)}<div class="gosa" data-k="gosalt">${gosAltH()}</div></div>`; if (id === "muzik") { TMB = 2; return `<div class="kk orta g"><div id="t_med">${medH = tabMuzH()}</div></div>`; } return kartCiz({ id, b: 1, w: 1 }); }
/** Büyük alanı değiştirir; yerinden çıkan harita ya da hız kart olur, kaybolmaz. */
function tabOrtaSec(v) { const t = K.tb, var2 = id => t.k.some(x => x.id === id); t.orta = v; S.tam = false; t.k = t.k.filter(x => x.id !== v); if (v !== "harita" && HARVAR && !var2("harita")) t.k.unshift({ id: "harita", b: 1 }); if (v !== "hiz" && !var2("hiz")) t.k.splice(1, 0, { id: "hiz", b: 0 }); kay(); }
/** Kart ayarını denetler: bozuk ya da yinelenen kart atılır. */
function tabOnar() {
  if (!DUZENL.some(x => x[0] === K.duzen)) K.duzen = "oto"; const t = K.tb = nesMi(K.tb) ? K.tb : {}, g = {}; if (!HAZIRD[t.orta]) t.orta = "harita"; if (![1, 2, 3].includes(t.oran)) t.oran = 2; if (![0, 2, 5, 10].includes(t.saat)) t.saat = 5; t.cubuk = !!t.cubuk; t.iki = !!t.iki; t.cl = ikiL(t.cl);
  t.k = Array.isArray(t.k) ? t.k.filter(x => nesMi(x) && KRT[x.id] && !KRT[x.id].gizli && !g[x.id] && (g[x.id] = 1)).map(x => ({ id: x.id, b: x.b ? 1 : 0 })) : kartKoy(HAZIRD.harita.k);
  const yz = x => typeof x === "string" && x !== ""; if (!nesMi(K.uygSay)) K.uygSay = {}; for (const p in K.uygSay) if (!sayiMi(K.uygSay[p])) delete K.uygSay[p]; for (const a of ["uygSon", "cift"]) K[a] = (Array.isArray(K[a]) ? K[a] : []).filter(yz);
  K.klas = (Array.isArray(K.klas) ? K.klas : []).filter(k => nesMi(k) && yz(k.ad)).map(k => ({ ad: k.ad.slice(0, 30), l: (Array.isArray(k.l) ? k.l : []).filter(yz) }));
}
const kartL = () => { const o = tabOrta(); return K.tb.k.filter(x => x.id !== o && kartVar(x.id)).map(x => ({ id: x.id, b: x.id === "harita" || x.id === "yol" && RH.st ? 1 : x.b })); };
/** Kartları satırlara dizer: satırda boşluk kalırsa son kart genişler. Döner: {n: sütun, l: [{id, b, w}]}. */
function kartDiz() { const n = DZ.yat || DZ.w < 560 ? 2 : DZ.w < 760 ? 3 : 4, l = kartL(); let x = 0; for (let i = 0; i < l.length; i++) { l[i].w = l[i].b ? 2 : 1; if (x + l[i].w > n) { l[i - 1].w += n - x; x = 0; } x += l[i].w; } if (l.length && x < n) l[l.length - 1].w += n - x; return { n, l }; }
const buyutH = () => `<button class="hbyt" data-a="tamharita" aria-label="${S.tam ? "Haritayı küçült" : "Haritayı büyüt"}">${ik(S.tam ? "kucult" : "buyut")}</button>`;
const kartCiz = x => { const t = KRT[x.id], g = !!x.b || x.w > 1 && x.id !== "hiz", h = t.h(g); if (t.canli) KH[x.id] = h; return `<div class="kk k-${x.id}${g ? " g" : ""}" ${t.canli ? `data-k="${x.id}" data-b="${g ? 1 : 0}"` : ""} ${x.id === "hiz" ? 'id="t_gost"' : ""} ${t.a ? `data-a="${t.a}" role="button" tabindex="0"` : ""} style="grid-column:span ${x.w}">${h}</div>`; };
function tabSurusH() {
  for (const a in KH) if (a !== "ray") delete KH[a]; const tam = !!S.tam && HARVAR, o = tam ? "harita" : tabOrta(), d = tam ? { n: 1, l: [] } : kartDiz(), hk = d.l.some(x => x.id === "hiz"), yolK = d.l.some(x => x.id === "yol"), g = S.gpsO = gpsDurum(), iki = !tam && ikiMi() ? ikiSu() : null, kl = iki ? "" : d.l.map(kartCiz).join(""); let orta = "";
  if (iki) ; else if (o === "harita") orta = haritaH({ hizsiz: hk || !D.acik, kim: hk, ek: buyutH() }); else if (o === "hiz") orta = `<div class="kk orta k-hiz g" id="t_gost">${gosH(true)}<div class="gosa" data-k="gosalt">${gosAltH()}</div></div>`; else { TMB = 2; orta = `<div class="kk orta g"><div id="t_med">${medH = tabMuzH()}</div></div>`; }
  return `<div class="tsr o${K.tb.oran}${tam ? " tam" : ""}${iki ? " iki2" : ""}"><header class="tust"><b id="t_saat">${saatYaz(Date.now())}</b><div class="hava" id="t_hava">${havaH()}</div><span class="tara"></span>${S.yolcu ? `<button class="tdg tyc" data-a="yolcu">${ik("yolcu")}<span>Yolcu kullanıyor</span>${ik("kapat")}</button>` : D.acik ? `<button class="tdg" data-a="yolcu">${ik("yolcu")}<span>Yolcu</span></button>` : ""}${D.acik && !tam ? `<button class="tdg" data-a="ikikart" aria-pressed="${!!iki}">${ik(iki ? "duzen" : "ikili")}<span>${iki ? "Bütün kartlar" : "İki kart"}</span></button>` : ""}${D.acik ? `<button class="tdg" data-a="hud" aria-label="Cama yansıt">${ik("ayna")}</button>${D.kamera ? `<button class="tdg kir" data-a="sakla" aria-label="Bu anı sakla">${ik("kayit")}</button>` : ""}${RH.st ? "" : `<button class="tdg" data-a="bitir">${ik("bayrak")}<span>Bitir</span></button>`}` : `<button class="tdg" data-a="kartlar">${ik("duzen")}<span>Kartlar</span></button><button class="tdg tbs" data-a="basla">${ik("guc")}<span>Sürüşü başlat</span></button>`}</header>
    ${g ? `<button class="tuyr" data-a="gpsneden">${ik("bilgi")}<span>${GPSM[g]}</span>${ik("ok")}</button>` : ""}<div class="tgov">${iki ? iki.map((a, i) => `<section class="torta${i === 0 && RH.st && !iki.includes("yol") ? " rt" : ""}" data-iki="${a}">${ikiCiz(a)}${i === 0 && RH.st && !iki.includes("yol") ? `<div class="tflt">${rotaSerH()}</div>` : ""}</section>`).join("") + "</div></div>" : `<section class="torta">${orta}${!yolK && RH.st ? `<div class="tflt">${rotaSerH()}</div>` : ""}</section>${tam ? "" : `<section class="tkart kyd" id="t_krt" style="grid-template-columns:repeat(${d.n},minmax(0,1fr))">${kl || `<div class="kk g" style="grid-column:1/-1">${kartBos("duzen", "Kart yok", "Buraya istediğin kartları koy")}${kDug("kartlar", "arti", "Kart ekle")}</div>`}</section>`}</div></div>`}`;
}
/** Canlı kartlar: içi değiştiyse yazar. */
function tabYaz() { if (!TAB || document.hidden) return; $$("[data-k]").forEach(e => { const t = KRT[e.dataset.k], h = t.h(e.dataset.b === "1"); if (KH[e.dataset.k] !== h) { KH[e.dataset.k] = h; e.innerHTML = h; } }); const l = $("#t_hlim"); if (l) { const h = limitH(); if (l.innerHTML !== h) l.innerHTML = h; } }
/** Sürüş ekranında geri tuşu: önce saat, sonra tam ekran harita kapanır. */
function tabGeri() { if ($("#t_bs")) { bosKapat(); DOK.z = Date.now(); return true; } if (S.tam) { S.tam = false; ciz(); return true; } return false; }

// ---- kartları düzenleme --------------------------------------------------------------------------------------------------------------
const hazirBu = () => Object.keys(HAZIRD).find(a => { const h = HAZIRD[a]; return h.orta === K.tb.orta && JSON.stringify(kartKoy(h.k)) === JSON.stringify(K.tb.k); }) || "";
const kartP = IKI({ ciz: () => `${ust("Sürüş ekranını düzenle")}${bos("duzen", "Bu ayar tablet düzeninde", "Ayarlar → Ekran düzeni'nden Tablet'i seç.")}` }, { s: "krtd",
  sol: () => `${ust("Sürüş ekranını düzenle")}<h2 class="bs">Hazır düzenler</h2><div class="hzd">${Object.keys(HAZIRD).filter(a => a !== "harita" || HARVAR).map(a => `<button data-a="hazird" data-v="${a}" class="${hazirBu() === a ? "sec" : ""}" aria-pressed="${hazirBu() === a}"><i class="hz-${a}" aria-hidden="true"><u></u><u></u><u></u></i><span>${HAZIRD[a].ad}</span></button>`).join("")}</div>
    ${HARVAR ? `<h2 class="bs">Büyük alan</h2>${bolme("ortasec", [["harita", "Harita"], ["hiz", "Hız"], ["muzik", "Müzik"]], K.tb.orta)}` : ""}<h2 class="bs">Büyük alanın genişliği</h2>${bolme("oransec", [[1, "Dar"], [2, "Orta"], [3, "Geniş"]], K.tb.oran)}<p class="not">Dik ekranda büyük alan üstte, kartlar altındadır.</p><h2 class="bs">Sürerken</h2><div class="grp">${anahtar("a_iki", "İki büyük kart", "Sürüş açıkken ekran iki eşit parçaya bölünür. Üstteki düğmeyle de geçersin", K.tb.iki)}${K.tb.iki ? ["Soldaki", "Sağdaki"].map((a, i) => secim("a_ikl" + i, a, "", IKIL.filter(kartVar).map(k => [k, KRT[k].ad]), K.tb.cl[i])).join("") : ""}</div><button class="ana genis" data-a="ray">Bitti</button>`,
  sag: () => { const l = K.tb.k, ek = Object.keys(KRT).filter(a => kartVar(a) && a !== K.tb.orta && !l.some(x => x.id === a)), dug = (a, i, ad, v, kp) => `<button class="yu" data-a="${a}" data-v="${v}" aria-label="${kac(ad)}" ${kp ? "disabled" : ""}>${ik(i)}</button>`;
    return `<h2 class="bs">Kartlar</h2>${l.length ? `<div class="grp buyuk">${l.map((x, i) => kartVar(x.id) ? `<div class="sat kds">${ik(KRT[x.id].ik)}<span><b>${KRT[x.id].ad}</b></span>${x.id === "harita" ? "" : `<button class="kbk" data-a="kartboy" data-v="${i}" aria-label="${KRT[x.id].ad}: ${x.b ? "büyük, küçült" : "küçük, büyüt"}">${x.b ? "Büyük" : "Küçük"}</button>`}${dug("kartyuk", "yuk", KRT[x.id].ad + " yukarı", i, !i)}${dug("kartas", "asa", KRT[x.id].ad + " aşağı", i, i === l.length - 1)}${dug("kartsil", "kapat", KRT[x.id].ad + " çıkar", i)}</div>` : "").join("")}</div>` : '<p class="not">Hiç kart yok.</p>'}
    ${ek.length ? `<h2 class="bs">Eklenebilir</h2><div class="kek">${ek.map(a => `<button data-a="kartekle" data-v="${a}">${ik(KRT[a].ik)}<span>${KRT[a].ad}</span>${ik("arti")}</button>`).join("")}</div>` : ""}`; } });
const kartTas = (i, y) => { const l = K.tb.k; let j = i + y; while (l[j] && !kartVar(l[j].id)) j += y; if (!l[j]) return; const x = l.splice(i, 1)[0]; l.splice(j, 0, x); kay(); ciz(); };

// ---- uygulama sayfası ---------------------------------------------------------------------------------------------------------------------
const YCIP = "Araç giderken yazı yazılmaz", yazOk = () => !!RH.demo || !gidiyorMu(), yolcuH = () => `<button class="iki genis" data-a="yolcu">${ik("yolcu")}Yolcu kullanıyor</button>`;
const tabLan = () => LAN().filter(x => x[0] !== "kisiler" || telVar()).concat([["kartlar", "duzen", "Kartlar"], ["bsaat", "saatik", "Büyük saat"]], telVar() ? [] : [["kisiler", "paylas", "Konum gönder"]]);
const lanT = x => `<button class="lt" data-a="${x[0]}" ${x[3] || ""}><i>${ik(x[1])}</i><span>${x[2]}</span></button>`;
const uygT = (p, yan) => { const u = UYG().find(x => x.p === p); return u ? `<button class="lt" data-a="${S.ld ? "lmenu" : yan ? "yanac" : "uygac"}" data-v="${kac(p)}" data-l="1"><img loading="lazy" src="veri/ikon?p=${encodeURIComponent(p)}" alt="">${S.ld ? `<em>${ik("kalem")}</em>` : yan ? `<em>${ik("ikili")}</em>` : ""}<span>${kac(u.ad)}</span></button>` : ""; };
const launK = () => [["sik", "yildiz", "Sık kullanılan"], ["arac", "direksiyon", "Araç bölümleri"]].concat(K.klas.map((k, i) => ["k" + i, "klasor", k.ad]), yanVar() ? [["cift", "ikili", "Yan yana"]] : [], [["hepsi", "izgara", "Hepsi"]]);
const izg = h => `<div class="lizg">${h}</div>`;
function launIc() {
  const q = sade(S.lq || ""); if (q) { const l = tabLan().filter(x => sade(x[2]).includes(q)).map(lanT).concat(UYG().filter(u => sade(u.ad).includes(q)).sort((a, b) => sade(a.ad).indexOf(q) - sade(b.ad).indexOf(q)).map(u => uygT(u.p))); return l.length ? izg(l.join("")) : bos("ara", "Bulunamadı", "Bu adda bir uygulama yok."); }
  const k = S.lk || "sik", son = K.uygSon.filter(kuruluMu).slice(0, 8), klas = /^k\d+$/.test(k) && K.klas[k.slice(1)];
  if (klas) return `<h2 class="bs">${kac(klas.ad)}</h2>${klas.l.some(kuruluMu) ? izg(klas.l.map(p => uygT(p)).join("")) : '<p class="not">Klasör boş. Bir uygulamaya uzun bas, sonra bu klasörü seç.</p>'}<div class="cift lkd"><button class="iki" data-a="klasad" data-v="${k.slice(1)}">Adını değiştir</button><button class="iki uyari" data-a="klassil" data-v="${k.slice(1)}">Klasörü sil</button></div>`;
  if (k === "arac") return `<h2 class="bs">Araç bölümleri</h2>${izg(tabLan().map(lanT).join(""))}`;
  if (k === "cift") return `<h2 class="bs">Tatlı Araç ile yan yana</h2><p class="not">Dokunduğun uygulama ekranın öbür yarısında açılır, Tatlı Araç yanında kalır.</p>${izg(K.cift.map(p => uygT(p, true)).join("") + `<button class="lt" data-a="ciftekle"><i class="ek">${ik("arti")}</i><span>Çift ekle</span></button>`)}`;
  if (k === "hepsi") return `<h2 class="bs">Bütün uygulamalar</h2>${izg(UYG().map(u => uygT(u.p)).join(""))}`;
  return `<h2 class="bs">Sık kullanılan</h2>${izg(K.uyg.map(p => uygT(p)).join("") + `<button class="lt" data-a="uygsec"><i class="ek">${ik("arti")}</i><span>Ekle</span></button>`)}${son.length ? `<h2 class="bs">Son açılanlar</h2>${izg(son.map(p => uygT(p)).join(""))}` : ""}<h2 class="bs">Araç bölümleri</h2>${izg(tabLan().map(lanT).join(""))}`;
}
function launH() {
  const yz = yazOk(); if (!yz) { S.lq = ""; S.ld = false; } S.lyz = yz;
  return `<div class="ikis laun"><section class="kyd" id="t_sol">${ust("Uygulamalar")}<div class="lkl">${launK().map(x => `<button data-a="lkat" data-v="${x[0]}" class="${(S.lk || "sik") === x[0] && !S.lq ? "sec" : ""}">${ik(x[1])}<span>${kac(x[2])}</span></button>`).join("")}<button data-a="klasyeni">${ik("arti")}<span>Yeni klasör</span></button></div></section>
    <section id="t_lsag"><div class="last">${yz ? `<label class="ara">${ik("ara")}<input id="l_ara" type="search" value="${kac(S.lq || "")}" placeholder="Uygulama ara" enterkeyhint="search" autocomplete="off"></label>` : `<button class="ana" data-a="konus">${ik("mik")}Sesle aç</button><button class="iki" data-a="yolcu">${ik("yolcu")}Yolcu kullanıyor</button>`}<button class="iki ${S.ld ? "sec" : ""}" data-a="lduz" aria-pressed="${!!S.ld}">${ik(S.ld ? "tamam" : "kalem")}${S.ld ? "Bitti" : "Düzenle"}</button></div>${S.ld ? '<p class="not">Değiştirmek istediğin uygulamaya dokun.</p>' : ""}<div class="kyd" id="l_ic">${launIc()}</div></section></div>`;
}
const launP = d => { const y = Object.assign({}, d, { acildi() { if (TAB) kayGeri(); }, yenilendi() { if (TAB) kayGeri(); }, kapandi() { S.lq = ""; S.ld = false; } }); Object.defineProperty(y, "tam", { enumerable: true, get: () => TAB }); return y; };
/** Bir uygulamanın seçenekleri: yan yana aç, sık kullanılan, klasör. */
function lmenu(p) {
  if (!yazOk()) { serit("Araç giderken düzenlenmez"); return; } const ad = uygAd(p), f = K.uyg.includes(p), c = K.cift.includes(p); S.lm = p;
  pencere("lmenu", `<h2>${kac(ad)}</h2><div class="grp buyuk">${satir("lac", "ok", "Aç")}${yanVar() ? satir("lyan", "ikili", "Tatlı Araç'ın yanında aç") + satir("lcift", c ? "kapat" : "arti", c ? "Yan yana listesinden çıkar" : "Yan yana listesine ekle") : ""}${satir("lfav", f ? "yildiz" : "yildizbos", f ? "Sık kullanılanlardan çıkar" : "Sık kullanılanlara ekle")}${K.uyg.indexOf(p) > 0 ? satir("lbas", "yuk", "En başa al", "Çubukta da öne geçer") : ""}${K.klas.map((k, n) => satir("lklas", "klasor", (k.l.includes(p) ? "Klasörden çıkar: " : "Klasöre koy: ") + k.ad, "", `data-v="${n}"`)).join("")}${satir("klasyeni", "arti", "Yeni klasöre koy", "", 'data-v="1"')}</div>`);
}
const lbit = m => { kay(); pencereKapat(); ciz(); if (m) serit(m); };
/** Yan yana aç: Android 12L ve sonrası ekranı kendisi böler; daha eskisinde önce kullanıcı böler. */
function yanAc(p) {
  const r = yerel("uygYan", p); if (r === "yan") { uygSay(p); return; }
  if (r === "once") pencere("yanyana", `<h2>Önce ekranı böl</h2><p class="not">Bu Android sürümünde ekranı uygulama kendisi bölemiyor. Son uygulamalar ekranını aç, Tatlı Araç'ı bölünmüş ekrana al. Sonra buradan ${kac(uygAd(p))} yanına gelir.</p><div class="cift"><button class="iki" data-a="kapat">Tamam</button><button class="ana" data-a="lactam" data-v="${kac(p)}">Tam ekran aç</button></div>`); else serit(uygAd(p) + " açılamadı");
}
/** Açılan uygulamalar sayılır: sık kullanılan ve son açılan listeleri için. Yalnız bu cihazda durur. */
function uygSay(p) { K.uygSay[p] = (K.uygSay[p] || 0) + 1; K.uygSon = [p].concat(K.uygSon.filter(x => x !== p)).slice(0, 12); kay(); }
// Uzun basınca seçenekler; ardından gelen dokunuş uygulamayı açmasın.
document.addEventListener("pointerdown", v => { DOK.z = Date.now(); DOK.yut = false; clearTimeout(DOK.t); if (!TAB) return; const b = v.target.closest ? v.target.closest("[data-l]") : null; if (!b) return; DOK.x = v.clientX; DOK.y = v.clientY; DOK.t = setTimeout(() => { DOK.yut = true; lmenu(b.dataset.v); }, 600); }, true);
document.addEventListener("pointermove", v => { if (Math.abs(v.clientX - DOK.x) + Math.abs(v.clientY - DOK.y) > 12) clearTimeout(DOK.t); }, true);
for (const a of ["pointerup", "pointercancel"]) document.addEventListener(a, () => { clearTimeout(DOK.t); DOK.z = Date.now(); }, true);
document.addEventListener("click", v => { if (DOK.yut) { DOK.yut = false; v.stopPropagation(); v.preventDefault(); } }, true);
document.addEventListener("contextmenu", v => { if (TAB && v.target.closest && v.target.closest("[data-l]")) v.preventDefault(); });
document.addEventListener("keydown", v => { DOK.z = Date.now(); if (v.key === "Enter" && v.target.getAttribute && v.target.getAttribute("role") === "button") v.target.click(); });

// ---- yolcu kipi: sürerken yazı yazma ----------------------------------------------------------------------------------------------------------
function yolcuDegis() {
  if (S.yolcu) { S.yolcu = 0; if (yaziyor()) document.activeElement.blur(); ciz(); serit("Yolcu kipi kapandı"); return; }
  pencere("yolcu", `<h2>Ekranı yolcu mu kullanıyor?</h2><p class="not" style="font-size:1rem;color:var(--yazi)">Araç giderken yazı yazma kapalıdır. Yolcu kullanıyorsa aç. Sürücü yola bakar, sürerken ekrana yazmaz.</p><button class="ana genis" data-a="yolcuac">Evet, yolcuyum</button><button class="bag tek" data-a="kapat">Vazgeç</button>`);
}
document.addEventListener("focusin", v => { const o = v.target; if (!TAB || !(o.tagName === "TEXTAREA" || o.tagName === "INPUT" && o.type !== "checkbox") || yazOk()) return; o.blur(); serit(YCIP, "Yolcu kullanıyor", yolcuDegis); });

// ---- GPS'i olmayan tablet ------------------------------------------------------------------------------------------------------------------------
const GPSM = { yok: "Bu tablette GPS yok, hız ve radar çalışmaz", kaba: "Kesin konum izni kapalı, hız ve radar çalışmaz", zayif: "Hassas konum gelmiyor, hız ve radar çalışmaz" };
/** "yok": donanım yok; "kaba": yalnız yaklaşık konum izni; "zayif": sürüş iki dakikadır açık, hız veren tek ölçü gelmedi; "": sorun yok. Hızlı ve hassas konum geliyorsa (telefondan da gelebilir) uyarı çıkmaz. */
function gpsDurum() { if (Date.now() - (S.iyiYer || 0) < 20000) return ""; if (CHZ.gps === false) return "yok"; if (CHZ.ince === false && yerel("izinVar", "konum")) return "kaba"; return D.acik && D.bas > 0 && Date.now() - D.bas > 120000 && !S.iyiYer ? "zayif" : ""; }
const gpsNeden = () => { const g = gpsDurum(), tk = !!EYLEM.telkonum; pencere("gps", `<h2>${GPSM[g] || "Konum"}</h2><p class="not" style="font-size:1rem;color:var(--yazi)">${g === "yok" ? `Yalnız Wi-Fi'li tabletlerin çoğunda uydu alıcısı bulunmaz. Yerin kabaca Wi-Fi'den bulunur: müzik, uygulamalar ve yer arama çalışır; hız, radar, yol ölçümü ve dönüş dönüş yol tarifi çalışmaz. ${tk ? "Telefonundaki Tatlı Araç konumunu buraya gönderirse hepsi çalışır." : "Bunlar için Tatlı Araç'ı telefonunda aç."}` : g === "kaba" ? "Ayarlarda Tatlı Araç'ın konum iznini aç, “Kesin konumu kullan”ı işaretle." : "Kapalı garajda olabilirsin. Açık yolda da böyle sürerse bu tablette GPS yoktur."}</p>${tk && g !== "kaba" ? `<button class="ana genis" data-a="telkonum">${ik("tel")}Telefonun konumunu kullan</button>` : ""}${g === "kaba" ? '<button class="ana genis" data-a="ayarac" data-v="uygulama">Ayarı aç</button>' : ""}<button class="bag tek" data-a="kapat">Tamam</button>`); };

// ---- boş ekran saati --------------------------------------------------------------------------------------------------------------------------------
const bosOlur = () => TAB && S.sekme === "surus" && !S.yol.length && !D.acik && !RH.st && !S.pencere && !document.hidden && !yaziyor() && !document.documentElement.classList.contains("pip") && !(Date.now() - YERZ < 6000 && HIZ > 8);
const bosH = () => `<b>${saatYaz(Date.now())}</b><span>${new Date().toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })}</span>${HV ? `<em>${ik(HV.i[0])}${HV.s}° ${kac(HV.u || HV.i[1])}</em>` : ""}`;
function bosAc() { if ($("#t_bs")) return; const e = document.createElement("button"); e.id = "t_bs"; e.dataset.a = "bsaat0"; e.setAttribute("aria-label", "Saat. Kapatmak için dokun"); e.innerHTML = "<div></div>"; document.body.appendChild(e); BSA.z = 0; bosYaz(); }
function bosKapat() { const e = $("#t_bs"); if (e) e.remove(); }
/** Saati yazar; dakikada bir yerini değiştirir ki ekranda iz kalmasın. */
function bosYaz() {
  const e = $("#t_bs"); if (!e) return; const d = e.firstChild, h = bosH(); if (BSA.h !== h || !d.innerHTML) d.innerHTML = BSA.h = h;
  if (Date.now() - BSA.z > 60000) { BSA.z = Date.now(); BSA.n++; const w = Math.max(0, e.clientWidth - d.offsetWidth), y = Math.max(0, e.clientHeight - d.offsetHeight); d.style.transform = `translate(${Math.round(w * (.08 + .84 * (BSA.n * .618 % 1)))}px,${Math.round(y * (.08 + .84 * (BSA.n * .382 % 1)))}px)`; }
}
/** Saniyede bir. */
function tabTik() {
  if (!TAB) return; const z = Date.now(), b = bosOlur();
  if ($("#t_bs")) { if (b) bosYaz(); else bosKapat(); } else if (b && K.tb.saat > 0 && z - DOK.z > K.tb.saat * 60000) bosAc();
  if (S.yolcu && z - Math.max(S.yolcu, DOK.z) > 600000) { S.yolcu = 0; if (!S.pencere) ciz(); serit("Yolcu kipi kapandı: 10 dakikadır dokunulmadı"); }
  if (yaziyor() && !yazOk()) { document.activeElement.blur(); serit(YCIP, "Yolcu kullanıyor", yolcuDegis); }
  if (ustAd() === "uygulamalar" && !S.pencere && S.lyz !== yazOk()) ciz();
  const g = gpsDurum(); if (S.gpsO !== g) { S.gpsO = g; if (S.sekme === "surus" && !S.yol.length) ciz(); }
  // Araç şarjındayken boş ekran saati görünebilsin diye ekran açık tutulur; iki saat dokunulmazsa bırakılır.
  if (z - (S.saatZ || 0) > 15000) { S.saatZ = z; const i = b && K.tb.saat > 0 && SRJ.var && z - DOK.z < 7200000; if (i) yerel("ekranAcik", true); else if (S.saatEk) yerel("ekranAcik", !!D.acik || !!RH.st); S.saatEk = i; }
}
function tabBasla() {
  cihazOku(); duzenKur(); if (TAB && K.tb.cubuk) yerel("tamEkran", true); setInterval(tabTik, 1000);
  if (navigator.getBattery) navigator.getBattery().then(b => { const f = () => { SRJ.var = !!b.charging; }; f(); b.addEventListener("chargingchange", f); }, () => {});
  // İlk açılışta ve ilk kez tablette: düzen bir kez sorulur.
  if (!K.duzenSor && (TAB || !K.arayuz)) setTimeout(duzenSor, 700);
}

// ---- iki sütunlu sayfaların içleri ------------------------------------------------------------------------------------------------------------------------
const tabKisiH = () => { const t = telVar(); return `${ust(t ? "Ara" : "Konum gönder", t ? yuv("kisiekle", "arti", "Kişi ekle") : "")}${t ? K.kisi.length ? `<div class="tks">${K.kisi.map((k, i) => `<div><button data-a="kisiara" data-v="${i}">${ik("tel")}<b>${kac(k.ad)}</b></button>${yuv("kisisil", "cop", k.ad + " çıkar", `data-v="${i}"`)}</div>`).join("")}</div>` : bos("tel", "Sık aradıklarını ekle", "Büyük düğmelerle buradan ya da “Ahmet'i ara” diyerek ararsın.", '<button class="ana" data-a="kisiekle">Rehberden seç</button>') : '<p class="not">Bu tablette SIM yok, arama yapılamaz. Yerini ve varış saatini mesaj uygulamanla gönderebilirsin.</p>'}<div class="cift"><button class="iki" data-a="konumgon">${ik("konum")}Konumumu gönder</button><button class="iki" data-a="varis">${ik("saatik")}Varış saatimi gönder</button></div>`; };
const sonucNok = () => { const a = RH.ara; return a && a.durum === "tamam" && a.l.length ? a.l.map((x, i) => ({ la: x.lat, lo: x.lon, t: i + 1 })).concat(a.mer ? [] : benNokta().filter(n => a.l.some(x => uzak(n.la, n.lo, x.lat, x.lon) < 150))) : null; };
/** Yollar: seçili yolun ayrıntısı ve haritada başı ile sonu. */
const yolSecili = () => (S.yl || []).find(y => y.b === S.yb) || S.yq && YOL.find(y => y.b === S.yb) || (S.yl || [])[0] || null;
const yolNok = () => { const y = yolSecili(); return y && y.a.length === 2 && y.z.length === 2 ? [{ la: y.a[0], lo: y.a[1], t: "Başı", c: "uz" }, { la: y.z[0], lo: y.z[1], t: "Sonu", c: "uz" }] : null; };
const basliksiz = h => h.replace(/<div class="ust">[^]*?<\/h1>(<button[^]*?<\/button>)?<\/div>/, "");
const yolSag = () => { const y = yolSecili(); if (!y) return basliksiz(istP.ciz()); const i = S.yl.indexOf(y); return `<div class="ysg">${yolNok() && HARVAR ? harPanH() : ""}<div class="ysa">${yolAyrintiH(y, i).replace('data-a="yolsil"', 'data-a="tyolsil"')}</div></div>`; };
/** Defter: solda yakıt ve masraf, sağda bakım ve aylık harcama. */
const defSag = () => { const yil = new Date().getFullYear() - (S.myil || 0), a = []; for (let i = 0; i < 12; i++) a.push({ b: new Date(yil, i, 1).getTime(), km: K.mas.filter(x => { const d = new Date(x.z); return d.getFullYear() === yil && d.getMonth() === i; }).reduce((t, x) => t + x.tl, 0) }); return bakimS().replace(/<button class="yu" data-a="geri"[^]*?<\/button>/, "") + (a.some(x => x.km) ? `<h2 class="bs">${yil} aylık masraf (₺)</h2><div class="kart">${cubuk(a, b => new Date(b).toLocaleDateString("tr-TR", { month: "short" }))}</div>` : ""); };
const ayarSag = () => basliksiz(ayarS.ciz());
function ayarSol() { const l = []; ayarSag().replace(/<h2 class="bs">(.*?)<\/h2>/g, (t, a) => { l.push(a); return t; }); return `${ust("Ayarlar")}<div class="lkl">${l.map((a, i) => `<button data-a="aygit" data-v="${i}"><span>${a}</span>${ik("ok")}</button>`).join("")}</div>`; }
const tabAyarH = () => `<h2 class="bs">Ekran düzeni</h2><div class="grp">${secim("a_duzen", "Düzen", "Otomatikte geniş ekran tablet, dar ekran telefon düzenini alır", DUZENL, K.duzen)}${TAB ? satir("kartlar", "duzen", "Sürüş ekranını düzenle", "Kartları seç, sırala, büyüt") + secim("a_saat", "Boş ekran saati", "Araç dururken dokunulmazsa büyük saat çıkar. Şarjdayken ekran açık kalır", [[0, "Kapalı"], [2, "2 dakika sonra"], [5, "5 dakika sonra"], [10, "10 dakika sonra"]], K.tb.saat) + anahtar("a_cubuk", "Üst ve alt çubuğu gizle", "Kenardan kaydırınca geri gelir", K.tb.cubuk) : ""}</div>`;
const TAB_YARDIM = ["Tablette", ["Tam ekran harita", "Haritayı küçült", "İki kart", "Bütün kartlar", "Kartları düzenle", "Uygulamaları göster", "YouTube Müzik'i yanda aç", "Yolcu kullanıyor"]];
/** Tablete özgü sesli komutlar; tanırsa true. s: sadeleşmiş söz. */
function tabKomut(s) {
  let m; const git2 = f => { S.yol = []; S.sekme = "surus"; f(); ciz(); };
  if (/^(tam ekran( harita)?|harita\S* tam ekran( yap| ac)?)$/.test(s)) { git2(() => { S.tam = HARVAR; }); return true; }
  if (/^(kartlari (goster|getir)|tam ekran\S* (kapat|cik))$/.test(s) || S.tam && /^harita\S* kucult$/.test(s)) { git2(() => { S.tam = false; }); return true; }
  if (/^(kart\S*|ekran\S*) duzenle$/.test(s)) { EYLEM.kartlar(); return true; } if (/^uygulama\S*( (goster|ac))?$/.test(s)) { EYLEM.ray({ v: "uygulamalar" }); return true; }
  if (/^(iki|ikili|cift) kart\S*( (ac|goster))?$/.test(s) || /^butun kart\S*( (ac|goster))?$/.test(s)) { const v = !/^butun/.test(s); git2(() => { K.tb.iki = v; S.tam = false; kay(); }); if (!D.acik) serit(v ? "Sürüş başlayınca iki büyük kart görünür" : "Sürerken bütün kartlar görünür"); return true; }
  if (/^yolcu (kullaniyor|kipi\S*( ac)?|modu\S*( ac)?)$/.test(s)) { if (!S.yolcu) yolcuDegis(); return true; }
  if (yanVar() && (m = /^(.+?) (yan yana|yanda|yaninda|yana) (ac|goster)$/.exec(s))) { const a = m[1].replace(/['’].*$/, "").replace(/ (i|yi|u|yu)$/, ""), l = UYG(), u = l.find(x => sade(x.ad) === a) || l.find(x => sade(x.ad).startsWith(a)) || l.find(x => a.startsWith(sade(x.ad))); if (!u) { de(m[1] + " bu tablette yok"); return true; } yanAc(u.p); return true; }
  return false;
}
/** “Takvim aç”: adı tam uyan kurulu uygulama. Uygulamanın kendi komutları önce gelir. */
function uygSoz(s) { const m = /^(.+?) (ac|baslat)$/.exec(s), u = m && UYG().find(x => sade(x.ad) === m[1] && !/^com\.tatlicilar\./.test(x.p)); if (!u) return false; EYLEM.uygac({ v: u.p }); return true; }
const duzMu = () => { if (yazOk()) return true; serit("Araç giderken düzenlenmez", "Yolcu kullanıyor", yolcuDegis); return false; };
const TAB_EYLEM = { ikikart: () => { K.tb.iki = !K.tb.iki; S.tam = false; kay(); ciz(); },
  duzensec: d => duzenSec(d.v), ray: d => { const v = d.v || ""; if (v === "#ayar") { sekmeAc("ayar"); return; } if (v && ustAd() === v && S.yol.length === 1) return; S.yol = []; S.sekme = "surus"; if (v) sayfaAc(v); else ciz(); },
  tamharita: () => { S.tam = !S.tam; ciz(); }, kartlar: () => { if (duzMu()) { S.yol = []; S.sekme = "surus"; sayfaAc("kartlar"); } }, ozetac: () => sekmeAc("yollar"), gpsneden: gpsNeden,
  hazird: d => { const h = HAZIRD[d.v]; K.tb.orta = h.orta; K.tb.oran = h.oran; K.tb.k = kartKoy(h.k); kay(); ciz(); }, ortasec: d => { tabOrtaSec(d.v); ciz(); }, oransec: d => { K.tb.oran = Number(d.v); kay(); ciz(); },
  kartboy: d => { const x = K.tb.k[d.v]; x.b = x.b ? 0 : 1; kay(); ciz(); }, kartyuk: d => kartTas(Number(d.v), -1), kartas: d => kartTas(Number(d.v), 1), kartekle: d => { K.tb.k.push({ id: d.v, b: /^(harita|yol|muzik)$/.test(d.v) ? 1 : 0 }); kay(); ciz(); },
  kartsil: d => { const e = K.tb.k.slice(), x = K.tb.k.splice(d.v, 1)[0]; kay(); ciz(); serit(KRT[x.id].ad + " çıkarıldı", "Geri al", () => { K.tb.k = e; kay(); ciz(); }); },
  yolcu: yolcuDegis, yolcuac: () => { S.yolcu = Date.now(); pencereKapat(); ciz(); serit("Yolcu yazabilir. 10 dakika dokunulmazsa kapanır."); }, bsaat: () => { if (D.acik || RH.st) { serit("Büyük saat araç dururken açılır"); return; } S.yol = []; S.sekme = "surus"; ciz(); DOK.z = Date.now(); bosAc(); }, bsaat0: () => { bosKapat(); DOK.z = Date.now(); },
  lkat: d => { S.lk = d.v; S.lq = ""; const a = $("#l_ara"); if (a) a.value = ""; ciz(); const e = $("#l_ic"); if (e) e.scrollTop = 0; }, lduz: () => { if (S.ld || duzMu()) { S.ld = !S.ld; ciz(); } }, lmenu: d => lmenu(d.v), yanac: d => yanAc(d.v),
  lac: () => { pencereKapat(); EYLEM.uygac({ v: S.lm }); }, lactam: d => { pencereKapat(); EYLEM.uygac({ v: d.v }); }, lyan: () => { pencereKapat(); yanAc(S.lm); }, lcift: () => { const v = K.cift.includes(S.lm); K.cift = v ? K.cift.filter(p => p !== S.lm) : K.cift.concat(S.lm); lbit(v ? "Listeden çıkarıldı" : "Yan yana listesine eklendi"); },
  lfav: () => { const v = K.uyg.includes(S.lm); K.uyg = v ? K.uyg.filter(p => p !== S.lm) : K.uyg.concat(S.lm); lbit(v ? "Çıkarıldı" : "Sık kullanılanlara eklendi"); }, lbas: () => { K.uyg = [S.lm].concat(K.uyg.filter(p => p !== S.lm)); lbit("Başa alındı"); }, lklas: d => { const k = K.klas[d.v], v = k.l.includes(S.lm); k.l = v ? k.l.filter(p => p !== S.lm) : k.l.concat(S.lm); lbit(k.ad + (v ? " klasöründen çıkarıldı" : " klasörüne kondu")); },
  klasyeni: d => { if (!duzMu()) return; S.kf = { i: -1, p: d.v ? S.lm : "" }; pencere("klas", `<h2>Yeni klasör</h2><form data-g="klaskay">${alan("k_ad", "Adı", "", 'maxlength="30" placeholder="Müzik, Oyun, İş"')}<button class="ana genis">Kaydet</button></form>`); },
  klasad: d => { if (!duzMu()) return; S.kf = { i: Number(d.v), p: "" }; pencere("klas", `<h2>Klasörün adı</h2><form data-g="klaskay">${alan("k_ad", "Adı", K.klas[d.v].ad, 'maxlength="30"')}<button class="ana genis">Kaydet</button></form>`); },
  klassil: d => { if (!duzMu()) return; const e = K.klas.slice(), x = K.klas.splice(d.v, 1)[0]; S.lk = "sik"; kay(); ciz(); serit(x.ad + " klasörü silindi", "Geri al", () => { K.klas = e; kay(); ciz(); }); },
  ciftekle: () => { if (!duzMu()) return; const one = [DIS.ytm[0], DIS.sp[0], navSecili(), DIS.yt[0]], s = p => one.includes(p) ? one.indexOf(p) : 9, l = UYG().filter(u => !K.cift.includes(u.p)).sort((a, b) => s(a.p) - s(b.p)); pencere("cift", `<h2>Yanında ne açılsın?</h2><p class="not">Seçtiğin uygulama Tatlı Araç'ın yanında, bölünmüş ekranda açılır.</p><div class="ugr">${l.map(u => `<button data-a="ciftkoy" data-v="${kac(u.p)}"><img loading="lazy" src="veri/ikon?p=${encodeURIComponent(u.p)}" alt=""><span>${kac(u.ad)}</span></button>`).join("")}</div>`); },
  ciftkoy: d => { K.cift.push(d.v); lbit("Tatlı Araç + " + uygAd(d.v) + " eklendi"); }, aygit: d => { const a = $("#a_ara"), g = $("#t_sag"); if (a && a.value) { a.value = ""; ayarSuz(); } const e = $$("h2.bs", g)[d.v]; if (e) g.scrollTop += e.getBoundingClientRect().top - g.getBoundingClientRect().top - 8; },
  tyolsil: () => { const y = yolSecili(); if (y) sor("Bu yol silinsin mi?", "Sil", () => { S.yb = y.b; EYLEM.yolsil(); }); }
};
const TAB_GONDER = { klaskay: () => { const ad = deger("k_ad").trim(), f = S.kf; if (!ad) { serit("Bir ad yaz"); return; } if (f.i >= 0) K.klas[f.i].ad = ad; else { K.klas.push({ ad, l: f.p ? [f.p] : [] }); S.lk = "k" + (K.klas.length - 1); } lbit(); } };
const TAB_GIRDI = { l_ara: x => { S.lq = x.value; const e = $("#l_ic"); if (e) { e.innerHTML = launIc(); e.scrollTop = 0; } } };
const ikiKoy = (i, v) => { const l = K.tb.cl; if (l[1 - i] === v) l[1 - i] = l[i]; l[i] = v; kay(); ciz(); };
const TAB_DEGIS = { a_iki: x => { K.tb.iki = x.checked; kay(); ciz(); }, a_ikl0: x => ikiKoy(0, x.value), a_ikl1: x => ikiKoy(1, x.value), a_duzen: x => duzenSec(x.value), a_saat: x => { K.tb.saat = Number(x.value); kay(); }, a_cubuk: x => { K.tb.cubuk = x.checked; kay(); yerel("tamEkran", x.checked); } };
const TAB_IKON = {
  buyut: "M7 14H5v5h5v-2H7zM5 10h2V7h3V5H5zm12 7h-3v2h5v-5h-2zM14 5v2h3v3h2V5z", kucult: "M5 16h3v3h2v-5H5zm3-8H5v2h5V5H8zm6 11h2v-3h3v-2h-5zm2-11V5h-2v5h5V8z", ikili: "M3 5v14h18V5zm2 2h6v10H5zm8 10V7h6v10z", klasor: "M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8z",
  yolcu: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-2.700 0-8 1.300-8 4v2h16v-2c0-2.700-5.300-4-8-4z", radar: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM11 7h2v6h-2zm0 8h2v2h-2z", yuk: "M12 8l-6 6 1.400 1.400L12 10.800l4.600 4.600L18 14z", asa: "M7.400 8.600 12 13.200l4.600-4.600L18 10l-6 6-6-6z"
};
