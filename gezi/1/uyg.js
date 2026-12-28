"use strict";
/* Nereye Gideyim? — ekranlar. Hesaplar hesap.js, yer ve vize verisi veri.js. */
const ARAYUZ = 1;
const YENI = { arama: { ay: -1, hava: "farketmez", uzak: "orta", vize: "kolay", tur: "" }, pas: "TR", cikis: "manisa", fav: [], kars: [], gezi: [], izin: 3, cts: false, cocuk: true, kur: { z: 0, g: "", o: {}, e: {} }, tatil: {}, sor: 0 };
const TUR = [["", "Hepsi"], ["s", "Şehir"], ["t", "Tarih"], ["y", "Doğa"], ["d", "Deniz kıyısı"]];
const MFA_ADRES = "https://www.mfa.gov.tr/turk-vatandaslarinin-tabi-oldugu-vize-uygulamalari.tr.mfa";
const PAS_OZEL = [["TR", "Türkiye (bordo)"], ["TRH", "Türkiye (yeşil)"]];
const simdiAy = () => new Date().getMonth(), ayS = () => K.arama.ay >= 0 && K.arama.ay < 12 ? K.arama.ay : (simdiAy() + 1) % 12;
const turkMu = () => K.pas === "TR" || K.pas === "TRH";
const istek = () => Object.assign({}, K.arama, { ay: ayS(), pas: K.pas, cikis: K.cikis });
const yerAd = y => y.u === "TR" ? y.a : y.a + ", " + ULKE_AD[y.u];
const uzakY = y => { const c = KALKIS[K.cikis] || KALKIS.izmir; return km(c[1], c[2], y.n, y.b); };
const gunYaz = (t, uz) => new Date(t).toLocaleDateString("tr-TR", uz ? { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" } : { timeZone: "UTC", day: "numeric", month: "long" });
const gunAd = t => new Date(t).toLocaleDateString("tr-TR", { timeZone: "UTC", weekday: "long" });

// ---- veri: kur ve tatil ------------------------------------------------------------------------------------------
const agdan = u => fetch("veri/ag?u=" + encodeURIComponent(u)).then(r => r.ok ? r.text() : "").then(m => cozJ(m, null)).catch(() => null);
let kurIs = null;
function kurAl(zorla) {
  if (kurIs || !zorla && Date.now() - K.kur.z < 12 * SAAT) return kurIs; const q = Array.from(new Set(ULKELER.map(u => KUR_KOD[u]))).filter(x => x !== "TRY").join(","), t = new Date(); t.setFullYear(t.getFullYear() - 1);
  const k = "https://api.frankfurter.dev/v2/rates?base=TRY&quotes=" + q, oz = l => { const o = {}; if (Array.isArray(l)) for (const x of l) if (x && x.rate > 0) o[x.quote] = x.rate; return o; };
  kurIs = Promise.all([agdan(k), agdan(k + "&date=" + iso(bugunG(t.getTime())))]).then(v => { kurIs = null; const o = oz(v[0]), e = oz(v[1]); if (!Object.keys(o).length) return; K.kur = { z: Date.now(), g: v[0].map(x => x.date).sort().pop() || "", o, e: Object.keys(e).length ? e : K.kur.e }; kaydet(); const y = ustSayfa(); if (y && ["yer", "karsilastir", "gezi"].includes(y.ad) && !yaziyor() && !S.pencere) ciz(); });
  return kurIs;
}
/** 1 birim kaç TL; bilinmiyorsa null. */
const kurTL = kod => kod === "TRY" ? 1 : K.kur.o[kod] ? 1 / K.kur.o[kod] : null;
const kurFark = kod => K.kur.o[kod] && K.kur.e[kod] ? Math.round((K.kur.e[kod] / K.kur.o[kod] - 1) * 100) : null;
const tlYaz = n => n.toLocaleString("tr-TR", { maximumFractionDigits: n >= 1 ? 2 : 4 }) + " ₺";
const kurSatir = kod => { const v = kurTL(kod), b = v == null ? 1 : v < .05 ? 1000 : v < 1 ? 100 : 1; return v == null ? "" : b.toLocaleString("tr-TR") + " " + kod + " = " + tlYaz(v * b); };
const tatilIs = {};
function tatilAl(u, yil) {
  const a = u + yil, v = K.tatil[a]; if (u === "TR" || u === "KK" || v && Date.now() - v.z < 30 * GUN || tatilIs[a] && Date.now() - tatilIs[a] < 60000) return; tatilIs[a] = Date.now();
  agdan("https://date.nager.at/api/v3/PublicHolidays/" + yil + "/" + u).then(l => { if (!Array.isArray(l)) return; K.tatil[a] = { z: Date.now(), l: l.filter(x => x && x.global !== false && /^\d{4}-\d\d-\d\d$/.test(x.date)).map(x => [x.date, String(x.name || "").replace(/\s*\(Tentative Date\)/i, "").slice(0, 60)]).slice(0, 60) }; const s = Object.keys(K.tatil); if (s.length > 60) delete K.tatil[s[0]]; kaydet(); const y = ustSayfa(); if (y && y.ad === "yer" && !S.pencere) ciz(); });
}
const yilS = ay => { const d = new Date(); return ay < d.getMonth() ? d.getFullYear() + 1 : d.getFullYear(); };

// ---- parçalar ----------------------------------------------------------------------------------------------------
/** Sıcaklığın rengi: soğuk mavi → ılık yeşil → sıcak turuncu. */
const RENK = [[-15, "#5B7FC7"], [0, "#7FB2DD"], [10, "#A9D3D0"], [18, "#BFDCA6"], [25, "#F4D06F"], [31, "#F0A24A"], [37, "#DB5F3C"]];
const sicRenk = t => { let r = RENK[0][1]; for (const x of RENK) if (t >= x[0]) r = x[1]; return r; };
const serit12 = (y, ay) => `<span class="yil" role="img" aria-label="Yıl boyunca gündüz sıcaklığı">${y.e.map((e, i) => `<i style="background:${sicRenk(e)}" class="${i === ay ? "bu" : ""}">${i === ay ? e + "°" : ""}</i>`).join("")}</span>`;
const vizeEt = k => `<span class="et ${vizeRenk(k)}">${kac(vizeKisa(k))}</span>`;
/** Seçili ay şeritte görünsün. */
function ayGoster() { const x = $(".cip.kay"), b = x && $(".sec", x); if (b && (b.offsetLeft < x.scrollLeft + 8 || b.offsetLeft + b.offsetWidth > x.scrollLeft + x.clientWidth - 8)) x.scrollLeft = b.offsetLeft - (x.clientWidth - b.offsetWidth) / 2; }
const favMi = i => K.fav.includes(i);
function yerKart(o, ay, h) {
  const y = o.y; return `<div class="yk" data-i="${y.i}"><button class="yk1" data-a="yer" data-v="${y.i}"><span class="ykb"><b>${kac(y.a)}</b>${vizeEt(o.vk)}</span><small>${y.u === "TR" ? "Türkiye" : kac(ULKE_AD[y.u])} · ${(Math.round(o.km / 10) * 10).toLocaleString("tr-TR")} km</small><span class="ykn">${kac(neden(y, ay, h))}</span>${serit12(y, ay)}</button><button class="yu ykf ${favMi(y.i) ? "dolu" : ""}" data-a="fav" data-v="${y.i}" aria-label="${favMi(y.i) ? "Favoriden çıkar" : "Favoriye ekle"}" aria-pressed="${favMi(y.i)}">${ik(favMi(y.i) ? "yildiz" : "yildizbos")}</button></div>`;
}

// ---- harita ------------------------------------------------------------------------------------------------------
let DNY = null, dnyIs = 0; const HR = { nok: [] };
function dunyaAl(is) { if (DNY) return is(); if (dnyIs) return; dnyIs = 1; fetch("dunya.json").then(r => r.json()).then(v => { DNY = v; is(); }).catch(() => { dnyIs = 0; }); }
function haritaCiz(l) {
  const c = $("#harita"); if (!c) return; if (!DNY) { dunyaAl(() => haritaCiz(l)); return; }
  const w = c.clientWidth, hh = c.clientHeight, o = window.devicePixelRatio || 1; if (!w) return; c.width = w * o; c.height = hh * o; const g = c.getContext("2d"); g.scale(o, o); const st = getComputedStyle(document.documentElement), R = a => st.getPropertyValue(a).trim();
  const ck = KALKIS[K.cikis] || KALKIS.izmir, nk = l.map(x => [x.y.b, x.y.n, x]).concat([[ck[2], ck[1], null]]), lx = nk.map(n => n[0]), ly = nk.map(n => n[1]);
  let x0 = Math.min(...lx), x1 = Math.max(...lx), y0 = Math.min(...ly), y1 = Math.max(...ly); const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, cs = Math.max(.35, Math.cos(my * RAD)), ol = Math.min((w - 56) / Math.max(4, (x1 - x0) * cs), (hh - 52) / Math.max(3, y1 - y0)), X = b => w / 2 + (b - mx) * cs * ol, Y1 = e => hh / 2 - (e - my) * ol + 4;
  g.fillStyle = R("--su"); g.fillRect(0, 0, w, hh); g.lineJoin = "round"; g.lineWidth = .7; g.strokeStyle = R("--su"); g.fillStyle = R("--kara");
  for (const u of DNY) { g.beginPath(); for (const h of u[1]) { let on = null; for (let i = 0; i < h.length; i += 2) { const b = h[i] / 10; if (on != null && Math.abs(b - on) > 180) { on = b; g.moveTo(X(b), Y1(h[i + 1] / 10)); continue; } on = b; i ? g.lineTo(X(b), Y1(h[i + 1] / 10)) : g.moveTo(X(b), Y1(h[i + 1] / 10)); } } g.fill(); g.stroke(); }
  HR.nok = []; const ev = [X(ck[2]), Y1(ck[1])], ust = nk.slice(0, -1).map((n, i) => [X(n[0]), Y1(n[1]), n[2], i]);
  g.strokeStyle = R("--vur"); g.lineWidth = 1.4; g.setLineDash([2, 5]); for (const n of ust.slice(0, 3)) { g.beginPath(); g.moveTo(ev[0], ev[1]); g.quadraticCurveTo((ev[0] + n[0]) / 2, Math.min(ev[1], n[1]) - Math.abs(ev[0] - n[0]) * .14 - 8, n[0], n[1]); g.stroke(); } g.setLineDash([]);
  g.fillStyle = R("--ana"); g.fillRect(ev[0] - 4, ev[1] - 4, 8, 8);
  for (const n of ust.slice().reverse()) { const b = n[3] < 3; g.beginPath(); g.arc(n[0], n[1], b ? 7 : 4.5, 0, 7); g.fillStyle = b ? R("--vur") : R("--ana"); g.fill(); g.lineWidth = 2; g.strokeStyle = R("--kart"); g.stroke(); HR.nok.push([n[0], n[1], n[2].y.i]); }
  g.font = "600 13px Roboto,system-ui,sans-serif"; g.lineWidth = 4; g.strokeStyle = R("--su"); g.fillStyle = R("--yazi"); const kut = ust.map(n => [n[0] - 7, n[1] - 7, n[0] + 7, n[1] + 7]); kut.push([ev[0] - 5, ev[1] - 5, ev[0] + 5, ev[1] + 5]);
  for (const n of ust.slice(0, 5)) { const m = n[2].y.a.split(" (")[0], gen = g.measureText(m).width; for (const [dx, dy] of [[11, 4], [-gen - 11, 4], [-gen / 2, -12], [-gen / 2, 21]]) { const q = [n[0] + dx, n[1] + dy - 11, n[0] + dx + gen, n[1] + dy + 3]; if (q[0] < 4 || q[2] > w - 4 || q[1] < 4 || q[3] > hh - 4 || kut.some(z => z[0] < q[2] && q[0] < z[2] && z[1] < q[3] && q[1] < z[3])) continue; g.strokeText(m, n[0] + dx, n[1] + dy); g.fillText(m, n[0] + dx, n[1] + dy); kut.push(q); break; } }
  c.onclick = e => { const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let en = null, ek = 26; for (const n of HR.nok) { const d = Math.hypot(n[0] - x, n[1] - y); if (d < ek) { ek = d; en = n[2]; } } if (en) sayfaAc("yer", { i: en }); };
}

// ---- öneri sekmesi -----------------------------------------------------------------------------------------------
const SUZ = { kac: 10 };
function onerCiz() {
  const a = istek(), l = S.liste = oner(a), g = l.slice(0, SUZ.kac), suz = [a.vize === "kolay" ? "" : a.vize === "vizesiz" ? "Yalnız vizesiz" : "Vize isteyenler de", a.tur ? TUR.find(t => t[0] === a.tur)[1] : ""].filter(Boolean).join(", ");
  return ust("Nereye Gideyim?") + guncelKart() + cipler("ay", AYLAR.map((x, i) => [i, x]), a.ay, true) + bolme("hava", Object.entries(HAVA), a.hava) + bolme("uzak", Object.entries(UZAK).map(x => [x[0], x[1][0]]), a.uzak) +
    `<button class="sat suz" data-a="suz">${ik("ayar")}<span><b>${kac((KALKIS[K.cikis] || KALKIS.izmir)[0])} çıkışlı, ${kac(pasAd(K.pas))} pasaport</b><small>${kac(suz || "Vizesi olmayan ya da kolay alınan yerler")}</small></span>${ik("ok").replace("<svg", '<svg class="ok"')}</button>` +
    (l.length ? `<canvas id="harita" role="img" aria-label="Önerilen yerler haritada"></canvas><div class="bas"><h2>${AYLAR[a.ay]} için ${l.length} yer</h2>${K.kars.length ? `<button class="bag" data-a="sayfa" data-v="karsilastir">Karşılaştır (${K.kars.length})</button>` : ""}</div>${g.map(o => yerKart(o, a.ay, a.hava)).join("")}${l.length > g.length ? `<button class="bag tek" data-a="cok">Daha fazla göster</button>` : ""}<p class="not">Sıcaklıklar 2016-2025 ortalamasıdır; o günün havası farklı olabilir.</p>`
      : bos("ara", "Buna uyan yer çıkmadı", a.hava === "kar" ? AYDA[a.ay] + " bu uzaklıkta kayak yeri yok. Uzaklığı artır ya da ocak, şubat dene." : a.hava === "deniz" ? AYDA[a.ay] + " bu uzaklıkta deniz soğuk. Uzaklığı artır ya da ayı değiştir." : "Uzaklığı artır ya da vize seçimini gevşet.", `<button class="ana" data-a="genislet">${a.hava === "kar" && ![11, 0, 1, 2].includes(a.ay) ? "Ocak ayına bak" : "Her yere bak"}</button>`));
}
const pasAd = p => p === "TR" ? "bordo" : p === "TRH" ? "yeşil" : ULKE_AD[p] || p;
const suzPen = () => `<h2>Seçimlerim</h2><div class="grp">${secim("s_cikis", "Nereden", "", Object.entries(KALKIS).map(x => [x[0], x[1][0]]), K.cikis)}${secim("s_pas", "Pasaport", "", PAS_OZEL.concat(Object.keys(VIZE).filter(p => p !== "TR" && p !== "TRH").map(p => [p, ULKE_AD[p]]).sort((a, b) => a[1].localeCompare(b[1], "tr"))), K.pas)}${secim("s_vize", "Vize", "", [["kolay", "Kolay olanlar"], ["vizesiz", "Yalnız vizesiz"], ["hepsi", "Hepsi"]], K.arama.vize)}${secim("s_tur", "Ne tür yer", "", TUR, K.arama.tur)}</div><button class="ana genis" data-a="kapat">Tamam</button>`;

// ---- yer sayfası ---------------------------------------------------------------------------------------------------
function iklimCiz(y, ay) {
  const W = 336, H = 150, ust_ = Math.max(...y.e, ...(y.s || [])) + 3, alt = Math.min(...y.d, ...(y.s || [99])) - 3, Y1 = t => 14 + (ust_ - t) / (ust_ - alt) * (H - 24), b = W / 12;
  return `<div class="ikl"><svg viewBox="0 0 ${W} ${H + 40}" role="img" aria-label="Aylara göre gündüz ve gece sıcaklığı, yağışlı gün sayısı">${y.e.map((e, i) => { const x = i * b + b / 2, a = Y1(e), z = Y1(y.d[i]); return `<g data-a="aysec" data-v="${i}"><rect x="${i * b}" y="0" width="${b}" height="${H + 40}" class="${i === ay ? "bu" : "ara0"}" rx="6"/><rect x="${x - 6}" y="${a}" width="12" height="${Math.max(6, z - a)}" rx="6" fill="${sicRenk(e)}"/>${i === ay || i === (ay + 6) % 12 ? `<text x="${x}" y="${a - 4}" class="v">${e}°</text>` : ""}<text x="${x}" y="${H + 14}" class="${i === ay ? "v" : ""}">${AYK[i]}</text><text x="${x}" y="${H + 32}" class="ya">${y.g[i]}</text></g>`; }).join("")}${y.s ? `<polyline points="${y.s.map((s, i) => (i * b + b / 2) + "," + Y1(s)).join(" ")}" class="dz"/>` : ""}</svg><p class="not">Çubuk: gece ile gündüz arası.${y.s ? " Çizgi: deniz suyu." : ""} Alttaki sayı: ayda yağışlı gün.${y.s ? " Kıyıda gündüz birkaç derece daha sıcak olabilir." : ""}</p></div>`;
}
function vizeKutu(y) {
  const k = vizeKod(K.pas, y.u); if (k === -1) return "";
  return `<h2 class="bs">Vize</h2><div class="kart vz ${vizeRenk(k)}"><b>${kac(vizeAd(k))}</b><small>${kac(K.pas === "TR" ? "Bordo (umuma mahsus) pasaport" : K.pas === "TRH" ? "Yeşil (hususi) pasaport" : ULKE_AD[K.pas] + " pasaportu")}</small>${turkMu() && MFA[y.u] ? `<details><summary>Dışişleri ne yazıyor?</summary><p class="secilir">${kac(MFA[y.u])}</p></details>` : ""}<p class="uy">Gitmeden önce konsolosluktan doğrula. Bilgi ${turkMu() ? VERI_T.mfa + " tarihli Dışişleri sayfasından" : VERI_T.vize + " tarihli açık veriden"}, sonradan değişmiş olabilir.</p><button class="bag" data-a="disari" data-v="${MFA_ADRES}">Dışişleri sayfasını aç</button></div>`;
}
function tatilKutu(y, ay) {
  if (y.u === "KK") return ""; const yil = yilS(ay), l = y.u === "TR" ? resmiTatiller(yil).filter(t => !t.yarim).map(t => [iso(t.t), t.ad]) : (K.tatil[y.u + yil] || {}).l, b = l && l.filter(t => Number(t[0].slice(5, 7)) === ay + 1);
  return `<h2 class="bs">${AYDA[ay]} oradaki resmî tatiller</h2><div class="kart">${!l ? `<p class="not">Bu ülkenin tatil listesi alınamadı ya da kaynakta yok.</p>` : b.length ? b.map(t => `<p class="tt"><b>${gunYaz(isoOku(t[0]))}</b> ${kac(t[1])}</p>`).join("") + `<p class="not">Bu günlerde dükkânlar kapalı, yerler kalabalık olabilir.${y.u === "TR" ? "" : " Adlar İngilizce; dinî günler bir gün oynayabilir."}</p>` : `<p class="not">${yil} ${AYLAR[ay].toLocaleLowerCase("tr")} ayında resmî tatil görünmüyor.</p>`}</div>`;
}
function kurKutu(y) {
  const kod = KUR_KOD[y.u]; if (kod === "TRY") return ""; const s = kurSatir(kod), f = kurFark(kod);
  return `<h2 class="bs">Para</h2><div class="kart">${s ? `<b class="kr sayi">${s}</b>${f == null ? "" : `<p class="not">Bir yılda Türk lirasına göre %${Math.abs(f)} ${f >= 0 ? "pahalandı" : "ucuzladı"}.</p>`}<p class="not">${kac(K.kur.g ? gunYaz(isoOku(K.kur.g), true) : "")} ortalama kuru. Banka ve döviz büfesi farklı uygular.</p>` : `<p class="not">Para birimi ${kod}. Kur için internet gerekiyor.</p>`}</div>`;
}
function yerCiz(p) {
  const y = yerBul(p.i); if (!y) return ust("Yer") + bos("bilgi", "Bu yer listede yok", ""); const ay = p.ay == null ? ayS() : p.ay, h = K.arama.hava, k = vizeKod(K.pas, y.u), d = uzakY(y), iy = iyiAylar(y, y.s && h === "deniz" ? "deniz" : h === "kar" && y.t.includes("k") ? "kar" : "farketmez"), kr = K.kars.includes(y.i);
  return ust(y.a, yuv("fav", favMi(y.i) ? "yildiz" : "yildizbos", favMi(y.i) ? "Favoriden çıkar" : "Favoriye ekle", `data-v="${y.i}"`) + yuv("yerpay", "paylas", "Paylaş", `data-v="${y.i}"`)) +
    `<p class="gir">${kac(y.c)}</p><p class="not">${y.u === "TR" ? "" : kac(ULKE_AD[y.u]) + ". "}${kac((KALKIS[K.cikis] || KALKIS.izmir)[0])} çıkışlı ${uzakSoz(d, y.u === "TR")}.</p>
    <h2 class="bs">${AYDA[ay]} nasıl?</h2><ul class="nd">${nedenler(y, ay, h, k, d).map(x => `<li class="${x[0] ? "a" : "e"}">${ik(x[0] ? "tamam" : "eksi")}<span>${kac(x[1])}</span></li>`).join("")}</ul>${iklimCiz(y, ay)}${iy.length ? `<p class="not">En uygun aylar: <b>${iy.map(i => AYLAR[i]).join(", ")}</b></p>` : ""}
    <div class="cift"><button class="iki" data-a="kars" data-v="${y.i}">${kr ? "Karşılaştırmada" : "Karşılaştır"}</button><button class="ana" data-a="geziyeni" data-v="${y.i}" data-ay="${ay}">Gezi planla</button></div>${kr ? `<button class="bag tek" data-a="sayfa" data-v="karsilastir">Karşılaştırmayı aç (${K.kars.length})</button>` : ""}
    ${vizeKutu(y)}${kurKutu(y)}${tatilKutu(y, ay)}<h2 class="bs">Dışarıda bak</h2><div class="grp">${satir("disari", "ara", "Uçuş ara", "Google Uçuşlar açılır", `data-v="https://www.google.com/travel/flights?hl=tr&q=${encodeURIComponent((KALKIS[K.cikis] || KALKIS.izmir)[0] + " " + y.a.split(" (")[0] + " uçak")}"`)}${satir("disari", "konum", "Haritada aç", "", `data-v="geo:${y.n},${y.b}?q=${encodeURIComponent(yerAd(y))}"`)}</div>`;
}

// ---- karşılaştırma -------------------------------------------------------------------------------------------------
function karsCiz() {
  const ay = ayS(), l = K.kars.map(yerBul).filter(Boolean); if (!l.length) return ust("Karşılaştır") + bos("daha", "Daha yer seçmedin", "Bir yeri açıp Karşılaştır'a dokun. En çok üç yer yan yana durur.");
  const s = (ad, f, en) => { const v = l.map(f); let iyi = null; if (en && l.length > 1) { const n = v.map(x => x[1]).filter(x => x != null); if (new Set(n).size > 1) iyi = en === "az" ? Math.min(...n) : Math.max(...n); } return `<tr><th scope="row">${ad}</th>${v.map(x => `<td class="${iyi != null && x[1] === iyi ? "eniyi" : ""}">${kac(x[0])}</td>`).join("")}</tr>`; };
  return ust("Karşılaştır") + cipler("ay", AYLAR.map((x, i) => [i, x]), ay, true) + `<div class="kart tbl"><table><thead><tr><td></td>${l.map(y => `<th scope="col"><button data-a="yer" data-v="${y.i}">${kac(y.a.split(" (")[0])}</button><button class="kald" data-a="kars" data-v="${y.i}" aria-label="${kac(y.a)} çıkar">${ik("kapat")}</button></th>`).join("")}</tr></thead><tbody>
    ${s("Gündüz", y => [y.e[ay] + "°"])}${s("Gece", y => [y.d[ay] + "°"])}${l.some(y => y.s) ? s("Deniz", y => [y.s ? y.s[ay] + "°" : "yok", y.s ? y.s[ay] : null], "cok") : ""}${s("Yağışlı gün", y => [y.g[ay], y.g[ay]], "az")}${s("Vize", y => { const k = vizeKod(K.pas, y.u); return [vizeKisa(k), vizePuan(k)]; }, "cok")}${s("Uzaklık", y => { const d = Math.round(uzakY(y) / 10) * 10; return [d.toLocaleString("tr-TR") + " km", d]; }, "az")}${s("Para", y => { const kod = KUR_KOD[y.u], v = kurTL(kod); return [kod === "TRY" ? "₺" : v == null ? kod : kod + " " + tlYaz(v)]; })}${s("Para, bir yılda", y => { const f = kurFark(KUR_KOD[y.u]); return [KUR_KOD[y.u] === "TRY" ? "aynı" : f == null ? "?" : (f > 0 ? "+%" : f < 0 ? "-%" : "%") + Math.abs(f), KUR_KOD[y.u] === "TRY" ? 0 : f]; }, "az")}${s("En iyi aylar", y => [iyiAylar(y, "farketmez").map(i => AYK[i]).join(", ") || "yok"])}</tbody></table></div><p class="not">Koyu yazılan, o satırın en iyisi. Seçim senin.</p><button class="iki genis" data-a="karsbos">Hepsini çıkar</button>`;
}

// ---- gezilerim ------------------------------------------------------------------------------------------------------
const kalanG = g => Math.round((isoOku(g.gidis) - bugunG()) / G), geziBul = i => K.gezi.find(g => g.id === i) || null;
const gezinti = g => { const n = kalanG(g), d = Math.round((isoOku(g.donus) - bugunG()) / G); return n > 1 ? n + " gün kaldı" : n === 1 ? "Yarın!" : n === 0 ? "Bugün!" : d >= 0 ? "Şu an gezidesin" : "Bitti"; };
function geziListe() {
  const gz = K.gezi.slice().sort((a, b) => (kalanG(a) < 0 && isoOku(a.donus) < bugunG()) - (kalanG(b) < 0 && isoOku(b.donus) < bugunG()) || isoOku(a.gidis) - isoOku(b.gidis)), fv = K.fav.map(yerBul).filter(Boolean), ay = ayS();
  return ust("Gezilerim") + (gz.length ? gz.map(g => { const y = yerBul(g.yer), b = g.bavul || [], t = b.filter(x => x.v).length; return `<button class="kart gz" data-a="sayfa" data-v="gezi" data-p='${kac(JSON.stringify({ id: g.id }))}'><span class="say sayi">${kalanG(g) > 1 ? kalanG(g) : ""}<small>${kalanG(g) > 1 ? "gün kaldı" : kac(gezinti(g))}</small></span><span class="gzb"><b>${kac(y ? y.a : g.ad)}</b><small>${gunYaz(isoOku(g.gidis))} – ${gunYaz(isoOku(g.donus))}</small><small>${b.length ? "Bavul: " + t + " / " + b.length : ""}</small></span></button>`; }).join("") : bos("takvim", "Daha gezin yok", "Bir yeri açıp Gezi planla'ya dokun. Bavul listesi, masraf hesabı ve geri sayım burada durur.", `<button class="ana" data-a="sekme" data-v="oner">Yer seç</button>`)) +
    (fv.length ? `<h2 class="bs">Favorilerim</h2>${fv.map(y => yerKart({ y, km: uzakY(y), vk: vizeKod(K.pas, y.u) }, ay, K.arama.hava)).join("")}` : "");
}
const geziPen = (g, y) => `<h2>${kac(y.a)}</h2><form id="${g.id ? "geziduz" : "geziekle"}" data-i="${g.id || y.i}"><div class="ikialan">${alan("g_gidis", "Gidiş", g.gidis, 'type="date" required')}${alan("g_donus", "Dönüş", g.donus, 'type="date" required')}</div>${alan("g_kisi", "Kaç kişi", g.kisi, 'type="number" min="1" max="20" inputmode="numeric"')}<div class="cift"><button type="button" class="iki" data-a="kapat">Vazgeç</button><button class="ana">${g.id ? "Kaydet" : "Geziyi ekle"}</button></div></form>`;
const MASRAF = [["yol", "Yol (toplam)"], ["kal", "Bir gecelik kalacak yer"], ["gun", "Kişi başı günlük harcama"], ["dig", "Diğer (toplam)"]];
function masrafTop(g) { const y = yerBul(g.yer), m = g.mas || {}, kv = g.pb === "TRY" || !y ? 1 : kurTL(KUR_KOD[y.u]), n = Math.max(1, Math.round((isoOku(g.donus) - isoOku(g.gidis)) / G)), s = a => sayiOku(m[a]) || 0; const yerel_ = s("kal") * n + s("gun") * (n + 1) * g.kisi, dis = s("yol") + s("dig"); return { n, tl: kv == null ? null : dis + yerel_ * kv, kv }; }
const masOzet = g => { const t = masrafTop(g); return t.tl == null ? "Kur bilinmiyor, internete bağlanınca hesaplanır." : t.tl > 0 ? `Toplam <b class="sayi">${para(t.tl)}</b>, kişi başı ${para(t.tl / g.kisi)}` : "Bildiğin rakamları yaz, toplam burada çıkar."; };
function geziCiz(p) {
  const g = geziBul(p.id); if (!g) return ust("Gezi") + bos("bilgi", "Bu gezi silinmiş", ""); const y = yerBul(g.yer), kod = y ? KUR_KOD[y.u] : "TRY", b = g.bavul || [], bl = Array.from(new Set(b.map(x => x.b))), t = b.filter(x => x.v).length, ay = new Date(isoOku(g.gidis)).getUTCMonth(), m = g.mas || {};
  return ust(y ? y.a : g.ad, yuv("geziduzac", "kalem", "Tarihleri düzenle", `data-v="${g.id}"`) + yuv("gezisil", "cop", "Geziyi sil", `data-v="${g.id}"`)) +
    `<div class="sayac"><b class="sayi">${kalanG(g) > 1 ? kalanG(g) : kac(gezinti(g))}</b>${kalanG(g) > 1 ? "<span>gün kaldı</span>" : ""}<small>${gunYaz(isoOku(g.gidis), true)} ${gunAd(isoOku(g.gidis))} – ${gunYaz(isoOku(g.donus), true)}</small></div>${y ? `<p class="not">${kac(neden(y, ay, "farketmez"))} <button class="bag" data-a="yer" data-v="${y.i}" data-ay="${ay}">Yerin sayfası</button></p>` : ""}
    ${y && vizeKod(K.pas, y.u) <= -2 && vizeKod(K.pas, y.u) !== -9 ? `<p class="not uyari">${kac(vizeAd(vizeKod(K.pas, y.u)))}. Başvuruyu geciktirme, konsolosluktan sor.</p>` : ""}
    <div class="bas"><h2>Bavul</h2><small>${t} / ${b.length} hazır</small></div>${bl.map(k => `<h3 class="bvb">${kac(k)}</h3><div class="grp">${b.map((x, i) => x.b === k ? `<div class="bv"><button data-a="bavul" data-v="${i}" role="checkbox" aria-checked="${!!x.v}" class="${x.v ? "tm" : ""}"><i>${x.v ? ik("tamam") : ""}</i>${kac(x.a)}</button><button class="yu" data-a="bavulsil" data-v="${i}" aria-label="${kac(x.a)} sil">${ik("kapat")}</button></div>` : "").join("")}</div>`).join("")}
    <form id="bavulek" class="ek"><input id="b_yeni" placeholder="Listeye ekle" maxlength="60" autocomplete="off" aria-label="Bavula ekle"><button class="yu" aria-label="Ekle">${ik("arti")}</button></form>
    <h2 class="bs">Masraf</h2><p class="not">Fiyatları ben bilemem, kendi bulduğun rakamı yaz.</p>${kod !== "TRY" ? bolme("masbirim", [["TRY", "Türk lirası"], [kod, kod]], g.pb || kod) : ""}<div class="kart">${MASRAF.map(x => alan("m_" + x[0], x[1] + (x[0] === "yol" || x[0] === "dig" || kod === "TRY" ? ", ₺" : ", " + ((g.pb || kod) === "TRY" ? "₺" : kod)), m[x[0]] || "", 'inputmode="decimal" data-g="masraf"')).join("")}<p id="mast">${masOzet(g)}</p></div>
    <h2 class="bs">Not</h2><label class="alan"><textarea id="g_not" data-g="gnot" placeholder="Otel, uçuş saati, görülecek yerler" maxlength="2000">${kac(g.not || "")}</textarea></label>`;
}
/** Hatirlat.java bu dosyayı okur: gidişe 7 ve 1 gün kala bildirim. */
const hatirYaz = () => yerel("yazAd", "hatir", JSON.stringify(K.gezi.filter(g => isoOku(g.gidis) >= bugunG()).map(g => ({ id: String(g.id), ad: (yerBul(g.yer) || {}).a || g.ad, gidis: g.gidis }))));

// ---- tatil sekmesi ---------------------------------------------------------------------------------------------------
function tatilCiz() {
  const b = bugunG(), l = kopruler(b, K.izin, K.cts, 6).sort((x, y) => x.b - y.b), yk = []; for (let y = new Date(b).getUTCFullYear(); y < new Date(b).getUTCFullYear() + 2; y++) yk.push(...resmiTatiller(y).filter(t => t.t >= b && t.t < b + 365 * G)); const ok = OKUL.filter(o => isoOku(o[2]) >= b);
  return ust("Tatil bul") + `<p class="not">Kaç gün izin kullanabilirsin?</p>${bolme("izin", [1, 2, 3, 4, 5, 7, 10].map(x => [x, x]), K.izin)}<div class="grp">${anahtar("t_cts", "Cumartesi çalışıyorum", "", K.cts)}</div><h2 class="bs">${K.izin} gün izinle en uzun boşluklar</h2>${l.map(x => `<button class="kart kp" data-a="koprusec" data-b="${x.b}" data-s="${x.s}"><span class="say sayi">${x.g}<small>gün</small></span><span class="gzb"><b>${gunYaz(x.b)} – ${gunYaz(x.s)}</b><small>${kac(x.ta.join(", "))}</small><small>${x.izin} gün izin${x.th ? ". Bayram günü tahmini" : ""}</small></span>${ik("ok").replace("<svg", '<svg class="ok"')}</button>`).join("") || bos("takvim", "Uygun boşluk çıkmadı", "İzin gününü değiştir.")}
    <p class="not">Dokununca o ay için yer önerir. Arife günleri öğleden sonra tatildir, burada çalışma günü saydım.</p>${ok.length ? `<h2 class="bs">Okul tatilleri</h2><div class="kart">${ok.map(o => `<p class="tt"><b>${kac(o[0])}</b> ${o[0].includes("başlangıcı") ? gunYaz(isoOku(o[1]), true) : gunYaz(isoOku(o[1])) + " – " + gunYaz(isoOku(o[2]), true)}</p>`).join("")}<p class="not">MEB 2026-2027 takvimi.</p></div>` : ""}
    <h2 class="bs">Resmî tatiller</h2><div class="kart">${yk.map(t => `<p class="tt"><b>${gunYaz(t.t)}</b> ${kac(t.ad)}${t.yarim ? " (yarım gün)" : ""}${t.th ? " (tahmini)" : ""}<small>${gunAd(t.t)}</small></p>`).join("")}</div>`;
}

const kaynakCiz = () => ust("Kaynaklar") + [["Hava ve deniz", "NASA POWER projesinin günlük verisinden hesaplandı, 2016-2025 ortalaması. Yaklaşık 50 km'lik alanın ortalamasıdır; kıyıda gündüz birkaç derece daha sıcak olabilir. Yükseklik farkı düzeltildi."], ["Vize, Türk pasaportu", "Dışişleri Bakanlığı'nın " + VERI_T.mfa + " tarihli sayfası. Kurallar sık değişir."], ["Vize, öbür pasaportlar", "Passport Index Data (MIT lisansı, © 2026 imorte), " + VERI_T.vize + "."], ["Kur", "Frankfurter (frankfurter.dev), birçok kaynağın ortalaması."], ["Yurt dışı tatilleri", "Nager.Date. Türkiye tatilleri Diyanet ve resmî takvimden elle girildi; 2028 bayramları tahmindir."], ["Harita", "Natural Earth, kamu malı."], ["Yer listesi", YERLER.length + " yeri ben seçtim. Listede olmayan yer kötü demek değildir. Güvenlik önerisi verilmez, Dışişleri duyurularına bak."]].map(x => `<div class="kart"><b>${kac(x[0])}</b><p class="not">${kac(x[1])}</p></div>`).join("") + `<button class="bag tek" data-a="disari" data-v="https://www.mfa.gov.tr/">Dışişleri Bakanlığı'nı aç</button>`;

const geziP = () => geziBul((ustSayfa() || { p: {} }).p.id);
let masZ = 0;
Tatli.baslat({
  id: "gezi", ad: "Nereye Gideyim?", varsayilan: YENI, yedek: () => K.gezi.length || K.fav.length,
  ikon: { pusula: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM6.500 17.500l7.500-3.500 3.500-7.500-7.500 3.500zM12 10.900a1.100 1.100 0 1 1 0 2.200 1.100 1.100 0 0 1 0-2.200z", bavul: "M17 6h-2V3a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v3H7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2v1h2v-1h6v1h2v-1a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2zM10.500 3.500h3V6h-3zM17 19H7V8h10zM9 10h2v7H9zm4 0h2v7h-2z", takvim: "M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14c0 1.100.9 2 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V9h14zM7 11h5v5H7z" },
  sekmeler: [{ id: "oner", ad: "Öner", ikon: "pusula", ciz: onerCiz, acildi: () => { ayGoster(); haritaCiz(S.liste.slice(0, SUZ.kac)); }, yenilendi: () => { ayGoster(); haritaCiz(S.liste.slice(0, SUZ.kac)); } }, { id: "gezi", ad: "Gezilerim", ikon: "bavul", ciz: geziListe }, { id: "tatil", ad: "Tatil", ikon: "takvim", ciz: tatilCiz },
    { id: "ayar", ad: "Ayarlar", ikon: "ayar", ciz: () => ust("Ayarlar") + guncelKart() + `<div class="grp">${secim("s_cikis", "Nereden çıkıyorsun", "", Object.entries(KALKIS).map(x => [x[0], x[1][0]]), K.cikis)}${secim("s_pas", "Pasaport", "", PAS_OZEL.concat(Object.keys(VIZE).filter(p => p !== "TR" && p !== "TRH").map(p => [p, ULKE_AD[p]]).sort((a, b) => a[1].localeCompare(b[1], "tr"))), K.pas)}${anahtar("s_cocuk", "Çocukla geziyoruz", "Bavula çocuğun eşyalarını da ekler", K.cocuk)}${yerel("bildirimVar") === false ? satir("bildirim", "takvim", "Geri sayım bildirimi kapalı", "Gidişe 7 ve 1 gün kala haber verebilmem için aç") : ""}</div><h2 class="bs">Bilgi</h2><div class="grp">${satir("sayfa", "bilgi", "Kaynaklar", "Bilgiler nereden geliyor", 'data-v="kaynak"')}</div>` + temelAyarlar() }],
  sayfalar: { yer: { ciz: yerCiz, acildi: p => { const y = yerBul(p.i); kurAl(); if (y) tatilAl(y.u, yilS(p.ay == null ? ayS() : p.ay)); }, yenilendi: p => { const y = yerBul(p.i); if (y) tatilAl(y.u, yilS(p.ay == null ? ayS() : p.ay)); } }, karsilastir: { ciz: karsCiz, acildi: () => { ayGoster(); kurAl(); }, yenilendi: ayGoster }, gezi: { ciz: geziCiz, acildi: () => { kurAl(); }, kapandi: () => clearTimeout(masZ) }, kaynak: { ciz: kaynakCiz } },
  basla: () => {
    const d = (o, a, l, v) => { if (!l.includes(o[a])) o[a] = v; }; d(K.arama, "hava", Object.keys(HAVA), "farketmez"); d(K.arama, "uzak", Object.keys(UZAK), "orta"); d(K.arama, "vize", ["kolay", "vizesiz", "hepsi"], "kolay"); d(K.arama, "tur", TUR.map(t => t[0]), ""); if (!VIZE[K.pas]) K.pas = "TR"; if (!KALKIS[K.cikis]) K.cikis = "manisa";
    K.fav = K.fav.filter(yerBul); K.kars = K.kars.filter(yerBul).slice(0, 3); for (const a of ["o", "e"]) if (!duzNesne(K.kur[a])) K.kur[a] = {}; for (const a in K.tatil) if (!duzNesne(K.tatil[a]) || !Array.isArray(K.tatil[a].l)) delete K.tatil[a];
    K.gezi = K.gezi.filter(g => duzNesne(g) && g.id && isFinite(isoOku(g.gidis)) && isFinite(isoOku(g.donus))); K.gezi.forEach(g => { g.kisi = Math.max(1, Math.min(20, Number(g.kisi) || 1)); g.bavul = (Array.isArray(g.bavul) ? g.bavul : []).filter(x => duzNesne(x) && x.a); if (!duzNesne(g.mas)) g.mas = {}; });
    hatirYaz(); setTimeout(() => kurAl(), 1500);
  },
  yedekGeldi: () => U.basla(), niyet: n => { const g = geziBul(n.replace(/^gezi:/, "")); sekmeAc("gezi"); if (g) sayfaAc("gezi", { id: g.id }); }, mesgul: () => false,
  eylem: {
    ay: d => { K.arama.ay = Number(d.v); SUZ.kac = 10; kaydet(); const x = $(".cip.kay"), s = x ? x.scrollLeft : 0; ciz(); const x2 = $(".cip.kay"); if (x2) x2.scrollLeft = s; ayGoster(); }, hava: d => { K.arama.hava = d.v; SUZ.kac = 10; kaydet(); ciz(); }, uzak: d => { K.arama.uzak = d.v; SUZ.kac = 10; kaydet(); ciz(); }, suz: () => pencere("suz", suzPen()), cok: () => { SUZ.kac += 20; ciz(); }, genislet: () => { if (K.arama.hava === "kar" && ![11, 0, 1, 2].includes(ayS())) K.arama.ay = 0; K.arama.uzak = "hepsi"; K.arama.vize = "hepsi"; K.arama.tur = ""; kaydet(); ciz(); },
    yer: d => sayfaAc("yer", { i: d.v, ay: d.ay == null ? undefined : Number(d.ay) }), aysec: d => { const y = ustSayfa(); if (y) { y.p.ay = Number(d.v); ciz(); } }, fav: d => { const i = K.fav.indexOf(d.v); if (i < 0) K.fav.push(d.v); else K.fav.splice(i, 1); kaydet(); ciz(); serit(i < 0 ? "Favorilere eklendi" : "Favorilerden çıktı"); },
    yerpay: d => { const y = yerBul(d.v), k = vizeKod(K.pas, y.u), p = ustSayfa().p, ay = p.ay == null ? ayS() : p.ay; yerel("paylas", yerAd(y) + "\n" + y.c + "\n" + neden(y, ay, K.arama.hava) + (k === -1 ? "" : "\n" + vizeAd(k) + " (gitmeden konsolosluktan doğrula)")); },
    kars: d => { const i = K.kars.indexOf(d.v); if (i >= 0) K.kars.splice(i, 1); else if (K.kars.length >= 3) { serit("En çok üç yer yan yana durur", "Aç", () => sayfaAc("karsilastir")); return; } else K.kars.push(d.v); kaydet(); ciz(); }, karsbos: () => { K.kars = []; kaydet(); ciz(); }, disari: d => { if (yerel("ac", d.v) === false) serit("Açılamadı"); },
    geziyeni: d => { const y = yerBul(d.v), ay = Number(d.ay), k = S.kopru; let b = k && new Date(k.b).getUTCMonth() === ay ? k.b : gunu(yilS(ay), ay + 1, 10), s = k && b === k.b ? k.s : b + 5 * G; if (b < bugunG()) { b = bugunG() + 7 * G; s = b + 5 * G; } S.gy = d.v; pencere("gezi", geziPen({ gidis: iso(b), donus: iso(s), kisi: K.sonKisi || 2 }, y)); },
    geziduzac: d => { const g = geziBul(d.v); if (g) pencere("gezi", geziPen(g, yerBul(g.yer) || { a: g.ad })); }, gezisil: d => sor("Gezi silinsin mi?", "Sil", () => { K.gezi = K.gezi.filter(g => g.id !== d.v); kaydet(); hatirYaz(); sayfaGeri(); }, "Bavul listesi ve notlar da silinir."),
    bavul: d => { const g = geziP(), x = g && g.bavul[Number(d.v)]; if (!x) return; x.v = x.v ? 0 : 1; kaydet(); ciz(); }, bavulsil: d => { const g = geziP(), i = Number(d.v), x = g && g.bavul[i]; if (!x) return; g.bavul.splice(i, 1); kaydet(); ciz(); serit("Silindi", "Geri al", () => { g.bavul.splice(i, 0, x); kaydet(); ciz(); }); },
    masbirim: d => { const g = geziP(); if (g) { g.pb = d.v; kaydet(); ciz(); } }, izin: d => { K.izin = Number(d.v); kaydet(); ciz(); }, koprusec: d => { S.kopru = { b: Number(d.b), s: Number(d.s) }; K.arama.ay = new Date(S.kopru.b + 2 * G).getUTCMonth(); kaydet(); sekmeAc("oner"); serit(gunYaz(S.kopru.b) + " – " + gunYaz(S.kopru.s) + " için yer seç"); }, bildirim: () => izin("bildirim", () => { if (yerel("bildirimVar") === false) yerel("ayarAc", "bildirim"); ciz(); })
  },
  degis: { s_cikis: x => { K.cikis = x.value; kaydet(); ciz(); }, s_pas: x => { K.pas = x.value; kaydet(); ciz(); }, s_vize: x => { K.arama.vize = x.value; kaydet(); ciz(); }, s_tur: x => { K.arama.tur = x.value; kaydet(); ciz(); }, s_cocuk: x => { K.cocuk = x.checked; kaydet(); }, t_cts: x => { K.cts = x.checked; kaydet(); ciz(); } },
  girdi: { masraf: x => { const g = geziP(); if (!g) return; g.mas[x.id.slice(2)] = x.value.slice(0, 20); kaydet(); $("#mast").innerHTML = masOzet(g); }, gnot: x => { const g = geziP(); if (g) { g.not = x.value; kaydet(); } } },
  gonder: {
    geziekle: f => { const a = tarihOku(); if (!a) return; const y = yerBul(f.dataset.i), ay = new Date(a.b).getUTCMonth(), g = { id: "g" + Date.now().toString(36), yer: y.i, ad: y.a, gidis: iso(a.b), donus: iso(a.s), kisi: a.k, bavul: bavulKur(y, ay, Math.round((a.s - a.b) / G), vizeKod(K.pas, y.u), K.cocuk), mas: {}, pb: KUR_KOD[y.u], not: "" }; K.gezi.push(g); K.sonKisi = a.k; S.kopru = null; kaydet(); hatirYaz(); pencereKapat(); sekmeAc("gezi"); if (S.yol.length) S.yol = []; sayfaAc("gezi", { id: g.id }); if (yerel("bildirimVar") === false && !K.sor) { K.sor = 1; kaydet(); izin("bildirim", () => {}); } },
    geziduz: f => { const a = tarihOku(), g = geziBul(f.dataset.i); if (!a || !g) return; g.gidis = iso(a.b); g.donus = iso(a.s); g.kisi = a.k; kaydet(); hatirYaz(); pencereKapat(); ciz(); },
    bavulek: () => { const g = geziP(), m = deger("b_yeni").trim(); if (!g || !m) return; if (g.bavul.some(x => kucuk(x.a) === kucuk(m))) { serit("Zaten listede"); return; } g.bavul.push({ b: "Eklediklerim", a: m.slice(0, 60), v: 0 }); kaydet(); $("#b_yeni").value = ""; ciz(); }
  }
});
function tarihOku() { const b = isoOku(deger("g_gidis")), s = isoOku(deger("g_donus")), k = Math.max(1, Math.min(20, Math.round(Number(deger("g_kisi"))) || 1)); if (!isFinite(b) || !isFinite(s)) { serit("Tarihleri seç"); return null; } if (s < b) { serit("Dönüş gidişten önce olamaz"); return null; } if (s - b > 120 * G) { serit("Gezi en çok 120 gün olabilir"); return null; } return { b, s, k }; }
