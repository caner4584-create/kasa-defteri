"use strict";
/* Yol boyu hava: yolun üstündeki en çok 8 yerde, oraya varılacak saatteki tahmin (Open-Meteo). Yalnız 0,1 dereceye yuvarlanmış yerler gider. */
const YHAVA = (function () {
  /** Her ~40 km'de bir nokta; başı ve sonu hep var. zm(m): o metreye kaç saniyede varılır. */
  function noktalar(R, zm, git) { git = git || 0; const kal = R.uz - git, n = Math.max(1, Math.min(7, Math.round(kal / 40000))), y = []; let i = 0; for (let q = 0; q <= n; q++) { const m = git + kal * q / n; while (i < R.p.length - 1 && R.k[i] < m) i++; y.push({ m, sn: Math.max(0, zm(m) - zm(git)), la: +R.p[i][0].toFixed(1), lo: +R.p[i][1].toFixed(1) }); } return y.filter((x, q) => !q || x.la !== y[q - 1].la || x.lo !== y[q - 1].lo); }
  /** Uyarı: [önem, söz]. Önem 0: yok. */
  function uyari(h) {
    const k = h.k; if (k >= 71 && k <= 77 || k === 85 || k === 86 || h.kar > .1) return [4, h.kar >= 1 ? "yoğun kar" : "kar"]; if (k === 56 || k === 57 || k === 66 || k === 67 || h.d <= 1 && h.y > 0) return [4, "buzlanma"]; if (k >= 95) return [3, "fırtına"]; if (k === 45 || k === 48 || h.gor != null && h.gor < 400) return [3, "sis"];
    if (h.y >= 4) return [3, "kuvvetli yağmur"]; if (h.r >= 70) return [2, "sert rüzgâr"]; if (h.d <= -3) return [2, "don"]; if (h.y >= .3 || k >= 51 && k <= 65 || k >= 80 && k <= 82) return [1, "yağmur"]; return [0, ""];
  }
  /** Open-Meteo yanıtından her noktanın varış saatindeki havası. */
  function oku(j, l, z) {
    const a = Array.isArray(j) ? j : [j]; if (a.length !== l.length) return null; const y = [];
    for (let q = 0; q < l.length; q++) { const h = a[q] && a[q].hourly; if (!h || !Array.isArray(h.time) || !h.time.length) return null; const t = z / 1000 + l[q].sn; let e = 0; for (let i = 1; i < h.time.length; i++) if (Math.abs(h.time[i] + 1800 - t) < Math.abs(h.time[e] + 1800 - t)) e = i; if (Math.abs(h.time[e] + 1800 - t) > 5400) continue; const s = ad => h[ad] && typeof h[ad][e] === "number" ? h[ad][e] : null, x = { d: s("temperature_2m"), y: s("precipitation") || 0, kar: s("snowfall") || 0, k: s("weather_code") || 0, r: s("wind_gusts_10m") || 0, gor: s("visibility") }; if (x.d == null) continue; x.u = uyari(x); y.push(Object.assign({ m: l[q].m, z: z + l[q].sn * 1000, la: l[q].la, lo: l[q].lo }, x)); }
    return y.length ? y : null;
  }
  return { noktalar, uyari, oku };
})();
if (typeof module !== "undefined") module.exports = YHAVA;

