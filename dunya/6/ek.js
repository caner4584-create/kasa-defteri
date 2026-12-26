"use strict";
/* Canlı Dünya — arayüz 4 ekleri: çevrimdışı önbellek ve "son güncelleme" damgaları, internetten yer arama, bulut katmanı ve zaman çubuğu,
   kutup ışığı (Kp) göstergesi, deprem süzgeçleri, görüntü paylaşma. gokyuzu.js'ten sonra, uyg.js'ten önce yüklenir. */
async function agM(u) { const r = await fetch("veri/ag?u=" + encodeURIComponent(u)); if (!r.ok) throw new Error("ağ"); const m = await r.text(); if (!m) throw new Error("boş"); return m; }
const sonlu = x => typeof x === "number" && isFinite(x);
/** "14:32", dünden eskiyse "23 Ara 14:32". */
const gunSaat = z => { const g = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(z).setHours(0, 0, 0, 0)) / GUN); return (g === 1 ? "dün " : g > 1 || g < 0 ? tarihYaz(z) + " " : "") + saatYaz(z); };
/** Bilgi en son ne zaman yenilendi; 12 dakikadan eskiyse bayat sayılır (liste 2,5 dakikada bir yenilenir). */
const bayat = z => !z || Date.now() - z > 12 * 6e4;
const damga = z => z ? "Son güncelleme: " + gunSaat(z) + (bayat(z) ? " (" + once(z) + ")" : "") + "." : "";
const sureKisa = ms => { const d = Math.max(1, Math.round(ms / 6e4)); return d < 60 ? d + " dk" : Math.floor(d / 60) + " sa" + (d % 60 ? " " + d % 60 + " dk" : ""); };

// ---- çevrimdışı önbellek: son deprem ve olay listesi telefonda durur, internet yokken saatiyle birlikte gösterilir ---------------------------
const ONB = "onbellek"; let onbZ = 0, ONBD = [];
function onbYaz(simdi) {
  if (!yerelVar("yazAd") || !simdi && Date.now() - onbZ < 6e5 || !S.kanZ && !S.usgZ && !S.olayZ) return; onbZ = Date.now();
  yerel("yazAd", ONB, JSON.stringify({ s: 1, kz: S.kanZ || 0, uz: S.usgZ || 0, dep: DEP.slice(0, 500).map(e => [e.id, e.b, e.ad, e.z, e.der, e.la, e.lo, e.tr ? 1 : 0]), oz: S.olayZ || 0, olay: OLAY.slice(0, 300).map(o => ({ id: o.id, c: o.c, ad: o.ad, z: o.z, la: o.la, lo: o.lo, yl: o.yl, guc: o.guc })), kp: S.kp || null }));
}
function onbOku() {
  const j = cozJ(yerelVar("okuAd") ? yerel("okuAd", ONB) : "", null); if (!j || j.s !== 1) return; const s = Date.now();
  if (Array.isArray(j.dep)) { ONBD = j.dep.filter(e => Array.isArray(e) && typeof e[0] === "string" && sonlu(e[1]) && sonlu(e[3]) && sonlu(e[5]) && sonlu(e[6]) && e[3] > s - 8 * GUN).map(e => ({ id: e[0], b: e[1], ad: String(e[2] || ""), z: e[3], der: sonlu(e[4]) ? e[4] : 0, la: e[5], lo: e[6], tr: !!e[7], kay: e[7] ? "Kandilli" : "USGS", v: birim(e[5], e[6]) })); DEP = ONBD.slice(); S.kanZ = Number(j.kz) || 0; S.usgZ = Number(j.uz) || 0; }
  if (Array.isArray(j.olay)) { OLAY = j.olay.map(olayKur).filter(Boolean); S.olayZ = Number(j.oz) || 0; }
  if (j.kp && sonlu(j.kp.k) && s - j.kp.z < 12 * SAAT) S.kp = j.kp;
}

