"use strict";
/* Yoldaki trafik uygulamaları: İçişleri Bakanlığı'nın yarım saatte bir yenilenen açık verisi. Uygulamaların yeri değil, il il sayısı verilir; hız koridorları (ortalama hız) adı ve sınırıyla gelir. */
const RES = { is: false, d: null, z: 0, hata: "", no: 0 };
const resVar = () => typeof yerelVar === "function" && yerelVar("resmi");
const ilceBul = id => { for (const x of ILCE) for (const i of x[2]) if (i[0] === +id) return { id: i[0], ad: i[1], il: x[1], ilId: x[0], lat: i[2], lon: i[3] }; return null; };
function ilceYakin(lat, lon) { let e = null, m = 1e18; const c = Math.cos(lat * Math.PI / 180); for (const x of ILCE) for (const i of x[2]) { const a = i[2] - lat, b = (i[3] - lon) * c, d = a * a + b * b; if (d < m) { m = d; e = i[0]; } } return m < 1 ? ilceBul(e) : null; }
/** Bakanlık yanıtından sayfada kullanılanlar. Bozuksa null. */
function resOku(j) {
  const d = j && j.success && j.data; if (!d || !Array.isArray(d.Cities)) return null; const n = x => Math.max(0, Math.round(+x || 0)), g = {}, kor = [], uc = [];
  for (const t of Array.isArray(d.SpeedTunnels) ? d.SpeedTunnels : []) { if (!t || t.activity !== 3 || !t.name) continue; const ad = String(t.name).trim().replace(/\s+/g, " "), a = ad + "|" + n(t.length); if ([t.startLatY, t.startLonX, t.endLatY, t.endLonX].every(x => typeof x === "number" && x > 20 && x < 50)) uc.push({ hiz: n(t.speedLimit), res: true, km: n(t.length), a: [Math.round(t.startLatY * 1e5), Math.round(t.startLonX * 1e5)], z: [Math.round(t.endLatY * 1e5), Math.round(t.endLonX * 1e5)] }); if (g[a]) continue; g[a] = 1; kor.push({ ad, hiz: n(t.speedLimit), km: n(t.length) }); }
  return { radar: n(d.RadarCount), kontrol: n(d.ControlPointCount), kor, uc: uc.sort((a, b) => a.km - b.km), iller: d.Cities.filter(c => c && c.City).map(c => ({ ad: String(c.City), r: n(c.Radarli), k: n(c.Radarsiz) })).filter(c => c.r || c.k) };
}
/** Nereye: açık yol tarifi varsa onun hedefi, yoksa sayfada seçilen ilçe. */
const resHedef = () => RH.st && RH.h && !RH.demo ? ilceYakin(RH.h.lat, RH.h.lon) : K.resH ? ilceBul(K.resH) : null;
/** Açık seçim kutusu çizimle kapanmasın. */
const secAcik = () => !!document.activeElement && document.activeElement.tagName === "SELECT";
const resCiz = () => { if (S.yol.length && ustSayfa().ad === "radarlar" && !S.pencere && !yaziyor() && !secAcik()) ciz(); };
/** Bir hedef için tek seferlik soru; sayfanın durumuna dokunmaz. */
async function resSor(h) {
  const a = YER && ilceYakin(YER.lat, YER.lon); if (!resVar() || !a || !h || a.id === h.id) return null; const p = i => i.id + "_" + i.lat.toFixed(5) + "_" + i.lon.toFixed(5);
  try { const r = await fetch("veri/resmi?a=" + p(a) + "&b=" + p(h) + "&yas=30"); if (r.status !== 200) return null; const z = Number(r.headers.get("X-Zaman")) || Date.now(); return Date.now() - z < 3600000 ? resOku(await r.json()) : null; } catch (x) { return null; }
}
async function resBak(yas) {
  if (!resVar() || !YER) return null; const a = ilceYakin(YER.lat, YER.lon), b = resHedef(), no = ++RES.no; RES.hata = "";
  if (!a || !b || a.id === b.id) { RES.is = false; RES.d = null; if (a && b) RES.hata = "ayni"; resCiz(); return null; }
  const an = a.id + "_" + b.id; if (RES.an !== an) RES.d = null; RES.an = an; RES.a = a; RES.b = b; RES.is = true; resCiz(); let d = null, z = 0; const p = i => i.id + "_" + i.lat.toFixed(5) + "_" + i.lon.toFixed(5);
  try { const r = await fetch("veri/resmi?a=" + p(a) + "&b=" + p(b) + "&yas=" + yas); if (r.status === 200) { d = resOku(await r.json()); z = Number(r.headers.get("X-Zaman")) || Date.now(); } } catch (h) {}
  if (no !== RES.no) return null; RES.is = false; if (d) { RES.d = d; RES.z = z; } else RES.hata = "yok"; resCiz(); return d;
}
/** Sesli özet. */
function resSoz(d) {
  const l = d.iller.filter(x => x.r).sort((a, b) => b.r - a.r), k = d.kor.length ? ` ${d.kor.length} hız koridoru var, ortalama hızına dikkat et.` : "";
  return (d.radar ? `Bu yolda ${d.radar} radarlı uygulama var${l.length ? ": " + l.slice(0, 4).map(x => x.ad + " " + x.r).join(", ") + (l.length > 4 ? " ve başka iller" : "") : ""}.` : "Bu yolda bildirilen radarlı uygulama yok.") + k;
}
/** Yol tarifi başlayınca bir kez söyler. Eski (bir saatten) bilgi söylenmez. */
async function resRota() { if (!resVar() || !radAcik() || K.resSes === false) return; const st = RH.st; if (!st || RH.demo) return; const d = await resBak(30); if (d && RH.st && Date.now() - RES.z < 3600000 && (d.radar || d.kor.length)) { const s = resSoz(d); serit(s); setTimeout(() => { if (RH.st) rotaSoyle(s); }, 6000); } }
function resKomut() {
  if (!resVar()) { de("Bunun için uygulamanın yeni sürümü gerekiyor."); return; } if (!YER) { de("Yerin henüz bilinmiyor."); return; } if (!resHedef()) { EYLEM.radlar(); de("Nereye gideceğini seç, yoldaki uygulamaları söyleyeyim."); return; }
  resBak(30).then(d => { de(d ? resSoz(d) + (Date.now() - RES.z > 3600000 ? " Bu bilgi eski, internete ulaşamadım." : "") : RES.hata === "ayni" ? "Gideceğin yer aynı ilçede." : "Bakanlığın sayfasına ulaşamadım."); });
}
function resH() {
  if (!radAcik()) return ""; const bas = '<h2 class="bs">Yolundaki uygulamalar</h2>'; if (!resVar()) return bas + '<p class="not">Polis ve jandarma uygulamalarının güncel sayısı için uygulamanın yeni sürümü (2.2) gerekiyor.</p>';
  const rt = RH.st && RH.h && !RH.demo, h = resHedef(), il = rt ? null : ILCE.find(x => x[0] === +(S.resIl || h && h.ilId || 0)), ad = x => [x[0], x[1]], tr = (a, b) => a[1].localeCompare(b[1], "tr");
  const sec = rt ? `<p class="not">Açık yol tarifin: ${kac(RH.h.ad || "Hedef")}</p>` : `<div class="grp">${secim("r_resil", "Nereye: il", "", [["", "Seç"]].concat(ILCE.map(ad).sort(tr)), il ? il[0] : "")}${il ? secim("r_resilce", "İlçe", "", [["", "Seç"]].concat(il[2].map(ad).sort(tr)), h && h.ilId === il[0] ? h.id : "") : ""}</div>`;
  let s = ""; const d = RES.d;
  if (h && !S.resIl) { if (RES.is) s += '<p class="not" role="status">Bakanlığın sayfasına bakılıyor…</p>'; else if (RES.hata === "ayni") s += '<p class="not">Gideceğin yer bulunduğun ilçede. Başka bir ilçe seç.</p>'; else if (RES.hata) s += `<p class="not" role="status">Bakanlığın sayfasına ulaşılamadı. Biraz sonra Yenile'ye dokun.</p>`;
    if (d) s += `<p class="not" role="status">${kac(RES.a.il + " " + RES.a.ad)} → ${kac(RES.b.il + " " + RES.b.ad)}. Bakıldı: ${tarihYaz(RES.z)} ${saatYaz(RES.z)}</p><div class="grp"><div class="sat">${ik("radar")}<span><b>${d.radar} radarlı uygulama</b><small>${d.kontrol} radarsız kontrol · ${d.kor.length} hız koridoru</small></span></div>${d.iller.map(x => `<div class="sat">${ik("konum")}<span><b>${kac(x.ad)}</b><small>${x.r} radarlı · ${x.k} radarsız</small></span></div>`).join("")}</div>${d.kor.length ? `<h2 class="bs">Hız koridorları</h2><div class="grp">${d.kor.map(x => `<div class="sat">${ik("yol")}<span><b>${kac(x.ad)}</b><small>${[x.hiz ? "Ortalama sınır " + x.hiz : "", x.km ? x.km + " km" : ""].filter(Boolean).join(" · ")}</small></span></div>`).join("")}</div>` : ""}`; }
  return bas + sec + s + `<p class="not">Kaynak: İçişleri Bakanlığı, yarım saatte bir yenilenir. Uygulamaların tam yeri açıklanmaz, yalnız ildeki sayısı bilinir. Bakanlığın seçtiği yol seninkinden farklı olabilir.</p>`;
}
const RESDEG = { r_resil(e) { S.resIl = +e.value || 0; if (!e.value) { K.resH = 0; kay(); RES.d = null; } e.blur(); ciz(); }, r_resilce(e) { const v = +e.value || 0; if (!v) return; K.resH = v; S.resIl = 0; kay(); e.blur(); RES.d = null; ciz(); resBak(30); }, r_eski(e) { K.radEski = e.checked; RADE.an = ""; kay(); }, r_resses(e) { K.resSes = e.checked; kay(); } };
