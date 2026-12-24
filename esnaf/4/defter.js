"use strict";
/* Kasa defteri: her günün kapanışı. Gün: {g: "2026-12-24", bas, say, nak, kart, gid, kal, not}; tutarlar sayı, yazılmayan null. */
const gunNo = z => { const d = new Date(z), p = n => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); };
const gunZ = g => { const [y, a, d] = g.split("-").map(Number); return new Date(y, a - 1, d).getTime(); };
/** Olması gereken = sabah + nakit satış − kasadan çıkan. Nakit satış yazılmadıysa fark bilinmez. */
function gunHesap(x) {
  const n = v => v == null ? 0 : v, ols = x.nak == null ? null : yv(n(x.bas) + x.nak - n(x.gid));
  return { ols, fark: ols == null || x.say == null ? null : yv(x.say - ols), ciro: x.nak == null && x.kart == null ? null : yv(n(x.nak) + n(x.kart)) };
}
function ayOzet(l) {
  const r = { gun: 0, ciro: 0, nak: 0, kart: 0, gid: 0, fark: 0, eksik: 0, en: null };
  for (const x of l) { const h = gunHesap(x); r.gid += x.gid || 0; if (h.fark != null) { r.fark += h.fark; if (h.fark < 0) r.eksik++; } if (h.ciro == null) continue; r.gun++; r.ciro += h.ciro; r.nak += x.nak || 0; r.kart += x.kart || 0; if (!r.en || h.ciro > r.en.c) r.en = { g: x.g, c: h.ciro }; }
  for (const k of ["ciro", "nak", "kart", "gid", "fark"]) r[k] = yv(r[k]); return r;
}
/** Kasada bir önceki akşam bırakılan para; en çok 10 gün geriye bakar. */
function sabahki(l, g) { const o = l.filter(x => x.g < g && x.kal != null).sort((a, b) => a.g < b.g ? 1 : -1)[0]; return o && gunZ(g) - gunZ(o.g) < 11 * 864e5 ? o.kal : null; }
if (typeof module !== "undefined") module.exports = { gunNo, gunZ, gunHesap, ayOzet, sabahki };