// ---- kutup ışığı etkinliği (NOAA gezegen K göstergesi, 0–9) --------------------------------------------------------------------------------
/** Kaynağın iki biçimi de okunur: nesne dizisi ya da ilk satırı başlık olan dizi. Bozuk ya da 12 saatten eski bilgi yok sayılır. */
function kpOku(j, s) {
  if (!Array.isArray(j)) return null; const l = []; let bas = null;
  for (const x of j) { let t, k, g; if (Array.isArray(x)) { if (!bas) { bas = x.map(String); continue; } t = x[bas.indexOf("time_tag")]; k = x[Math.max(bas.indexOf("kp"), bas.indexOf("Kp"))]; g = x[bas.indexOf("observed")]; } else if (x && typeof x === "object") { t = x.time_tag; k = x.kp == null ? x.Kp : x.kp; g = x.observed; } else continue;
    const z = Date.parse(String(t).trim().replace(" ", "T").replace(/Z?$/, "Z")); if (k == null || k === "") continue; k = Number(k); if (z && isFinite(k) && k >= 0 && k <= 9) l.push({ z, k, t: g === "predicted" }); }
  l.sort((a, b) => a.z - b.z); const gec = l.filter(x => x.z <= s).pop(), ile = l.filter(x => x.z > s && x.z < s + GUN).sort((a, b) => b.k - a.k)[0]; if (!gec || s - gec.z > 12 * SAAT) return null;
  return { k: gec.k, z: gec.z, en: ile ? ile.k : null, enZ: ile ? ile.z : null, al: s };
}
const kpAd = k => k < 4 ? "sakin" : k < 5 ? "hareketli" : k < 6 ? "küçük fırtına" : k < 7 ? "orta fırtına" : k < 8 ? "güçlü fırtına" : "çok güçlü fırtına";
async function kpCek() { try { const v = kpOku(await ag("https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json"), Date.now()); if (v) S.kp = v; } catch (x) {} if (S.kp && Date.now() - S.kp.z > 12 * SAAT) S.kp = null; if (S.sekme === "olay" && !S.yol.length && S.ot === "dg" && !S.pencere) ciz(); }
function kpH() {
  const p = S.kp; if (!p) return ""; const k = p.k, en = p.en != null && p.enZ > Date.now() ? p.en : null, b = Math.max(k, en || 0);
  return `<div class="kart kpk"><span class="kps ${k >= 7 ? "k3" : k >= 5 ? "k2" : k >= 4 ? "k1" : ""}"><b>${sayi(k, 1)}</b><small>Kp</small></span><div><b>Kutup ışığı: ${kpAd(k)}</b><small>${en != null ? "Önümüzdeki 24 saatte en çok " + sayi(en, 1) + " bekleniyor (" + gunSaat(p.enZ) + ")." : "Ölçüm " + gunSaat(p.z) + "."}</small><small>${b >= 8 ? "Bu kadar güçlü olursa Türkiye'nin kuzeyinde, karanlık bir yerden kuzey ufkunda görülebilir." : b >= 7 ? "Türkiye'den çıplak gözle görülmesi çok zor; kuzey ülkelerinde gökyüzünü kaplar." : "Türkiye'den görülmez; İskandinavya, İzlanda, Kanada gibi kuzey ülkelerinde görülür."}</small></div></div><button class="iki genis kpd" data-a="isikgit">${ik("isik")}Kutup ışıklarını haritada göster</button><p class="not">Güneşten gelen parçacıkların gücü 0–9 arası Kp sayısıyla ölçülür. Kaynak: NOAA, 3 saatte bir.</p>`;
}

