"use strict";
/* Canlı Dünya — arayüz 6 ekleri: rüzgâr ve sıcaklık katmanı, afet uyarıları (GDACS: fırtına, sel, yanardağ), deniz (dalga, gelgit),
   Çin uzay istasyonu geçişleri, depremin hissedilme tahmini, göktaşı yağmurları takvimi, uçağın yolu, tanıtım, ana ekran kutusu.
   ek.js'ten sonra, uyg.js'ten önce yüklenir. Köprü 4 isteyenler (yeni sunucular, kutu) `YENI()` ile korunur; ötekiler eski APK'da da çalışır. */
const YENI = () => KOPRU >= 4;

// ---- rüzgâr ve sıcaklık (Open-Meteo; yalnız bakılan yerin kaba noktaları gider) ---------------------------------------------------------------
let havaZ = 0, havaYer = null, havaNo = 0;
/** Ekranda görünen yerden en çok 25 nokta; uzaktan bakarken kaba, yakından ince yuvarlanır. */
function havaYerler(k) {
  const ad = k.km > 3000 ? 5 : k.km > 1000 ? 2 : k.km > 300 ? .5 : .1, g = {}, l = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const p = k.nokta(k.g * (i + .5) / 5, k.y * (j + .5) / 5); if (!p || Math.abs(p.la) > 85) continue; const la = Math.round(p.la / ad) * ad, lo = boy180(Math.round(p.lo / ad) * ad), a = la.toFixed(1) + "," + lo.toFixed(1); if (!g[a]) { g[a] = 1; l.push([Number(la.toFixed(1)), Number(lo.toFixed(1))]); } }
  return l;
}
/** Yanıt tek yer için nesne, çok yer için dizidir; sırası sorulan sıradır. Bozuk ya da akıl dışı değerler atılır. */
function havaOku(j, yer) {
  const l = Array.isArray(j) ? j : j && j.current ? [j] : [], y = [];
  for (let i = 0; i < l.length && i < yer.length; i++) { const c = l[i] && l[i].current; if (!c || !sonlu(c.temperature_2m) || c.temperature_2m < -90 || c.temperature_2m > 65) continue; const r = sonlu(c.wind_speed_10m) && c.wind_speed_10m >= 0 && c.wind_speed_10m < 400 ? c.wind_speed_10m : null, d = sonlu(c.wind_direction_10m) ? (c.wind_direction_10m % 360 + 360) % 360 : null;
    y.push({ la: yer[i][0], lo: yer[i][1], v: birim(yer[i][0], yer[i][1]), k: birim(Math.min(89.5, yer[i][0] + .5), yer[i][1]), s: c.temperature_2m, r, y: r != null && d != null ? d : null }); }
  return y;
}
const havaRenk = s => s < 0 ? "#8FD3FF" : s < 10 ? "#BFEFFF" : s < 20 ? "#E6F2A8" : s < 30 ? "#FFD27A" : "#FF8F6B";
async function havaCek(simdi) {
  const k = kure; if (!k || !K.kat.hava || document.hidden) return; const s = Date.now(), uzak = !havaYer || araKm(havaYer.la, havaYer.lo, k.la, k.lo) > k.km * .25 || k.km > havaYer.km * 1.4 || k.km < havaYer.km * .6;
  if (!simdi && (s - havaZ < 6000 || !uzak && s - havaZ < 20 * 6e4)) return; const yer = havaYerler(k); if (!yer.length) return; havaZ = s; havaYer = { la: k.la, lo: k.lo, km: k.km }; const no = ++havaNo;
  try { const l = havaOku(await ag(`https://api.open-meteo.com/v1/forecast?latitude=${yer.map(y => y[0]).join(",")}&longitude=${yer.map(y => y[1]).join(",")}&current=temperature_2m,wind_speed_10m,wind_direction_10m`), yer); if (no !== havaNo || kure !== k) return; if (!l.length) throw 0; k.hava = l; S.havaHata = false; S.havaZ = Date.now(); k.iste(); }
  catch (x) { if (no !== havaNo || kure !== k) return; S.havaHata = true; if (k.hava && Date.now() - (S.havaZ || 0) > 2 * SAAT) { k.hava = null; k.iste(); } }
  ipucu();
}