const DALAN = [["bas", "Sabah kasada olan"], ["nak", "Yazar kasa nakit"], ["kart", "Kartla satış"], ["gid", "Kasadan çıkan para"], ["say", "Akşam saydığın"], ["kal", "Yarına bırakılan"]];
const farkYaz = f => f == null ? "" : f === 0 ? "Kasa tuttu" : (f > 0 ? "Fazla " : "Eksik ") + pr(Math.abs(f));
const gunAd = g => new Date(gunZ(g)).toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" });
const tutarYaz = v => v == null ? "" : sayi(v, 2).replace(/\./g, "");
function kapanisSonuc(p) {
  const x = kapanisOku(p.v), h = gunHesap(x); if (h.ciro == null && h.ols == null) return '<div class="snc bosluk">Nakit ya da kart satışını yazınca sonuç burada çıkar.</div>';
  return `<div class="snc"><small>${h.fark == null ? "Günün cirosu" : h.fark === 0 ? "Fark" : h.fark > 0 ? "Kasada fazla" : "Kasada eksik"}</small><b class="${h.fark < 0 ? "iyi" : ""}">${h.fark == null ? pr(h.ciro) : h.fark === 0 ? "Kasa tuttu" : pr(Math.abs(h.fark))}</b>${h.ols == null ? "" : `<p><span>Kasada olması gereken</span><b>${pr(h.ols)}</b></p>`}${h.fark == null ? "" : `<p><span>Günün cirosu</span><b>${pr(h.ciro)}</b></p>`}</div>`;
}
const kapanisOku = v => { const x = { g: v.g, not: (v.not || "").trim() }; for (const [k] of DALAN) { const n = sayiOku(v[k]); x[k] = n == null || n < 0 ? null : yv(n); } return x; };
const kapanisS = p => `${ust("Günü kapat", K.defter.some(x => x.g === p.v.g) ? yuv("dgsil", "cop", "Bu günü sil") : "")}<label class="alan"><span>Gün</span><input id="d_g" type="date" value="${kac(p.v.g)}" max="${gunNo(Date.now())}"></label><div class="dal">${DALAN.map(([k, ad]) => `<label class="alan"><span>${ad} (₺)</span><input id="d_${k}" data-g="dal" data-k="${k}" value="${kac(p.v[k] || "")}" inputmode="decimal" autocomplete="off"></label>`).join("")}</div><button class="bag" data-a="dsay">Paraları tek tek say</button><label class="alan"><span>Not (istersen)</span><input id="d_not" data-g="dal" data-k="not" value="${kac(p.v.not || "")}" autocomplete="off" maxlength="120"></label><div id="t_dsn">${kapanisSonuc(p)}</div><button class="ana genis" data-a="dkay">Deftere yaz</button><button class="iki genis" data-a="dgpay">${ik("paylas")}Günün dökümünü paylaş</button>`;
function gunV(g) { const x = K.defter.find(y => y.g === g), v = { g }; if (x) { for (const [k] of DALAN) v[k] = tutarYaz(x[k]); v.not = x.not || ""; } else v.bas = tutarYaz(sabahki(K.defter, g)); return v; }
function defterS() {
  const ay = S.day || 0, d = new Date(), a = new Date(d.getFullYear(), d.getMonth() - ay, 1), on = gunNo(a).slice(0, 7), l = K.defter.filter(x => x.g.slice(0, 7) === on).sort((x, y) => x.g < y.g ? 1 : -1), o = ayOzet(l), en = Math.max(1, ...l.map(x => gunHesap(x).ciro || 0)); S.dl = l;
  return `${ust("Kasa defteri", l.length ? (yerelVar("yazdir") ? yuv("dyaz", "yazici", "Ayı yazdır") : "") + yuv("dcsv", "indir", "Excel'e aktar") + yuv("dpay", "paylas", "Ayın özetini paylaş") : "")}<button class="ana genis" data-a="dyeni">${K.defter.some(x => x.g === gunNo(Date.now())) ? "Bugünü düzelt" : "Bugünü kapat"}</button>
  <div class="aygez">${yuv("day", "geri", "Önceki ay", 'data-v="1"')}<h2>${a.toLocaleDateString("tr-TR", { month: "long", year: "numeric" })}</h2><button class="yu" data-a="day" data-v="-1" aria-label="Sonraki ay" ${ay ? "" : "disabled"}>${ik("ok")}</button></div>
  ${l.length ? `<div class="snc"><small>Ayın cirosu</small><b>${pr(o.ciro)}</b>${o.gun ? `<p><span>Günlük ortalama</span><b>${pr(o.ciro / o.gun)}</b></p>` : ""}<p><span>Nakit</span><b>${pr(o.nak)}</b></p><p><span>Kart</span><b>${pr(o.kart)}</b></p>${o.gid ? `<p><span>Kasadan çıkan</span><b>${pr(o.gid)}</b></p>` : ""}<p><span>Kasa farkı</span><b>${o.fark ? (o.fark > 0 ? "+" : "−") + pr(Math.abs(o.fark)) : "Yok"}</b></p>${o.en ? `<p><span>En iyi gün</span><b>${tarihYaz(gunZ(o.en.g))}, ${pr(o.en.c)}</b></p>` : ""}</div>
  <div class="grp">${l.map((x, i) => { const h = gunHesap(x); return `<button class="dgun" data-a="dac" data-i="${i}"><span class="ds"><b>${gunAd(x.g)}</b><em>${h.ciro == null ? "–" : pr(h.ciro)}</em></span><i class="dc"><i style="width:${Math.round((h.ciro || 0) / en * 100)}%"></i></i><small class="${h.fark < 0 ? "kot" : ""}">${[farkYaz(h.fark), x.not].filter(Boolean).map(kac).join(" · ") || "Kasa sayılmadı"}</small></button>`; }).join("")}</div>` : bos("kasa", "Bu ay kayıt yok", "Akşam kasayı kapatınca günün cirosu ve farkı burada durur.")}<p class="not">Burası kendi defterin. Market programına bağlı değildir, rakamları sen yazarsın.</p>`;
}
const DEFTER_EYLEM = {
  day: d => { S.day = Math.max(0, (S.day || 0) + Number(d.v)); ciz(); }, dyeni: () => sayfaAc("kapanis", { v: gunV(gunNo(Date.now())) }), dac: d => sayfaAc("kapanis", { v: gunV(S.dl[d.i].g) }),
  dkay: () => { const p = suan(), x = kapanisOku(p.v); if (DALAN.every(([k]) => x[k] == null)) { serit("Önce tutarları yaz"); return; } K.defter = K.defter.filter(y => y.g !== x.g).concat(x); kaydet(); const f = gunHesap(x).fark, a = gunZ(x.g), b = new Date(); S.day = Math.max(0, (b.getFullYear() - new Date(a).getFullYear()) * 12 + b.getMonth() - new Date(a).getMonth()); document.activeElement.blur(); sayfaGeri(); serit("Deftere yazıldı" + (f ? ". " + farkYaz(f) : "")); },
  dgsil: () => { const g = suan().v.g, e = K.defter; K.defter = K.defter.filter(x => x.g !== g); kaydet(); sayfaGeri(); serit("Silindi", "Geri al", () => { K.defter = e; kaydet(); ciz(); }); },
  dsay: () => { sayfaAc("hesap", yeniHesap("kasa")); },
  dkasa: () => { const t = suan().r.tutar, z = suan().v; if (S.yol.length > 1 && S.yol[S.yol.length - 2].ad === "kapanis") { S.yol[S.yol.length - 2].p.v.say = tutarYaz(t); sayfaGeri(); } else { const v = gunV(gunNo(Date.now())); v.say = tutarYaz(t); if (sayiOku(z.bas) != null) v.bas = z.bas; if (sayiOku(z.z) != null) v.nak = z.z; sayfaAc("kapanis", { v }); } },
  dcsv: () => { const n = v => v == null ? "" : String(v).replace(".", ","), h = s => '"' + String(s || "").replace(/"/g, '""') + '"', m = "\ufeff" + ["Tarih;Sabah kasada;Nakit satış;Kartla satış;Ciro;Kasadan çıkan;Sayılan;Olması gereken;Fark;Yarına bırakılan;Not"].concat(S.dl.slice().reverse().map(x => { const s = gunHesap(x); return [new Date(gunZ(x.g)).toLocaleDateString("tr-TR"), n(x.bas), n(x.nak), n(x.kart), n(s.ciro), n(x.gid), n(x.say), n(s.ols), n(s.fark), n(x.kal), h(x.not)].join(";"); })).join("\r\n"); serit(yerel("disari", "Kasa defteri " + S.dl[0].g.slice(0, 7) + ".csv", "text/csv", m) ? "İndirilenler klasörüne kaydedildi" : "Kaydedilemedi"); },
  dpay: () => { const o = ayOzet(S.dl); yerel("paylas", `Kasa defteri, ${new Date(gunZ(S.dl[0].g)).toLocaleDateString("tr-TR", { month: "long", year: "numeric" })}\nCiro: ${pr(o.ciro)}\nNakit: ${pr(o.nak)}\nKart: ${pr(o.kart)}${o.gid ? "\nKasadan çıkan: " + pr(o.gid) : ""}\nKasa farkı: ${o.fark ? (o.fark > 0 ? "+" : "−") + pr(Math.abs(o.fark)) : "Yok"}${o.gun ? "\nGünlük ortalama: " + pr(o.ciro / o.gun) : ""}`); }
};
const DEFTER_GIRDI = { dal: x => { suan().v[x.dataset.k] = x.value; $("#t_dsn").innerHTML = kapanisSonuc(suan()); } };
const DEFTER_DEGIS = { d_g: x => { if (!/^\d{4}-\d\d-\d\d$/.test(x.value) || x.value > gunNo(Date.now())) { serit("Bugün ya da geçmiş bir gün seç"); ciz(); return; } const p = suan(), var_ = K.defter.some(y => y.g === x.value); if (var_) p.v = gunV(x.value); else { const e = K.defter.some(y => y.g === p.v.g); p.v = e ? gunV(x.value) : Object.assign({}, p.v, { g: x.value }); } ciz(); } };