async function yolHava(R, git) {
  const l = YHAVA.noktalar(R, m => ROTA.zamanda(R, m), git), sa = Math.min(72, Math.ceil(l[l.length - 1].sn / 3600) + 2);
  try { const r = await fetch("veri/ag?u=" + encodeURIComponent(`https://api.open-meteo.com/v1/forecast?latitude=${l.map(x => x.la).join(",")}&longitude=${l.map(x => x.lo).join(",")}&hourly=temperature_2m,precipitation,snowfall,weather_code,wind_gusts_10m,visibility&forecast_hours=${sa}&timeformat=unixtime`)); return YHAVA.oku(await r.json(), l, Date.now()); } catch (x) { return null; }
}
const yhYer = x => { const i = ilceYakin(x.la, x.lo); return i ? (/^merkez$/i.test(i.ad) ? i.il : i.ad) : "Yolda"; };
/** Ekrandaki ve sesli özet: en önemli iki uyarı. */
function yhSoz(l) { const s = {}, u = l.filter(x => x.u[0]).sort((a, b) => b.u[0] - a.u[0] || a.m - b.m).filter(x => s[x.u[1]] ? false : s[x.u[1]] = 1).slice(0, 2).sort((a, b) => a.m - b.m); return u.length ? u.map(x => `${yhYer(x)} çevresinde ${x.u[1]} (${saatYaz(x.z)})`).join(", ") : ""; }
function yhH(l) { if (!l || !l.length) return ""; const u = yhSoz(l); return `<button class="iki genis" data-a="yolhava">${ik(HKOD(l[l.length - 1].k)[0])}<span>${u ? kac(u) : `Yolda hava iyi, varışta ${Math.round(l[l.length - 1].d)}°`}</span></button>`; }
const yhKay = () => { const o = RH.on; if (o && o.l[o.sec]) return { ad: o.h.ad, l: o.l[o.sec].hv }; const st = RH.st; return st ? { ad: RH.h && RH.h.ad || "Hedef", l: st.R.hv && st.R.hv.filter(x => x.m >= (st.m || 0) - 5000) } : null; };
const yolHavaP = { ciz() { const y = yhKay(); return ust("Yol boyu hava") + (!y || !y.l || !y.l.length ? '<p class="not">Bir hedef seç, yolun havası varacağın saate göre burada çıksın. İnternet ister.</p>' : `<p class="not">${kac(y.ad)}: her yer için oraya varacağın saatteki tahmin.</p><div class="grp">${y.l.map(x => { const h = HKOD(x.k); return `<div class="sat">${ik(h[0])}<span><b>${kac(yhYer(x))}</b><small class="${x.u[0] >= 3 ? "uyari" : ""}">${saatYaz(x.z)} · ${x.u[0] ? kac(x.u[1][0].toLocaleUpperCase("tr") + x.u[1].slice(1)) : h[1]}${x.r >= 50 ? " · rüzgâr " + Math.round(x.r) + " km/sa" : ""}</small></span><b class="skm">${Math.round(x.d)}°</b></div>`; }).join("")}</div><p class="not">Tahmindir, dağ geçitlerinde değişebilir. Kaynak: Open-Meteo.</p>`); } };
/** Önizlemedeki yolların havası, birer kez. */
async function onHava(o) { if (!o || o.durum !== "tamam") return; for (const x of o.l) { if (x.hv) continue; x.hv = await yolHava(x.R, 0); if (RH.on !== o) return; if (x.hv && ustAd() === "rota" && !S.pencere && !secAcik()) ciz(); } }
/** Yola çıkınca: önemli uyarı varsa bir kez söylenir. */
async function rotaHava(R, sessiz) { const l = await yolHava(R, RH.st ? RH.st.m || 0 : 0); if (!l || !RH.st || RH.st.R !== R) return; R.hv = l; R.hvZ = Date.now(); const s = yhSoz(l.filter(x => x.u[0] >= 2)); if (s && !sessiz) setTimeout(() => { if (RH.st && RH.st.R === R) rotaSoyle("Yolda hava: " + s.replace(/\((\d\d)[:.](\d\d)\)/g, "saat $1 $2 gibi") + "."); }, 13000); }
function yhKomut(s) {
  if (!/(yol\S*|guzergah\S*) .*hava|hava .*(yolda|yol boyu)|yolda (kar|yagmur|sis|buz\S*)/.test(s)) return false; const y = yhKay(); if (!y || !y.l) { de("Önce bir hedef seç, yol boyunca havayı söyleyeyim."); return true; } const u = yhSoz(y.l); de(u ? "Yolda " + u.replace(/\((\d\d)[:.](\d\d)\)/g, "saat $1 $2 gibi") + "." : y.l.length ? `Yolda hava iyi görünüyor. Varışta ${Math.round(y.l[y.l.length - 1].d)} derece.` : "Yolun havasını bilmiyorum."); return true;
}
const YHEY = { yolhava() { if (S.pencere) pencereKapat(); sayfaAc("yolhava"); } };