// ---- afet uyarıları: GDACS (BM ve AB ortak sistemi) — tropik fırtına, sel, yanardağ; EONET listesine eklenir ------------------------------------
let OLAY_E = [], OLAY_G = [], eonetGeldi = false; const GD_TUR = { TC: "severeStorms", VO: "volcanoes", FL: "floods" }, GD_UY = { Orange: "turuncu uyarı", Red: "kırmızı uyarı" };
/** İngilizce ülke adını Türkçeye çevirir: önce depremlerdeki kısa liste, sonra bütün ülke kodları (bir kez kurulur). Bilinmeyen ad olduğu gibi kalır. */
let ULK_HEP = null; function ulkeTam(s) { const t = ulkeTr(s); if (t !== s || !s) return t; if (!ULK_HEP) { ULK_HEP = {}; try { const en = new Intl.DisplayNames(["en"], { type: "region" }), A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"; for (const a of A) for (const b of A) { const k = a + b, e = en.of(k); if (e && e !== k) ULK_HEP[e] = ulke(k); } } catch (x) {} Object.assign(ULK_HEP, { "Viet Nam": "Vietnam", "México": "Meksika", "Democratic Republic of Congo": "Kongo Demokratik Cumhuriyeti", "Türkiye": "Türkiye" }); } return ULK_HEP[s] || s; }
function gdacsOku(j, s) {
  const l = []; for (const f of (j && Array.isArray(j.features) ? j.features : [])) { try { const p = f.properties, c = f.geometry && f.geometry.type === "Point" ? f.geometry.coordinates : null, t = GD_TUR[p.eventtype]; if (!t || !Array.isArray(c) || !sonlu(c[0]) || !sonlu(c[1]) || Math.abs(c[1]) > 90 || Math.abs(c[0]) > 180) continue;
      let z = Date.parse(String(p.todate || p.fromdate) + "Z"); if (!z || z > s + 3 * GUN) continue; z = Math.min(z, s); if (String(p.iscurrent) !== "true" && s - z > 3 * GUN || s - z > 21 * GUN) continue;
      const ulk = String(p.country || "").split(",").map(x => ulkeTam(x.trim())).filter(Boolean).slice(0, 3).join(", "), ham = String(p.name || "").trim();
      let ad = p.eventtype === "TC" ? ham.replace(/^Tropical Cyclone\s+/i, "").replace(/-\d\d$/, "") : p.eventtype === "VO" ? ham.replace(/^Eruption\s*/i, "").trim() : ulk; if (!ad) ad = ulk || OTUR[t][0]; else if (ulk && p.eventtype !== "FL") ad += ", " + ulk; if (GD_UY[p.alertlevel]) ad += " · " + GD_UY[p.alertlevel];
      const o = olayKur({ id: "g" + p.eventtype + p.eventid, c: t, ad: ad.slice(0, 90), z, la: c[1], lo: c[0], yl: [], guc: 0 }); if (o) l.push(o); } catch (x) {} }
  return l.sort((a, b) => b.z - a.z).slice(0, 80);
}
/** Aynı olay iki kaynakta da varsa EONET'teki kalır (fırtınada izlediği yol da vardır). */
function olayBirles() {
  const e = eonetGeldi ? OLAY_E : OLAY.filter(o => !/^g(TC|VO|FL)/.test(o.id)); OLAY = e.concat(OLAY_G.filter(g => !e.some(x => x.c === g.c && araKm(x.la, x.lo, g.la, g.lo) < (g.c === "severeStorms" ? 700 : 60)))).sort((a, b) => b.z - a.z);
  if (kure) { kure.olay = OLAY; if (kure.sec && kure.sec.tur === "olay" && !kure.sec.sak && !OLAY.some(o => o.id === kure.sec.id)) sec(null); kure.iste(); }
}
async function gdacsCek() {
  if (!YENI()) return; let j; try { j = await ag("https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH?eventlist=TC;FL;VO&fromdate=" + new Date(Date.now() - 21 * GUN).toISOString().slice(0, 10) + "&alertlevel=green;orange;red"); if (!j || !Array.isArray(j.features)) throw 0; } catch (x) { S.gdHata = true; return; }
  S.gdHata = false; S.gdZ = Date.now(); OLAY_G = gdacsOku(j, Date.now()); olayBirles(); if (S.sekme === "olay" && !S.yol.length && !S.pencere) ciz(); onbYaz();
}

// ---- deniz: dalga yüksekliği ve gelgit (Open-Meteo deniz modeli; kıyıdan uzak yerde boş döner) -------------------------------------------------
/** Saatler yerin kendi saatiyle gelir; `ofs` saniyedir. Gelgit yalnız fark 30 cm'yi geçiyorsa bildirilir (Akdeniz'de geçmez). */
function denizOku(j, s) {
  const h = j && j.hourly, of = j && sonlu(j.utc_offset_seconds) ? j.utc_offset_seconds : 0; if (!h || !Array.isArray(h.time)) return null; const t = h.time.map(x => Date.parse(x + ":00Z") - of * 1000), dl = Array.isArray(h.wave_height) ? h.wave_height : [], sl = Array.isArray(h.sea_level_height_msl) ? h.sea_level_height_msl : [];
  let i0 = -1; for (let i = 0; i < t.length; i++) if (t[i] && t[i] <= s) i0 = i; if (i0 < 0 || s - t[i0] > 2 * SAAT) return null; const y = { dalga: sonlu(dl[i0]) && dl[i0] >= 0 && dl[i0] < 30 ? dl[i0] : null, ofs: of, fark: 0, tepe: 0, dip: 0 }, p = [];
  for (let i = i0; i < Math.min(t.length, i0 + 26); i++) if (sonlu(sl[i]) && Math.abs(sl[i]) < 20) p.push([t[i], sl[i]]);
  if (p.length >= 12) { let en = p[0][1], az = p[0][1]; for (const x of p) { en = Math.max(en, x[1]); az = Math.min(az, x[1]); } y.fark = en - az; if (y.fark >= .3) for (let i = 1; i < p.length - 1; i++) { if (!y.tepe && p[i][1] >= p[i - 1][1] && p[i][1] > p[i + 1][1]) y.tepe = p[i][0]; if (!y.dip && p[i][1] <= p[i - 1][1] && p[i][1] < p[i + 1][1]) y.dip = p[i][0]; } }
  return y.dalga == null && !y.tepe && !y.dip ? null : y;
}
async function denizCek(s, b) { if (!YENI()) return; try { const d = denizOku(await ag(`https://marine-api.open-meteo.com/v1/marine?latitude=${s.la}&longitude=${s.lo}&hourly=sea_level_height_msl,wave_height&forecast_days=2&timezone=auto`), Date.now()); if (d && S.havaB === b) { b.deniz = d; bilgiYaz(); } } catch (x) {} }
const denizSaat = (z, d) => z ? "yaklaşık " + new Date(z + d.ofs * 1000).toISOString().slice(11, 16) : "";
const denizSat = v => { const d = v && v.deniz; return d ? [["Yakın denizde dalga", d.dalga != null ? sayi(d.dalga, 1) + " m" : ""], ["Deniz en yüksek", denizSaat(d.tepe, d)], ["Deniz en alçak", denizSaat(d.dip, d)]] : []; };
const denizNot = v => v && v.deniz && (v.deniz.tepe || v.deniz.dip) ? `<p class="not">Gelgit saatleri model tahminidir (seviye farkı yaklaşık ${sayi(v.deniz.fark, 1)} m), kıyının biçimine göre kayar. Denize girerken yerel uyarılara bak.</p>` : "";

// ---- Çin uzay istasyonu (Tiangong): yörünge SatNOGS'tan, geçişler telefonda hesaplanır ---------------------------------------------------------
let ORB2 = null, GCS2 = {};
const tle2Olur = (a, b) => { if (typeof a !== "string" || typeof b !== "string" || !/^1 48274/.test(a) || !/^2 48274/.test(b) || a.length < 68 || b.length < 68) return false; const o = yorunge(a, b); return !!o && Math.abs(Date.now() - o.z) < 30 * GUN && o.a > YER + 250 && o.a < YER + 600; };
async function uyduCek() {
  if (!YENI()) return; if (K.tle2 && !tle2Olur(K.tle2.a, K.tle2.b)) K.tle2 = null;
  if (!K.tle2 || Date.now() - K.tle2.z > 12 * SAAT) { try { const j = await ag("https://db.satnogs.org/api/tle/?norad_cat_id=48274&format=json"), t = Array.isArray(j) ? j[0] : null; if (t && tle2Olur(t.tle1, t.tle2)) { K.tle2 = { a: t.tle1, b: t.tle2, z: Date.now() }; kaydet(); } } catch (x) {} }
  ORB2 = K.tle2 && Date.now() - K.tle2.z < 20 * GUN ? yorunge(K.tle2.a, K.tle2.b) : null; GCS2 = {}; if (S.sekme === "ust" && !S.yol.length) ustYaz();
}
function uyduH(Y, kay) {
  if (!ORB2 || !Y) return ""; const s = Date.now(), a = [Y.la.toFixed(2), Y.lo.toFixed(2), ORB2.z, Math.floor(s / 3e5)].join(); if (!GCS2[a]) { GCS2 = {}; GCS2[a] = gecisler(ORB2, Y.la, Y.lo, s, 6); } const g = GCS2[a].filter(x => x.son > s).slice(0, 3);
  return `<h2 class="bs">Çin uzay istasyonu (Tiangong)</h2>${g.length ? `<div class="grp">${g.map(x => `<div class="gk"><span class="ok0">${ik("uydu")}</span><span><b>${kac(basHarf(gecisYaz(x, kay).split(",")[0]))}</b><small>${kac(basHarf(yonAd(x.basYon)))} yönünden gelir, ${kac(yonAd(x.enYon))} yönünde en yüksek, ${Math.max(1, Math.round((x.son - x.bas) / 6e4))} dakika</small></span><em>${Math.round(x.enYuk)}°</em></div>`).join("")}</div><p class="not">Uluslararası istasyondan biraz sönük, yine de çıplak gözle görülür. Saatler birkaç dakika kayabilir.</p>` : '<p class="not">Önümüzdeki 6 günde buradan görülebilecek geçiş yok.</p>'}`;
}

// ---- depremin hissedilme tahmini: kaba, abartısız; ölçüm ya da uyarı değildir ------------------------------------------------------------------
/** Sığ bir depremin insanlarca hissedilebileceği kaba uzaklık (km), 10'a yuvarlanır. 2,5'tan küçükler genellikle hissedilmez. */
function hisKm(b) { const T = [[2.5, 0], [3, 20], [4, 80], [5, 200], [6, 400], [7, 700], [8, 1100]]; if (!(b >= 2.5)) return 0; if (b >= 8) return 1100; for (let i = 1; i < T.length; i++) if (b <= T[i][0]) { const a = T[i - 1], c = T[i]; return Math.round((a[1] + (c[1] - a[1]) * (b - a[0]) / (c[0] - a[0])) / 10) * 10; } return 0; }
function hisYaz(d, km) {
  const r = hisKm(d.b); if (!r) return "Bu büyüklükteki depremler genellikle hissedilmez."; let m = "Bu büyüklükte sığ bir deprem kabaca " + sayi(r) + " km'ye kadar hissedilebilir" + (d.der > 70 ? "; derin olduğu için daha hafif ama daha geniş bir alanda duyulmuş olabilir" : "") + ".";
  if (km != null) m += km <= r * .6 ? " Bulunduğun yerde hissedilmiş olabilir." : km <= r * 1.3 ? " Bulunduğun yerde hafifçe hissedilmiş olabilir." : " Bulunduğun yerde büyük olasılıkla hissedilmedi."; return m + " Zemine ve binaya göre değişen bir tahmindir, ölçüm değildir.";
}

// ---- göktaşı yağmurları takvimi ----------------------------------------------------------------------------------------------------------------
const YAG_TR = { Quadrantid: "Quadrantidler", Lirid: "Liridler", "Eta Aquarid": "Eta Akvaridler", Perseid: "Perseidler", Orionid: "Orionidler", Leonid: "Leonidler", Geminid: "Geminidler", Ursid: "Ursidler" };
const yagAd = x => YAG_TR[x.ad] || x.ad, yagKac = (z, s) => { const g = Math.round((new Date(z).setHours(0, 0, 0, 0) - new Date(s).setHours(0, 0, 0, 0)) / GUN); return g <= 0 ? "bu gece" : g === 1 ? "yarın gece" : g + " gün sonra"; };
const yagL = s => yagmurSira(s).filter(x => x.z < s + 366 * GUN).sort((a, b) => a.z - b.z);
const goktasiS = { ciz: () => { const s = Date.now(), l = yagL(s);
  return `${ust("Göktaşı yağmurları")}<p class="not">Yılın belli gecelerinde gökyüzünde her zamankinden çok “kayan yıldız” görülür. Dürbün gerekmez; ışıktan uzak, açık bir yer yeter.</p><div class="grp">${l.map(x => { const a = aydin(x.z); return `<div class="gk"><span class="ok0">${ik("yildiz")}</span><span><b>${kac(yagAd(x))}</b><small>${tarihYaz(x.z)} sabaha karşı · ${yagKac(x.z, s)}<br>Ay %${Math.round(a * 100)} aydınlık${a > .6 ? ", sönük olanlar görünmez" : a < .3 ? ", gökyüzü karanlık olacak" : ""}</small></span><em><span>saatte</span>${x.n}</em></div>`; }).join("")}</div><p class="not">Sağdaki sayı, karanlık ve açık bir gökyüzünde en iyi saatte görülebilecek en çok göktaşıdır; şehir ışıklarında çok daha azı görülür. En iyi zaman gece yarısından sonradır. Tarihler yıldan yıla bir gün kayabilir.</p>`; } };

// ---- seçilen uçağın yolu: kalkış ile varış arasındaki en kısa yay ------------------------------------------------------------------------------
function rotaIz(a, b) { const p = birim(a[0], a[1]), q = birim(b[0], b[1]), d = Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2]))); if (!(d > 1e-4) || d > 3.1) return null; const l = []; for (let i = 0; i <= 48; i++) { const t = i / 48, x = Math.sin((1 - t) * d) / Math.sin(d), y = Math.sin(t * d) / Math.sin(d); l.push([p[0] * x + q[0] * y, p[1] * x + q[1] * y, p[2] * x + q[2] * y]); } return l; }

