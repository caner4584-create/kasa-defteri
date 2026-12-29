"use strict";
/* Harita kartı: OpenStreetMap döşemeleri (veri/doseme, Doseme.java önbelleği). Ortada araç; kaydırılır, iki parmakla yakınlaşır,
   kuzey ya da gidiş yönü yukarı. Üstünde kayıtlı yerler, park yeri ve o sürüşün izi. Yalnız görünen döşemeler istenir. */
const HARVAR = yerelVar("harita"), haritaMi = () => HARVAR && (TAB ? tabHaritaVar() : K.gorunum !== "gosterge");
/** Haritanın üstüne çizen ek katmanlar (radar işaretleri, arama sonuçları). Her öğe: { ciz(hedefElement, konumdanPiksele, zoom, o) }; ayrıntı README'de. */
window.harKat = [];
/** Araçla birlikte ilerleyen harita ekranda mı: sürüş ekranı ya da tabletin yan haritası (tablet.js). */
const harAna = () => S.sekme === "surus" && !S.yol.length || TAB && !!$("#t_pan");
/** Enlem ve boylamın döşeme ızgarasındaki yeri (kesirli). */
const dosXY = (la, lo, z) => { const n = Math.pow(2, z), r = Math.max(-85, Math.min(85, la)) * Math.PI / 180; return [(lo + 180) / 360 * n, (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n]; };
/** Izgaradaki yerin enlem ve boylamı. */
const dosLL = (x, y, z) => { const n = Math.pow(2, z); return [Math.atan(Math.sinh(Math.PI * (1 - 2 * y / n))) * 180 / Math.PI, x / n * 360 - 180]; };
const HAR = { serb: null, sig: null, dok: 0, aci: 0, yon: null, iz: [], adim: 25, yz: 0, tik: 0, sur: null, cim: 0, raf: 0, hata: {} }, PAR = {};
/** Yoğun ekranda bir kat yakın döşeme yarı boyda çizilir: yazılar net olur. Dört kat döşeme demek, ayardan kapatılır. */
const keskinMi = () => K.keskin !== false && (window.devicePixelRatio || 1) >= 1.5;
const harGece = () => K.harTema === "koyu" || K.harTema !== "acik" && (YER ? geceMi(Date.now(), YER.lat, YER.lon) : (s => s < 7 || s >= 19)(new Date().getHours()));
const YONAD = ["K", "KD", "D", "GD", "G", "GB", "B", "KB"], yonAd = a => YONAD[Math.round(((a % 360) + 360) % 360 / 45) % 8];
/** Gidiş yönü: giderken uydudan, dururken telefonun pusulasından. */
const yonSimdi = () => YER && YER.hiz > 1.5 && YER.yon != null ? YER.yon : PUS != null ? PUS + (YER && YER.sapma || 0) : HAR.yon;
const pusMetni = () => { if (!YER) return ""; const y = yonSimdi(); return (y == null ? "" : yonAd(y)) + (YER.yuk != null && YER.dog <= 40 ? (y == null ? "" : " · ") + sayi(YER.yuk, 0) + " m" : ""); };

// ---- sürüşün izi ---------------------------------------------------------------------------------------------------
/** Servisin tuttuğu izi alır (1.5); eski sürümde iz sayfada birikir. Servisinki eksiksizdir (sayfa arkadayken de yazar), geldiyse o geçerlidir. */
function izCek() { if (!D.acik) { HAR.iz = []; HAR.adim = 25; return; } if (!yerelVar("iz")) return; const l = cozJ(yerel("iz"), null); if (Array.isArray(l) && l.length) HAR.iz = l; }
function izEkle(y) {
  if (!D.acik || y.dog > 60 || !(y.hiz > .8) && HAR.iz.length) return; const s = HAR.iz[HAR.iz.length - 1]; if (s && uzak(s[0], s[1], y.lat, y.lon) * 1000 < HAR.adim) return;
  if (HAR.iz.length >= 1200) { HAR.iz = HAR.iz.filter((x, i) => i % 2 === 0); HAR.adim *= 2; } HAR.iz.push([y.lat, y.lon]);
}

/** İnmeyen döşeme gizlenir; internet gelmiş olabilir diye 20 saniye sonra (en çok beş kez) yeniden denenir. */
function dosHata(r) { r.style.visibility = "hidden"; if (Object.keys(HAR.hata).length > 400) HAR.hata = {}; const n = HAR.hata[r.id] = (HAR.hata[r.id] || 0) + 1; if (n > 5) return; setTimeout(() => { if (!r.parentNode) return; r.remove(); if (!document.hidden) haritaCiz(); }, 20000); }

// ---- çizim -----------------------------------------------------------------------------------------------------------
function haritaCiz() {
  const e = $("#t_har"); if (!e || !YER && !HAR.sig) return;
  // Yer henüz bilinmiyorsa (kapalı garaj) seçilen yer yine de gösterilir; araç oku çizilmez.
  const YERI = YER || { lat: HAR.sig.lat, lon: HAR.sig.lon, hiz: 0, dog: 9999 }; const b = $("#t_hbek"); if (b) b.remove();
  // Küçük penceredeyken ya da uygulama arkadayken harita görünmez: boşuna döşeme indirilmez.
  if (document.hidden || document.documentElement.classList.contains("pip")) return;
  // Sürerken kaydırılan harita 15 saniye dokunulmayınca araca döner.
  if (HAR.serb && D.acik && !HAR.sur && Date.now() - HAR.dok > 15000) HAR.serb = null;
  // Yol tarifi (yol.js): HAR.sig bütün yolu ekrana sığdıran görünümdür (önizleme; tarifte kısa süreliğine). Tarif sürerken araç yola oturtulur ve gidiş yönü yukarıdadır.
  if (HAR.sig && !HAR.sig.kal && Date.now() > RH.gost) HAR.sig = null;
  const sg = HAR.sig, reh = !!RH.st && !sg && harAna(), ra = reh ? rotaArac() : null, arac = ra || YERI;
  const z = sg ? sg.z : K.zum || 16, w = e.clientWidth, h = e.clientHeight, gider = YERI.hiz > 1.5 && YERI.yon != null; if (gider && (YERI.hiz > 3 || HAR.yon == null)) HAR.yon = YER.yon; if (!w || !h) return;
  const takip = !HAR.serb && !sg, m = sg || HAR.serb || arac, ax = w / 2, ay = h * (reh && takip ? .66 : D.acik && takip ? .58 : .5), donuk = takip && (reh ? !RH.kuzey : K.harYon === "yon"), yonu = ra ? ra.yon : HAR.yon, hedef = donuk && yonu != null ? -yonu : 0;
  const eski = HAR.aci; HAR.aci += ((hedef - HAR.aci) % 360 + 540) % 360 - 180;
  // Döşemeler ekranın gerçek noktalarına oturtulur; yoksa yoğun ekranda aralarında ince çizgi görünür.
  const ks = keskinMi(), zt = ks ? z + 1 : z, ts = ks ? 128 : 256, n = Math.pow(2, zt), c = dosXY(m.lat, m.lon, z), dp = window.devicePixelRatio || 1, otur = v => Math.round(v * dp) / dp, sol = otur(c[0] * 256 - ax), ust = otur(c[1] * 256 - ay), gor = {};
  // Dönük haritada yalnız ekrana düşen döşemeler istenir (dönüş sürerken eski açıdakiler de): çevreleyen karenin hepsi değil.
  const egri = a => Math.abs(Math.sin(a * Math.PI / 360)) > .004, acilar = egri(eski) || egri(HAR.aci) ? eski === HAR.aci ? [eski] : [eski, HAR.aci] : [], pay = 12;
  const cevir = (x, y, a) => { const r = a * Math.PI / 180, c2 = Math.cos(r), s2 = Math.sin(r); return [ax + (x - ax) * c2 - (y - ay) * s2, ay + (x - ax) * s2 + (y - ay) * c2]; };
  const kutu = l => [Math.min.apply(0, l.map(q => q[0])), Math.min.apply(0, l.map(q => q[1])), Math.max.apply(0, l.map(q => q[0])), Math.max.apply(0, l.map(q => q[1]))];
  // Her açı için ekranın haritadaki çerçevesi; kuzey yukarıdayken ekranın kendisi.
  const cerc = acilar.map(a => kutu([[0, 0], [w, 0], [0, h], [w, h]].map(q => cevir(q[0], q[1], -a))));
  const gorur = (px, py) => acilar.some((a, n) => { const k = cerc[n]; if (px + ts < k[0] - pay || px > k[2] + pay || py + ts < k[1] - pay || py > k[3] + pay) return false; const t = kutu([[px, py], [px + ts, py], [px, py + ts], [px + ts, py + ts]].map(q => cevir(q[0], q[1], a))); return !(t[2] < -pay || t[0] > w + pay || t[3] < -pay || t[1] > h + pay); });
  let x0 = 0, y0 = 0, x1 = w, y1 = h; if (acilar.length) { const k = kutu(cerc.map(q => [q[0], q[1]]).concat(cerc.map(q => [q[2], q[3]]))); x0 = k[0] - pay; y0 = k[1] - pay; x1 = k[2] + pay; y1 = k[3] + pay; }
  for (let i = Math.floor((sol + x0) / ts); i <= Math.floor((sol + x1) / ts); i++) for (let j = Math.floor((ust + y0) / ts); j <= Math.floor((ust + y1) / ts); j++) {
    if (j < 0 || j >= n || acilar.length && !gorur(i * ts - sol, j * ts - ust)) continue; const id = "d" + zt + "_" + i + "_" + j; gor[id] = 1; let r = document.getElementById(id);
    if (!r) { r = new Image(); r.id = id; r.alt = ""; r.draggable = false; if (ks) r.className = "ks"; r.onerror = () => dosHata(r); r.src = "veri/doseme?k=" + zt + "/" + ((i % n + n) % n) + "/" + j; e.appendChild(r); }
    r.style.transform = `translate(${otur(i * ts - sol)}px,${otur(j * ts - ust)}px)`;
  }
  for (const r of Array.from(e.children)) if (!gor[r.id]) r.remove();
  const don = `rotate(${HAR.aci.toFixed(1)}deg)`, mer = `${ax}px ${ay}px`; e.style.transformOrigin = mer; e.style.transform = HAR.aci ? don : "";
  const P = (la, lo) => { const q = dosXY(la, lo, z); return [q[0] * 256 - sol, q[1] * 256 - ust]; }, ic = p => p[0] > x0 - 40 && p[0] < x1 + 40 && p[1] > y0 - 40 && p[1] < y1 + 60;
  const k = $("#t_hkat"); if (k) {
    let s = ""; const iz = D.acik && !RH.st && !sg ? HAR.iz : [];
    if (iz.length) { const ad = Math.ceil(iz.length / 300), l = []; for (let i = 0; i < iz.length; i += ad) { const p = P(iz[i][0], iz[i][1]); l.push(p[0].toFixed(1) + "," + p[1].toFixed(1)); } const p = P(YERI.lat, YERI.lon); l.push(p[0].toFixed(1) + "," + p[1].toFixed(1)); s += `<svg class="hizc" aria-hidden="true"><polyline points="${l.join(" ")}"/></svg>`; }
    const ters = `rotate(${(-HAR.aci).toFixed(1)}deg)`, ig = (p, c2, h2) => `<i class="hy ${c2}" style="left:${p[0].toFixed(0)}px;top:${p[1].toFixed(0)}px;transform:translate(-50%,-100%) ${ters}">${h2}</i>`;
    K.yerler.forEach(y => { if (y.lat == null) return; const p = P(y.lat, y.lon); if (ic(p)) s += ig(p, "", ik(YT[y.tur])); });
    if (PARK && !D.acik) { const p = P(PARK.lat, PARK.lon); if (ic(p)) s += ig(p, "hp", ik("park")); }
    s = rotaKat({ z, sol, ust, x0, y0, x1, y1, P, ig }) + s;
    if (k.innerHTML !== s) k.innerHTML = s; k.style.transformOrigin = mer; k.style.transform = HAR.aci ? don : "";
  }
  katCiz({ P, z, mer, w, h, ic });
  const ok = $("#t_hok"); if (ok && !YER) ok.hidden = true; else if (ok) {
    ok.hidden = false; if (takip) { ok.style.left = "50%"; ok.style.top = (reh ? 66 : D.acik ? 58 : 50) + "%"; } else { const p = P(arac.lat, arac.lon); ok.style.left = Math.round(p[0]) + "px"; ok.style.top = Math.round(p[1]) + "px"; }
    const oy = ra ? ra.yon : gider ? YER.yon : null; ok.style.transform = `translate(-50%,-50%) rotate(${oy != null ? Math.round(oy + hedef) : 0}deg)`; ok.classList.toggle("nokta", oy == null);
  }
  harDurum();
}
/** Ek katmanlar: her birinin kendi div'i vardır, içini katman doldurur. Biri hata verirse harita ve öbürleri etkilenmez. */
function katCiz(c) {
  const e = $("#t_hek"); if (!e) return; e.style.transformOrigin = c.mer; e.style.transform = HAR.aci ? `rotate(${HAR.aci.toFixed(1)}deg)` : "";
  while (e.children.length < window.harKat.length) e.appendChild(document.createElement("div")); while (e.children.length > window.harKat.length) e.lastChild.remove();
  window.harKat.forEach((k, i) => { try { k.ciz(e.children[i], c.P, c.z, { aci: HAR.aci, w: c.w, h: c.h, ic: c.ic }); } catch (x) { e.children[i].innerHTML = ""; } });
}
/** Haritanın üstündeki küçük göstergeler: gündüz ya da gece görünümü, pusula, rakım, sinyal. */
function harDurum() {
  const kart = $(".hrt"); if (!kart) return; kart.classList.toggle("gndz", !harGece());
  const bayat = !!(D.acik && HAR.yz && Date.now() - HAR.yz > 12000), ok = $("#t_hok"); if (ok) ok.classList.toggle("bayat", bayat);
  const o = $("#t_hort"); if (o) o.hidden = !HAR.serb; const i = $("#t_hpsl svg"); if (i) i.style.transform = `rotate(${HAR.aci.toFixed(1)}deg)`; const d = $("#t_hpsl"); if (d) d.classList.toggle("sec", RH.st ? !RH.kuzey : K.harYon === "yon");
  const p = $("#t_hpus"); if (p) { const s = bayat ? "Uydu sinyali bekleniyor" : pusMetni(); if (p.textContent !== s) p.textContent = s; p.hidden = !s; p.classList.toggle("uy", bayat); }
}
window.addEventListener("resize", () => setTimeout(haritaCiz, 150));

// ---- dokunma: kaydırma ve iki parmakla yakınlaşma; yerinden oynamayan dokunuş navigasyonu açar ----------------------------
/** Tabletin yan haritasında yerler ekrana sığdırılmış mı: o görünüm kaydırılıp yakınlaştırılabilir, sürüşün yakınlığı değişmez. */
const panSig = () => TAB && !!HAR.sig && !!HAR.sig.kal && !!$("#t_pan");
const parAra = () => { const l = Object.keys(PAR).map(k => PAR[k]); return l.length < 2 ? 0 : Math.sqrt(Math.pow(l[0].x - l[1].x, 2) + Math.pow(l[0].y - l[1].y, 2)); };
/** Dokunuş sayılmayan basış: parmak oynadıysa, iki parmaksa ya da uzun basıldıysa navigasyon açılmaz. */
const parTemiz = () => { for (const k of Object.keys(PAR)) delete PAR[k]; HAR.sur = null; HAR.cim = 0; };
document.addEventListener("pointerdown", v => {
  const e = v.target.closest ? v.target.closest("#t_har") : null; if (!e || !YER) return; const su = Date.now();
  // Yolun önizlemesi kaydırılmaz; tarifte bütün yol gösterilirken dokununca araca dönülür.
  if (HAR.sig && !panSig()) { if (HAR.sig.kal) return; HAR.sig = null; HAR.tik = su; haritaCiz(); return; }
  // Kalkışı kaçan parmak (araya başka pencere girdi) sonsuza dek "iki parmak" saydırmasın.
  for (const k of Object.keys(PAR)) if (su - PAR[k].z > 8000) delete PAR[k];
  PAR[v.pointerId] = { x: v.clientX, y: v.clientY, z: su }; const n = Object.keys(PAR).length;
  if (n === 1) {
    let m = HAR.serb;
    // Takipteyken ekranın ortası aracın biraz ilerisidir; harita dönükse o yön kuzey değil, gidiş yönüdür.
    if (panSig()) m = { lat: HAR.sig.lat, lon: HAR.sig.lon };
    if (!m) { const z = K.zum || 16, ar = RH.st && rotaArac() || YER, c = dosXY(ar.lat, ar.lon, z), d = e.clientHeight * (RH.st ? .16 : D.acik ? .08 : 0) / 256, a = HAR.aci * Math.PI / 180, q = dosLL(c[0] - d * Math.sin(a), c[1] - d * Math.cos(a), z); m = { lat: q[0], lon: q[1] }; }
    HAR.sur = { x: v.clientX, y: v.clientY, m, oyn: false, z: su };
  } else if (n === 2) { HAR.cim = parAra(); if (HAR.sur) HAR.sur.oyn = true; HAR.tik = su; }
});
document.addEventListener("pointermove", v => {
  if (!PAR[v.pointerId]) return; PAR[v.pointerId] = { x: v.clientX, y: v.clientY, z: Date.now() };
  if (Object.keys(PAR).length >= 2) { const a = HAR.cim ? parAra() / HAR.cim : 1; if (a > 1.4 || a < .71) { EYLEM.zum({ v: a > 1 ? 1 : -1 }); HAR.cim = parAra(); } HAR.tik = HAR.dok = Date.now(); return; }
  const s = HAR.sur; if (!s) return; const dx = v.clientX - s.x, dy = v.clientY - s.y; if (!s.oyn && Math.abs(dx) + Math.abs(dy) < 10) return; s.oyn = true;
  const ps = panSig(), z = ps ? HAR.sig.z : K.zum || 16, c = dosXY(s.m.lat, s.m.lon, z), q = dosLL(c[0] - dx / 256, c[1] - dy / 256, z); if (ps) HAR.sig = Object.assign({}, HAR.sig, { lat: q[0], lon: q[1] }); else HAR.serb = { lat: q[0], lon: q[1] }; HAR.dok = HAR.tik = Date.now(); if (!HAR.raf) HAR.raf = requestAnimationFrame(() => { HAR.raf = 0; haritaCiz(); });
});
const parBit = v => { if (!PAR[v.pointerId]) return; delete PAR[v.pointerId]; const s = HAR.sur; if (s && s.oyn) HAR.tik = HAR.dok = Date.now(); else if (s && Date.now() - s.z > 600) HAR.tik = Date.now(); if (!Object.keys(PAR).length) { HAR.sur = null; HAR.cim = 0; } };
document.addEventListener("pointerup", parBit); document.addEventListener("pointercancel", parBit);
document.addEventListener("visibilitychange", () => { if (document.hidden) parTemiz(); });

function harIzin() { izin("konum", v => { if (v) yerel("yerIste", !D.acik && !RH.st); else serit("Konum izni verilmedi", "Ayarı aç", () => yerel("ayarAc", "uygulama")); if (S.sekme === "surus" && !S.yol.length && !S.pencere) ciz(); }); }
/** Harita ilk kez göründüğünde konum izni bir kez kendiliğinden sorulur; sonrası karttaki düğmeyle. */
function harIlkIzin() { if (!haritaMi() || K.konumSor || S.pencere || S.sekme !== "surus" || yerel("izinVar", "konum")) return; K.konumSor = 1; kaydet(); harIzin(); }
const harBekH = () => !yerel("izinVar", "konum") ? `<button class="iki" data-a="harizin">Haritayı görmek için konum izni ver</button>` : S.yerKapali ? `<button class="iki" data-a="ayarac" data-v="konum">${cz("Telefonun konumu kapalı")}. Açmak için dokun</button>` : "<span>Yerin bulunuyor…</span>";
/** Harita ve üstündekiler. o.hizsiz: hız kutusu ve başlat düğmesi olmadan (tablette ayrı yerdeler); o.ban: yeşil dönüş şeridi olmasın; o.ek: eklenecek düğmeler. */
const haritaH = o => { o = o || {}; const rh = RH.st && !o.bansiz; return `<div class="hrt ${D.acik ? "" : "dur"}${harGece() ? "" : " gndz"}${rh ? " rh" : ""}"${o.kim ? "" : ' id="t_gost"'}>${rh ? rotaBanH() : ""}<div id="t_har" data-a="haritaac"></div><div id="t_hkat"></div><div id="t_hek" aria-hidden="true"></div><div id="t_hok" hidden>${ik("okyon")}</div>${YER || o.bansiz ? "" : `<div class="hbek" id="t_hbek">${harBekH()}</div>`}<div class="hsol"><button id="t_hpsl" data-a="haryon" aria-label="Harita yönü: kuzey ya da gidiş yönü yukarı"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#FF5A4D" d="M12 2 7.5 12h9z"/><path fill="#E8EDF3" d="M7.5 12 12 22l4.5-10z"/></svg></button><small id="t_hpus" hidden></small></div><div class="hzum"><button data-a="zum" data-v="1" aria-label="Yakınlaş">+</button><button data-a="zum" data-v="-1" aria-label="Uzaklaş">−</button></div><button class="hort" id="t_hort" data-a="ortala" aria-label="Araca dön" hidden>${ik("hedef")}</button>${o.ek || ""}<small class="hatf">© OpenStreetMap</small>${o.bansiz ? "" : `<div class="hlim${!o.hizsiz && D.acik ? " hbv" : ""}" id="t_hlim">${limitH()}</div>`}${o.hizsiz ? "" : D.acik ? `<div class="hiz hb" data-a="sinirsec"><b id="t_hiz">–</b><small>km/sa</small><p id="t_yol"></p></div>` : `<button class="mars" data-a="basla">${ik("guc")}Sürüşü başlat</button>`}</div>`; };
const HAR_EYLEM = {
  haritaac: () => { if (TAB && $("#t_pan")) return; if (!YER || Date.now() - HAR.tik < 450 || RH.st) return; const m = HAR.serb || YER, a = `geo:${m.lat.toFixed(5)},${m.lon.toFixed(5)}?z=${K.zum || 16}`; if (!(yerelVar("uygBag") && yerel("uygBag", navSecili(), a) === true) && yerel("ac", a) !== true) serit("Harita uygulaması bulunamadı"); },
  zum: d => { if (panSig()) { HAR.sig = Object.assign({}, HAR.sig, { z: Math.max(5, Math.min(18, HAR.sig.z + Number(d.v))) }); haritaCiz(); return; } const z = Math.max(11, Math.min(18, (K.zum || 16) + Number(d.v))); if (HAR.sig && !HAR.sig.kal) HAR.sig = null; if (z === K.zum) return; K.zum = z; kay(); haritaCiz(); },
  ortala: () => { HAR.serb = null; if (HAR.sig && !HAR.sig.kal) HAR.sig = null; haritaCiz(); },
  haryon: () => { if (RH.st) { RH.kuzey = !RH.kuzey; HAR.serb = null; HAR.sig = null; haritaCiz(); serit(RH.kuzey ? "Kuzey yukarıda" : "Gidiş yönü yukarıda"); return; } K.harYon = K.harYon === "yon" ? "kuzey" : "yon"; HAR.serb = null; kay(); haritaCiz(); serit(K.harYon === "yon" ? "Gidiş yönü yukarıda" : "Kuzey yukarıda"); },
  harizin: harIzin
};