// ---- bulut ve yağmur karoları, zaman çubuğu ------------------------------------------------------------------------------------------------
let RAD_ = null, BUL = null, zmNo = 0; const BUL_AD = "https://view.eumetsat.int/geoserver/", MERK = 20037508.342789244;
const KARO = {
  yagmur: { enZ: 7, yol: "ag", adr: (f, z, x, y) => `${RAD_.konak}${f.path}/256/${z}/${x}/${y}/4/1_1.png` },
  bulut: { enZ: 5, yol: "resim", adr: (f, z, x, y) => { const w = 2 * MERK / (1 << z), a = -MERK + x * w, b = MERK - (y + 1) * w; return `${BUL_AD}ows?service=WMS&version=1.3.0&request=GetMap&layers=mumi:worldcloudmap_ir108&styles=&format=image/jpeg&crs=EPSG:3857&width=256&height=256&bbox=${a.toFixed(1)},${b.toFixed(1)},${(a + w).toFixed(1)},${(b + w).toFixed(1)}&time=${new Date(f.time * 1000).toISOString().slice(0, 19)}Z`; } }
};
/** RainViewer'ın zaman listesi: bozuk kayıtlar atılır, son iki saat (13 kare) kalır; oynatırken zayıf telefonlar için yedisi yüklenir. */
function radarOku(j) { const l = (j && j.radar && Array.isArray(j.radar.past) ? j.radar.past : []).filter(f => f && sonlu(f.time) && /^\/[\w/.-]+$/.test(f.path || "")).sort((a, b) => a.time - b.time).slice(-13); return /^https:\/\/[\w.-]+$/.test(j && j.host || "") && l.length ? { konak: j.host, l } : null; }
async function yagCek() { try { const r = radarOku(await ag("https://api.rainviewer.com/public/weather-maps.json")); if (!r) throw 0; const yeni = !RAD_ || RAD_.l[RAD_.l.length - 1].time !== r.l[r.l.length - 1].time; RAD_ = r; S.yagHata = false; if (yeni) zmYukle(); else ipucu(); } catch (x) { if (!RAD_) { S.yagHata = true; ipucu(); zmYaz(); } } }
/** EUMETSAT'ın dünya bulut görüntüsü 3 saatte bir yenilenir; son 24 saatin kareleri. */
function bulutOku(m, s) { const d = /<Dimension[^>]*name="time"[^>]*default="([^"]+)"/.exec(m || "") || /<Dimension[^>]*default="([^"]+)"[^>]*name="time"/.exec(m || ""), z = d && Date.parse(d[1]); if (!z || Math.abs(s - z) > 3 * GUN) return null; const l = []; for (let i = 8; i >= 0; i--) l.push({ time: (z - i * 3 * SAAT) / 1000 }); return { l }; }
async function bulCek() { if (KOPRU < 3) return; try { const b = bulutOku(await agM(BUL_AD + "mumi/worldcloudmap_ir108/ows?service=WMS&version=1.3.0&request=GetCapabilities"), Date.now()); if (!b) throw 0; const yeni = !BUL || BUL.l[8].time !== b.l[8].time; BUL = b; S.bulHata = false; if (yeni) zmYukle(); } catch (x) { if (!BUL) { S.bulHata = true; ipucu(); zmYaz(); } } }
function karoResim(u, yol) { return new Promise(c => { const i = new Image(); i.onload = () => { try { const t = document.createElement("canvas"); t.width = t.height = 256; const x = t.getContext("2d"); x.drawImage(i, 0, 0, 256, 256); c(x.getImageData(0, 0, 256, 256).data); } catch (h) { c(null); } }; i.onerror = () => c(null); i.src = "veri/" + (yol || "ag") + "?u=" + encodeURIComponent(u); }); }
/** Ekranda görünen yerin karolarını bir kare (zaman) için yükler. */
async function karoYukle(k, tur, f, azalt) {
  const T = KARO[tur], z = Math.max(2, Math.min(T.enZ, Math.round(Math.log2(2 * Math.PI * k.r / 256)) - (azalt || 0))), n = 1 << z, g = new Set(); for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) { const p = k.nokta(k.g * i / 10, k.y * j / 10); if (!p || Math.abs(p.la) > 84) continue; const s = Math.sin(p.la * RAD); g.add(Math.floor((.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n) * n + Math.floor((p.lo / 360 + .5) * n) % n); }
  const l = Array.from(g).slice(0, 30), m = []; await Promise.all(l.map(async a => { const d = await karoResim(T.adr(f, z, a % n, Math.floor(a / n)), T.yol); if (d) m[a] = d; })); return { z, m, t: f.time * 1000, ad: tur + z + ":" + l.sort((a, b) => a - b).join() + "#" + m.filter(Boolean).length };
}
/** Zaman çubuğu yağmur açıksa yağmurun, değilse bulutun karelerini gezer. */
const zmTur = () => K.kat.yagmur ? "yagmur" : K.kat.bulut && KOPRU >= 3 ? "bulut" : "";
const zmL = t => t === "yagmur" ? RAD_ ? RAD_.l : [] : t === "bulut" ? BUL ? BUL.l : [] : [];
const zmI = l => S.zm.i == null ? l.length - 1 : Math.max(0, Math.min(S.zm.i, l.length - 1));
function zmKoy(t, s) { if (!kure) return; if (t === "yagmur") kure.karo = s; else kure.bulut = s; kure.iste(); }
/** Görünen yer için açık katmanların karolarını yükler: çubuğun katmanı seçili karede, öbürü en yenide. */
async function zmYukle() {
  const k = kure; if (!k || S.zm.oyn) return; const no = ++zmNo, zt = zmTur();
  for (const t of ["yagmur", "bulut"]) { if (!K.kat[t] || t === "bulut" && KOPRU < 3) continue; const l = zmL(t); if (!l.length) continue; const s = await karoYukle(k, t, l[t === zt ? zmI(l) : l.length - 1]); if (no !== zmNo || kure !== k) return; S[t === "yagmur" ? "yagHata" : "bulHata"] = !s.m.some(Boolean) && !navigator.onLine; zmKoy(t, s); }
  zmYaz(); ipucu();
}
async function zmOynat() {
  if (S.zm.oyn) { S.zm.oyn = 0; S.zm.yuk = false; altYaz(); zmYukle(); return; } const t = zmTur(), l = zmL(t), k = kure; if (!l.length || !k) { serit(t === "bulut" ? "Bulut görüntüsü gelmedi" : "Radar bilgisi gelmedi"); return; }
  const no = S.zm.oyn = Date.now(), y = []; S.zm.yuk = true; altYaz(); const ix = l.map((_, i) => i).filter(i => l.length <= 9 || (l.length - 1 - i) % 2 === 0); for (const i of ix) { if (S.zm.oyn !== no || kure !== k) return; y.push(await karoYukle(k, t, l[i], 1)); } if (S.zm.oyn !== no || kure !== k) return; S.zm.yuk = false;
  let i = 0; const adim = () => { if (S.zm.oyn !== no || kure !== k) return; S.zm.i = ix[i]; zmKoy(t, y[i]); zmYaz(); const son = i === y.length - 1; i = (i + 1) % y.length; setTimeout(adim, son ? 1400 : 550); }; adim();
}
function zmAd() { const t = zmTur(), l = zmL(t); if (S.zm.yuk) return "Yükleniyor…"; if (!l.length) return t === "bulut" ? S.bulHata ? "Bulut görüntüsü gelmedi" : "Bulutlar yükleniyor…" : S.yagHata ? "Radar bilgisi gelmedi" : "Radar yükleniyor…"; const i = zmI(l); return (t === "bulut" ? "Bulut" : "Yağmur") + " · " + gunSaat(l[i].time * 1000) + (i === l.length - 1 && !S.zm.oyn ? " · en yeni" : ""); }
const zmH = () => { const t = zmTur(); if (!t) return ""; const l = zmL(t); if (!l.length && (t === "bulut" ? S.bulHata : S.yagHata)) return "";      // gelmediğini üstteki tek satır söyler: aynı şey iki kez yazılmaz
  return `<div class="oyx"><button class="cam" id="t_oyd" data-a="yagoynat" aria-label="${S.zm.oyn ? "Durdur" : t === "bulut" ? "Son 24 saati oynat" : l.length > 7 ? "Son iki saati oynat" : "Son bir saati oynat"}">${ik(S.zm.oyn ? "stop" : "cal")}</button><span class="oyb"><b id="t_oyn">${kac(zmAd())}</b>${l.length > 1 ? `<input type="range" id="f_zmn" min="0" max="${l.length - 1}" step="1" value="${zmI(l)}" aria-label="${t === "bulut" ? "Bulut görüntüsünün saati" : "Radar görüntüsünün saati"}">` : ""}</span></div>`; };
/** Çubuğu yerinde günceller; sürgü parmağın altındayken yeniden kurulmaz. */
function zmYaz() { const e = $("#t_oyn"), t = zmTur(); if (!t) return; const l = zmL(t), g = $("#f_zmn"); if (!e) { if ($("#t_alt") && (l.length || !(t === "bulut" ? S.bulHata : S.yagHata))) altYaz(); return; } if (!l.length && (t === "bulut" ? S.bulHata : S.yagHata) || !g && l.length > 1) { altYaz(); return; } e.textContent = zmAd(); if (g && document.activeElement !== g) { g.max = l.length - 1; g.value = zmI(l); } }
function zmSifir() { S.zm = { i: null, oyn: 0, yuk: false }; }

// ---- yer arama: telefondaki şehirler ve ülkeler, yanında internetten kasaba ve köyler ---------------------------------------------------------
let ULK = null, araNo = 0;
/** Ülkeler: şehirlerinin ortası ve yayılımı (yakınlaştırma için). */
function ulkeler() { if (ULK || !harita) return ULK || []; const t = {}; for (const y of harita.yer) { if (!/^[A-Z]{2}$/.test(y.u)) continue; const o = t[y.u] = t[y.u] || { u: y.u, v: [0, 0, 0], l: [] }; o.v[0] += y.v[0]; o.v[1] += y.v[1]; o.v[2] += y.v[2]; o.l.push(y); }
  ULK = Object.keys(t).map(k => { const o = t[k], b = Math.hypot(o.v[0], o.v[1], o.v[2]) || 1, la = Math.asin(o.v[1] / b) / RAD, lo = Math.atan2(o.v[0], o.v[2]) / RAD; let en = 1; for (const y of o.l) en = Math.max(en, araKm(la, lo, y.la, y.lo)); return { ad: ulke(k), u: k, la, lo, ulke: true, z: Math.max(1.6, Math.min(6, 4200 / en)), alt: "Ülke" }; }).filter(x => x.ad && x.ad !== x.u); return ULK; }
function yerBul(q, ulkeli) { q = sade(q); if (!harita || !q) return []; const l = harita.yer.filter(y => sade(y.ad).startsWith(q)).concat(harita.yer.filter(y => !sade(y.ad).startsWith(q) && sade(y.ad).includes(q))).slice(0, 8); if (ulkeli && q.length >= 2) { const u = ulkeler().filter(x => sade(x.ad).startsWith(q)).slice(0, 3); return l.slice(0, 8 - u.length).concat(u); } return l; }
function yerOku(j) { const l = []; for (const r of (j && Array.isArray(j.results) ? j.results : [])) { if (!r || !sonlu(r.latitude) || !sonlu(r.longitude) || Math.abs(r.latitude) > 90 || Math.abs(r.longitude) > 180 || !r.name) continue; const ad = String(r.name).slice(0, 60), u = /^[A-Z]{2}$/.test(r.country_code || "") ? r.country_code : "", ulk = /^PCL/.test(r.feature_code || ""); l.push({ ad, u, la: Math.round(r.latitude * 1e4) / 1e4, lo: Math.round(r.longitude * 1e4) / 1e4, alt: ulk ? "Ülke" : [r.admin2 && r.admin2 !== ad ? r.admin2 : "", r.admin1 && r.admin1 !== ad ? r.admin1 : "", ulke(u)].filter(Boolean).filter((x, i, d) => d.indexOf(x) === i).join(", ").slice(0, 80), tz: typeof r.timezone === "string" && /^[\w+\-/]{3,40}$/.test(r.timezone) ? r.timezone : undefined, ulke: ulk, z: ulk ? 4.5 : 0, ag: true }); } return l; }
/** Yazma durunca internetten sorar; yalnız yazılan ad gider. bitti(liste | null). */
function yerSor(q, bitti) { const no = ++araNo; clearTimeout(S.araZ); if (KOPRU < 3 || sade(q).length < 3) return false; S.araZ = setTimeout(async () => { let l = null; try { l = yerOku(await ag("https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(q.trim().slice(0, 60)) + "&count=8&language=tr&format=json")); } catch (x) {} if (no === araNo) bitti(l); }, 450); return true; }
/** İnternetten gelenlerden telefondakilerle aynı olanlar atılır. */
const yerKat = (a, b) => a.concat((b || []).filter(y => !a.some(x => !!x.ulke === !!y.ulke && (y.ulke ? x.u === y.u : sade(x.ad) === sade(y.ad) && araKm(x.la, x.lo, y.la, y.lo) < 40)))).slice(0, 12);
const yerSat = (a, l) => l.map((y, i) => satir(a, y.ulke ? "dunya" : "konum", y.ad, y.alt || ulke(y.u), `data-v="${i}"`)).join("");

// ---- depremler: süzme, sıralama, uzaklık ----------------------------------------------------------------------------------------------------
const YAKIN_KM = 300;
/** Uzaklığın ölçüleceği yer: süzgeçte seçilen, yoksa telefonun yeri. */
function depRef() { const y = S.dy; if (y === "ben") return S.ben ? { ad: "", la: S.ben.la, lo: S.ben.lo, suz: true } : null; if (y != null && y !== "" && K.yerler[y]) return { ad: K.yerler[y].ad, la: K.yerler[y].la, lo: K.yerler[y].lo, suz: true }; return S.ben ? { ad: "", la: S.ben.la, lo: S.ben.lo, suz: false } : null; }
function depListe(t) {
  const s = Date.now() - depGun() * GUN, r = depRef(), sira = S.ds === "y" && !r ? "z" : S.ds || "z";
  const l = DEP.filter(e => t === "tr" ? e.tr && e.b >= K.enAz : !e.tr && e.b >= Math.max(4, K.enAz) && e.z > s).map(e => ({ e, km: r ? araKm(r.la, r.lo, e.la, e.lo) : null })).filter(x => !r || !r.suz || x.km <= YAKIN_KM);
  return l.sort((a, b) => sira === "b" ? b.e.b - a.e.b || b.e.z - a.e.z : sira === "y" ? a.km - b.km : b.e.z - a.e.z);
}
const uzakYaz = (r, km) => r && km != null ? (r.ad ? kac(r.ad) + " " : "sana ") + kmYaz(km) : "";
/** Deprem kartı için: kayıtlı yerlerden en yakın ikisi. */
const depYerler = d => K.yerler.map(y => ({ ad: y.ad, km: araKm(y.la, y.lo, d.la, d.lo) })).sort((a, b) => a.km - b.km).slice(0, 2).filter(x => x.km < 2500);
/** USGS yer adının sonundaki ülke adını Türkçeye çevirir. */
let ULK_EN = null; function ulkeTr(s) { if (ULK_EN === null) { ULK_EN = {}; try { const en = new Intl.DisplayNames(["en"], { type: "region" }); for (const k of "AF AL DZ AR AM AU AT AZ BD BY BE BO BA BR BG CA CL CN CO CR HR CU CY CZ DK DO EC EG SV EE ET FJ FI FR GE DE GR GT HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KG LV LB LY LT MK MG MY MX MD MN ME MA MM NP NL NZ NI NG NO OM PK PA PG PY PE PH PL PT PR RO RU SA RS SK SI SB ZA KR ES LK SE CH SY TW TJ TZ TH TO TN TR TM UA AE GB US UY UZ VU VE VN YE".split(" ")) ULK_EN[en.of(k)] = ulke(k); } catch (x) {} Object.assign(ULK_EN, { Turkey: "Türkiye", Alaska: "Alaska", Hawaii: "Hawaii", "CA": "Kaliforniya" }); } const m = /^(.*,\s*)([^,]+)$/.exec(s); return m && ULK_EN[m[2].trim()] ? m[1] + ULK_EN[m[2].trim()] : ULK_EN[s] || s; }

// ---- görüntüyü paylaşma -----------------------------------------------------------------------------------------------------------------------
/** Kürenin o anki görüntüsüne başlık ve tarih ekleyip resim olarak paylaşır. */
function resimKur() {
  if (!kure) return null; kure.cizim = 0; kure.ciz(); const t = kure.t, c = document.createElement("canvas"), d = kure.d; c.width = t.width; c.height = t.height; const x = c.getContext("2d"); x.fillStyle = "#070D1C"; x.fillRect(0, 0, c.width, c.height); x.drawImage(t, 0, 0); x.scale(d, d);
  const g = kure.g, y = kure.y, n = kure.sec, bas = n && $(".bil h2") ? $(".bil h2").textContent : "", alt = n && $(".bil p") ? $(".bil p").textContent : ""; x.textBaseline = "alphabetic"; x.lineJoin = "round";
  const yaz = (m, px, py, f, r) => { x.font = f + " " + Kure.yazi; x.strokeStyle = "rgba(4,10,24,.85)"; x.lineWidth = 4; let s = m; while (s.length > 4 && x.measureText(s).width > g - 2 * px) s = s.slice(0, -2); if (s !== m) s += "…"; x.strokeText(s, px, py); x.fillStyle = r; x.fillText(s, px, py); };
  yaz("Canlı Dünya", 16, 34, "700 22px", "#fff"); yaz(tarihYaz(Date.now(), true) + " " + saatYaz(Date.now()), 16, 56, "500 14px", "#C9D6E8"); if (bas) { yaz(bas, 16, y - 38, "700 18px", "#fff"); if (alt) yaz(alt, 16, y - 16, "500 14px", "#C9D6E8"); }
  return c;
}
function resimPaylas() { const c = resimKur(); let u = ""; try { u = c ? c.toDataURL("image/jpeg", .9) : ""; } catch (x) {} if (!u || yerel("resim", "Canlı Dünya " + new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16).replace("T", " ").replace(":", "."), u, true) !== true) serit("Resim paylaşılamadı"); }