// ---- ana ekran kutusu: bilinen son deprem (köprü 4) ---------------------------------------------------------------------------------------------
let kutuNo = "";
function kutuYaz() { if (!YENI() || !yerelVar("kutuTazele")) return; const l = DEP.filter(e => e.tr), e = l.filter(x => x.b >= 3)[0] || l[0]; if (!e || e.id === kutuNo) return; kutuNo = e.id; yerel("yazAd", "kutu", JSON.stringify({ b: e.b, ad: e.ad, z: e.z })); yerel("kutuTazele"); }

// ---- tanıtım -----------------------------------------------------------------------------------------------------------------------------------
const TANIT = [["Küreyi döndür", "Parmağınla çevir, iki parmağınla yaklaş ya da uzaklaş. Bir uçağa, depreme ya da şehre dokununca ayrıntısı açılır."], ["Neler görünsün?", "Sağ üstteki katman düğmesinden uçakları, yağmuru, bulutları, depremleri, rüzgârı açıp kapatabilirsin. Büyüteçle şehir, ilçe ya da ülke ara."], ["Bilmen gerekenler", "Bilgiler internetten, kamuya açık kaynaklardan gelir; birkaç dakika gecikebilir, her uçak görünmeyebilir. Deprem bildirimi deprem olduktan sonra haber verir, erken uyarı değildir. Yerin yalnız çevrendekileri sormak için kullanılır."]];
function tanit(i) { i = Math.max(0, Math.min(TANIT.length - 1, Number(i) || 0)); const son = i === TANIT.length - 1; if (!K.tanit) { K.tanit = true; kaydet(); const e = $("#t_tnt"); if (e) e.hidden = true; }
  pencere("tanit", `<div class="tnn">${TANIT.map((_, j) => `<i class="${j === i ? "sec" : ""}"></i>`).join("")}</div><h2>${TANIT[i][0]}</h2><p>${TANIT[i][1]}</p><button class="ana genis" data-a="${son ? "kapat" : "tanit"}" data-v="${i + 1}">${son ? "Başla" : "Devam"}</button>${son ? "" : '<button class="bag tek" data-a="kapat">Atla</button>'}`); }
