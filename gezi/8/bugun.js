"use strict";
/* Bugün: gezi sürerken o günün planı, yerel saat, kur ve acil numaralar. Hiçbiri internet istemez (kur son alınandır).
   uyg.js'ten önce yüklenir; oradaki işlevler yalnız çağrı anında kullanılır. Kayda yeni alan eklemez. */
/** Ülkenin saat dilimi; aynı ülkede ayrı saat kullanan yerler SAAT_YER'de. */
const SAAT_U = { TR: "Europe/Istanbul", KK: "Asia/Nicosia", GE: "Asia/Tbilisi", AZ: "Asia/Baku", BA: "Europe/Sarajevo", RS: "Europe/Belgrade", MK: "Europe/Skopje", AL: "Europe/Tirane", XK: "Europe/Belgrade", ME: "Europe/Podgorica", MD: "Europe/Chisinau", GR: "Europe/Athens", BG: "Europe/Sofia", RO: "Europe/Bucharest", HU: "Europe/Budapest", AT: "Europe/Vienna", CZ: "Europe/Prague", PL: "Europe/Warsaw", DE: "Europe/Berlin", NL: "Europe/Amsterdam", BE: "Europe/Brussels", FR: "Europe/Paris", IT: "Europe/Rome", ES: "Europe/Madrid", PT: "Europe/Lisbon", CH: "Europe/Zurich", GB: "Europe/London", IE: "Europe/Dublin", DK: "Europe/Copenhagen", SE: "Europe/Stockholm", NO: "Europe/Oslo", FI: "Europe/Helsinki", IS: "Atlantic/Reykjavik", HR: "Europe/Zagreb", SI: "Europe/Ljubljana", MT: "Europe/Malta", EE: "Europe/Tallinn", EG: "Africa/Cairo", MA: "Africa/Casablanca", TN: "Africa/Tunis", JO: "Asia/Amman", AE: "Asia/Dubai", QA: "Asia/Qatar", OM: "Asia/Muscat", KZ: "Asia/Almaty", UZ: "Asia/Tashkent", KG: "Asia/Bishkek", LK: "Asia/Colombo", MV: "Indian/Maldives", TH: "Asia/Bangkok", MY: "Asia/Kuala_Lumpur", ID: "Asia/Jakarta", SG: "Asia/Singapore", VN: "Asia/Ho_Chi_Minh", KH: "Asia/Phnom_Penh", PH: "Asia/Manila", JP: "Asia/Tokyo", KR: "Asia/Seoul", CN: "Asia/Shanghai", HK: "Asia/Hong_Kong", MN: "Asia/Ulaanbaatar", TZ: "Africa/Dar_es_Salaam", KE: "Africa/Nairobi", ZA: "Africa/Johannesburg", MU: "Indian/Mauritius", SC: "Indian/Mahe", US: "America/New_York", MX: "America/Mexico_City", CU: "America/Havana", DO: "America/Santo_Domingo", BR: "America/Sao_Paulo", AR: "America/Argentina/Buenos_Aires", CO: "America/Bogota", PE: "America/Lima", CL: "America/Santiago", PA: "America/Panama", AU: "Australia/Sydney", NZ: "Pacific/Auckland", NP: "Asia/Kathmandu" };
const SAAT_YER = { "kanarya-adalari": "Atlantic/Canary", madeira: "Atlantic/Madeira", bali: "Asia/Makassar", "meksika-canc-n": "America/Cancun" };
const saatDilim = y => y ? SAAT_YER[y.i] || SAAT_U[y.u] || "" : "";
/** Yerin saati: {s: "14:05", f: Türkiye'den fark (dakika), g: gün adı}; telefon bu dilimi tanımıyorsa boş. */
function yerSaat(dilim, z) {
  const d = new Date(z == null ? Date.now() : z); if (!dilim) return null;
  const say = tz => { const o = {}; new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d).forEach(x => { o[x.type] = Number(x.value); }); return Date.UTC(o.year, o.month - 1, o.day, o.hour % 24, o.minute); };
  try { const a = say(dilim); return { s: new Date(a).toISOString().slice(11, 16), f: Math.round((a - say("Europe/Istanbul")) / 6e4), g: gunAd(a), t: a }; } catch (x) { return null; }
}
const farkSoz = f => { const a = Math.abs(f), s = [Math.floor(a / 60) ? Math.floor(a / 60) + " saat" : "", a % 60 ? a % 60 + " dakika" : ""].filter(Boolean).join(" "); return f ? "Türkiye'den " + s + (f > 0 ? " ileri" : " geri") : "Türkiye ile aynı saat"; };
const suruyorMu = g => { const b = bugunG(); return isoOku(g.gidis) <= b && isoOku(g.donus) >= b; }, surenler = () => K.gezi.filter(suruyorMu).sort((a, b) => isoOku(b.gidis) - isoOku(a.gidis));
/** Bir günün kayıtları ve planı, saat sırasıyla; önce süren kalacak yer ve araçlar, saatsizler sonda. */
function gunIsleri(g, t) {
  const n = Math.round((t - isoOku(g.gidis)) / G), i = iso(t), l = g.plan[n] || [];
  const sur = rezSira(g).filter(r => r.bit && r.tar < i && r.bit >= i).map(r => ({ s: "", ad: r.ad, alt: r.bit === i ? r.t === "otel" ? "Çıkış günü" : "Son gün" : "Sürüyor", r }));
  const is = rezSira(g).filter(r => r.tar === i).map(r => ({ s: r.s || "", ad: r.ad, alt: [rezTur(r.t), r.kod ? "Kod: " + r.kod : ""].filter(Boolean).join(" · "), r })).concat(planSira(l).map(x => ({ s: x.s || "", ad: x.a, alt: "", p: l.indexOf(x) })));
  return sur.concat(is.map((x, k) => [x, k]).sort((a, b) => !a[0].s - !b[0].s || a[0].s.localeCompare(b[0].s) || a[1] - b[1]).map(x => x[0]));
}
const kacinciGun = g => Math.round((bugunG() - isoOku(g.gidis)) / G) + 1;
const bugunKart = () => surenler().map(g => { const l = gunIsleri(g, bugunG()).filter(x => x.alt !== "Sürüyor"); return `<button class="kart bgk" data-a="sayfa" data-v="bugun" data-p='${kac(JSON.stringify({ id: g.id }))}'>${ik("takvim")}<span><b>Bugün: ${kac(geziAd(g))}, ${kacinciGun(g)}. gün</b><small>${l.length ? kac(l.slice(0, 2).map(x => (x.s ? x.s + " " : "") + x.ad).join(", ")) + (l.length > 2 ? " ve " + (l.length - 2) + " iş daha" : "") : "Yerel saat, kur ve acil numaralar"}</small></span>${ik("ok")}</button>`; }).join("");
const saatH = y => { const o = yerSaat(saatDilim(y)), tr = o && yerSaat("Europe/Istanbul"); return !o ? "" : `<div class="kart bgs"><div><small>${kac(ULKE_AD[y.u])}</small><b class="sayi">${o.s}</b><small>${o.g}</small></div>${o.f ? `<div><small>Türkiye</small><b class="sayi">${tr.s}</b><small>${tr.g}</small></div>` : ""}<p class="not">${farkSoz(o.f)}</p></div>`; };
function bugunCiz(p) {
  const g = geziBul(p.id); if (!g) return ust("Bugün") + bos("bilgi", "Bu gezi silinmiş", "");
  if (!suruyorMu(g)) return ust("Bugün") + bos("takvim", "Bugün bu gezide değilsin", `${geziAd(g)}: ${gunYaz(isoOku(g.gidis))} – ${gunYaz(isoOku(g.donus))}. Bu sayfa gezi günlerinde dolar.`, `<button class="ana" data-a="sayfa" data-v="gezi" data-p='${kac(JSON.stringify({ id: g.id }))}'>Geziyi aç</button>`);
  const y = yerBul(g.yer), t = bugunG(), k = kacinciGun(g), n = gunSay(g), l = gunIsleri(g, t), yr = k < n ? gunIsleri(g, t + G).filter(x => x.alt !== "Sürüyor") : [], kod = y ? KUR_KOD[y.u] : "TRY", kur = kod === "TRY" ? "" : kurSatir(kod), har = g.har.filter(h => h.t === iso(t)).reduce((a, h) => a + harKurus(h), 0);
  return ust("Bugün", yuv("sayfa", "bavul", "Gezinin tamamı", `data-v="gezi" data-p='${kac(JSON.stringify({ id: g.id }))}'`)) + `<p class="bgb"><b>${kac(geziAd(g))}</b><small>${gunYaz(t)} ${gunAd(t)} · ${n === 1 ? "günübirlik gezi" : k === n ? k + ". gün, son gün" : n + " günün " + k + ". günü"}</small></p><div id="bg_s">${y ? saatH(y) : ""}</div>
    <section class="kart pg"><div class="bas"><h3>Bugünün planı</h3>${yuv("planekle", "arti", "Bugüne ekle", `data-g="${k - 1}"`)}</div>${l.length ? l.map(x => `<button class="pm ${x.r ? "rz" : ""}" ${x.r ? `data-a="rezduz" data-v="${x.r.id}"` : `data-a="planduz" data-g="${k - 1}" data-i="${x.p}"`}><b class="sayi">${kac(x.s)}</b><span>${kac(x.ad)}${x.alt ? `<small>${kac(x.alt)}</small>` : ""}</span></button>`).join("") : `<p class="not">Bugüne bir şey yazılmamış. Artıya dokunup ekle.</p>`}</section>
    ${k < n ? `<p class="not bgy"><b>Yarın:</b> ${yr.length ? kac(yr.slice(0, 4).map(x => (x.s ? x.s + " " : "") + x.ad + (x.alt === "Çıkış günü" ? " (çıkış günü)" : "")).join(", ")) + (yr.length > 4 ? " ve " + (yr.length - 4) + " iş daha" : "") : "plan yok"}</p>` : ""}
    <div class="bas"><h2>Para</h2>${cevDug(kod)}<button class="bag" data-a="harekle">Harcama ekle</button></div><div class="kart">${kod === "TRY" ? "" : kur ? `<b class="sayi">${kur}</b><p class="not">${gunYaz(isoOku(K.kur.g) || K.kur.z, true)} kuru. Banka ve döviz büfesi farklı uygular.</p>` : `<p class="not">Kur bilinmiyor. İnternete bağlanınca gelir.</p>`}<p>Bugün harcanan: <b class="sayi">${kr(har)}</b></p></div>
    ${y && ACIL[y.u] ? `<h2 class="bs">Acil durumda, ${kac(ULKE_AD[y.u])}</h2>${g.oz ? `<p class="not uyari">Bu gezi için ülke olarak ${kac(ULKE_AD[y.u])} seçili. Başka ülkedeysen bu numaralar, saat ve kur geçerli değildir.</p>` : ""}<div class="grp acl">${acilH(y.u, y.u !== "TR")}</div><p class="not">Numaralar ${ULKE_T} tarihli; otele de sor. Dokununca telefona yazılır, aramayı sen başlatırsın.</p>` : ""}`;
}
let BGZ = 0, BGGUN = bugunG();
/** Saat dakikada bir yazılır; gün dönünce sayfa yenilenir (açık pencere ve yazı varken beklenir). */
function bugunTik() {
  if (document.hidden) return; const s = ustSayfa(), e = s && s.ad === "bugun" && $("#bg_s"), g = e && geziBul(s.p.id), y = g && yerBul(g.yer);
  if (y && suruyorMu(g)) { const h = saatH(y); if (e.innerHTML !== h) e.innerHTML = h; }
  if (bugunG() !== BGGUN && bostaMi()) { BGGUN = bugunG(); ciz(); }
}
EKSAYFA.bugun = { ciz: bugunCiz, acildi: () => kurAl() };
const bugunBasla = () => { if (BGZ) return; BGZ = setInterval(bugunTik, 10000); document.addEventListener("visibilitychange", bugunTik); };