const tanitH = () => K.tanit ? "" : `<div class="tnt" id="t_tnt"><span>İlk kez mi açıyorsun? Küreyi parmağınla döndür.</span><button class="bag" data-a="tanit" data-v="0">Nasıl kullanılır?</button><button class="yu" data-a="tanitkapat" aria-label="Kapat">${ik("kapat")}</button></div>`;
const YENI_EYLEM = { tanit: d => tanit(d.v), tanitkapat: () => { K.tanit = true; kaydet(); const e = $("#t_tnt"); if (e) e.hidden = true; },
  kutuekle: () => { if (!YENI() || !yerelVar("kutuEkle")) { pencere("kutu", '<h2>Ana ekrana kutu ekle</h2><p>Son depremi ana ekranda gösteren kutu, uygulamanın 1.3 sürümüyle gelir. Ayarlar’dan güncellemeye bak.</p><button class="ana genis" data-a="kapat">Tamam</button>'); return; } kutuNo = ""; kutuYaz(); if (yerel("kutuEkle") === true) serit("Telefonun açtığı pencerede “Ekle”ye dokun"); else pencere("kutu", '<h2>Ana ekrana kutu ekle</h2><p>Ana ekranda boş bir yere uzun bas, “Araçlar” ya da “Widget”ı seç, listeden Canlı Dünya’yı bulup sürükle.</p><button class="ana genis" data-a="kapat">Tamam</button>'); } };
