"use strict";
/* Tatlı Cüzdan — Zam Takibi. Hepsi telefondaki kayıtlardan hesaplanır; hiçbir yere gönderilmez.
 * Tutarı sabit ödeme (abonelik, aidat, internet): artış iki ödeme üst üste sürerse ya da kullanıcı tutarı güncellerse "zam".
 * Kullanıma göre değişen fatura (elektrik, su, doğalgaz): "zam" denmez; geçen yılın aynı ayına göre iki ödemedir yüksekse "arttı".
 * Tek ödeme farklıysa yalnız sayfada "bekleniyor" görünür, haber verilmez. */
const DEGISKEN_AD = /elektrik|dogal ?gaz|\bgaz\b|\bsu\b|\bsu (faturasi|idaresi)|\biski\b|\baski\b|\bizsu\b|\bigdas\b|\bkcetas\b|\bkaski\b|enerji|isinma|yakit payi/;
const degiskenMi = p => p.degisken != null ? !!p.degisken : DEGISKEN_AD.test(sade((p.ad || "") + " " + (p.alt || "")));
const ayniTutar = (a, b) => Math.abs(a - b) <= Math.max(1, Math.max(a, b) * .01);
const yuzdeFark = (eski, yeni) => eski > 0 ? Math.round((yeni / eski - 1) * 100) : null;

/** Süren sabit giderler ve sabit ödeme yapılmamış ama her ay gelen fatura/abonelikler: [{id, ad, kat, p, deg, m: Map(ay → tutar), l: [{ay, tutar}] eskiden yeniye}] */
function zamSerileri(simdi) {
  simdi = simdi || Date.now(); const bu = ayAnahtar(simdi), planli = new Map(), acik = new Map();
  for (const i of D.islemler) {
    if (i.t !== "gider" || !tlMi(i) || i.zaman > simdi + 60000) continue;
    if (i.planId) { if (!i.planAy) continue; const m = planli.get(i.planId) || new Map(); m.set(i.planAy, kurus((m.get(i.planAy) || 0) + i.tutar)); planli.set(i.planId, m); continue; }
    if (i.grup || i.taksit) continue;
    const ad = (i.isyeri || i.not || "").trim(), an = yerAnahtar(ad); if (an.length < 3 || /^bilinmeyen/.test(an)) continue;
    const o = acik.get(an) || {ad, kat: i.kat, alt: i.alt || "", z: 0, ay: new Map()}, k = ayAnahtar(i.zaman); if (i.zaman >= o.z) { o.z = i.zaman; o.ad = ad; o.kat = i.kat; o.alt = i.alt || ""; }
    o.ay.set(k, (o.ay.get(k) || []).concat(i.tutar)); acik.set(an, o);
  }
  const r = [], liste = m => [...m].sort((a, b) => a[0].localeCompare(b[0])).map(([ay, tutar]) => ({ay, tutar})), kullanilan = new Set();
  for (const p of D.planlar) {
    if (p.t !== "gider" || p.tek || p.aktif === false || p.bas > bu || (p.bitis && p.bitis < bu)) continue;
    const m = new Map(planli.get(p.id) || []), ad = sade(p.ad);
    // sabit ödemeye bağlanmamış eski kayıtlar da geçmişe girer: adı tutan ve o ay yalnız bir kez görünenler
    if (ad.length >= 3) for (const [an, o] of acik) if (o.kat === p.kat && (an === yerAnahtar(p.ad) || (ad.length >= 4 && an.startsWith(ad)))) { kullanilan.add(an); for (const [k, l] of o.ay) if (!m.has(k) && l.length === 1) m.set(k, l[0]); }
    r.push({id: "p:" + p.id, ad: p.ad, kat: p.kat, p, deg: degiskenMi(p), m, l: liste(m)});
  }
  for (const [an, o] of acik) {
    if (kullanilan.has(an) || (o.kat !== "fatura" && o.kat !== "dijital")) continue;
    const aylar = [...o.ay], tek = aylar.filter(x => x[1].length === 1); if (tek.length < 3 || tek.length < aylar.length * .75 || !aylar.some(x => x[0] >= ayKaydir(bu, -2))) continue;     // ayda bir gelen ve hâlâ süren
    const m = new Map(tek.map(([k, l]) => [k, l[0]])); r.push({id: "y:" + an, ad: o.ad, kat: o.kat, p: null, deg: degiskenMi(o), m, l: liste(m)});
  }
  return r;
}
/** Serinin son durumu: {tur: "zam" | "artti" | "bekle", eski, yeni, fark, yuzde, ay (artışın ilk ayı), kesin (haberin çıktığı ay), deg} ya da null. */
function zamBak(s, simdi) {
  const l = s.l, n = l.length, bu = ayAnahtar(simdi || Date.now()); if (n < 2 || l[n - 1].ay < ayKaydir(bu, -3 * (s.p ? planHer(s.p) : 1))) return null;
  const v = l[n - 1].tutar, yap = (tur, eski, ay, kesin, ek) => Object.assign({tur, eski, yeni: v, fark: kurus(v - eski), yuzde: yuzdeFark(eski, v), ay, kesin, deg: s.deg}, ek);
  if (s.deg) {
    const gec = x => s.m.get(ayKaydir(x.ay, -12)), y0 = gec(l[n - 1]), y1 = gec(l[n - 2]);
    if (y0 > 0) { if (v < y0 * 1.15 || v - y0 < 20) return null; return y1 > 0 && l[n - 2].tutar >= y1 * 1.1 ? yap("artti", y0, l[n - 2].ay, l[n - 1].ay, {yil: true}) : yap("bekle", y0, l[n - 1].ay, "", {yil: true}); }
    const on = l.slice(-4, -1).map(x => x.tutar).sort((a, b) => a - b), orta = on[Math.floor(on.length / 2)];
    return on.length === 3 && v >= orta * 1.3 && v - orta >= 20 ? yap("bekle", orta, l[n - 1].ay, "") : null;
  }
  let r = n - 1; while (r > 0 && ayniTutar(l[r - 1].tutar, v)) r--;
  const on = l.slice(Math.max(0, r - 3), r).map(x => x.tutar).sort((a, b) => a - b); if (!on.length) return null;
  const eski = on[Math.floor(on.length / 2)]; if (v <= eski || ayniTutar(v, eski)) return null;          // tek seferlik yüksek ya da düşük ödeme eski düzeyi değiştirmez
  if (s.p && planHer(s.p) >= 6) return yap("zam", eski, l[r].ay, l[r].ay);      // yılda bir iki kez ödenende bir yıl beklenmez
  if (n - r >= 2) return yap("zam", eski, l[r].ay, l[r + 1].ay);
  const f = s.p && (s.p.fiyatlar || []).filter(x => ayniTutar(x.yeni, v) && x.yeni > x.eski).pop();        // kullanıcı yeni tutarı onayladı
  return f ? yap("zam", eski, l[r].ay, ayAnahtar(f.z) > l[r].ay ? ayAnahtar(f.z) : l[r].ay) : yap("bekle", eski, l[r].ay, "");
}
const zamAnahtar = o => o.s.id + ":" + o.ay + ":" + Math.round(o.eski);
/** Bütün artışlar; haber: görülmemiş ve son iki ayda kesinleşmiş olanlar. */
function zamDurumlari(simdi) {
  simdi = simdi || Date.now(); const sinir = ayKaydir(ayAnahtar(simdi), -1), yil = ayKaydir(ayAnahtar(simdi), -11), gor = D.ayar.zamGor || {}, l = [];
  for (const s of zamSerileri(simdi)) { const z = zamBak(s, simdi); if (z && z.ay >= yil) { z.s = s; z.haber = z.tur !== "bekle" && z.kesin >= sinir && !gor[zamAnahtar(z)]; l.push(z); } }
  return l.sort((a, b) => (b.tur !== "bekle") - (a.tur !== "bekle") || b.fark - a.fark);
}
/** Yıl başından bugüne artış: sabit ödemede geçen yılın son (yoksa bu yılın ilk) ödemesinden şimdikine; değişken faturada iki yılda da olan ayların toplamı. */
function zamYil(simdi, yil) {
  const bu = ayAnahtar(simdi || Date.now()), y = String(yil || bu.slice(0, 4)), simdiki = y === bu.slice(0, 4), gy = String(y - 1), l = [], yok = [];
  for (const s of zamSerileri(simdi)) {
    const buYil = s.l.filter(x => x.ay.slice(0, 4) === y); if (!buYil.length) { yok.push(s); continue; }
    if (s.deg) {
      const es = buYil.filter(x => s.m.get(ayKaydir(x.ay, -12)) > 0); if (!es.length) { yok.push(s); continue; }
      const once = kurus(es.reduce((t, x) => t + s.m.get(ayKaydir(x.ay, -12)), 0) / es.length), son = kurus(es.reduce((t, x) => t + x.tutar, 0) / es.length); l.push({s, once, son, fark: kurus(son - once), yuzde: yuzdeFark(once, son), aySay: es.length});
    } else {
      const on = s.l.filter(x => x.ay >= gy + (s.p && planHer(s.p) > 1 ? "-01" : "-10") && x.ay < y).pop(), ilk = on || buYil[0], z = simdiki ? zamBak(s, simdi) : null, son = z && z.tur === "bekle" ? z.eski : buYil[buYil.length - 1].tutar;
      if (ilk === buYil[buYil.length - 1]) { yok.push(s); continue; }
      l.push({s, once: ilk.tutar, son, fark: kurus(son - ilk.tutar), yuzde: yuzdeFark(ilk.tutar, son), ilk: ilk.ay});
    }
  }
  return {yil: y, l, yok};
}
/** "Geçen yıl bu ay": seçilen ayda ödenenler ile geçen yılın aynı ayı; toplam yalnız iki yılda da olanlardan. */
function zamGecenYil(k, simdi) {
  const g = ayKaydir(k, -12), l = [], tek = [];
  for (const s of zamSerileri(simdi)) { const bu = s.m.get(k) || 0, once = s.m.get(g) || 0; if (bu > 0 && once > 0) l.push({s, bu, once, fark: kurus(bu - once), yuzde: yuzdeFark(once, bu)}); else if (bu > 0 || once > 0) tek.push({s, bu, once}); }
  const bu = kurus(l.reduce((t, x) => t + x.bu, 0)), once = kurus(l.reduce((t, x) => t + x.once, 0));
  return {ay: k, gecen: g, l: l.sort((a, b) => b.fark - a.fark), tek, bu, once, yuzde: once > 0 ? yuzdeFark(once, bu) : null};
}
const zamBildirAcik = () => D.ayar.zamBildir !== false;
/** Ertesi sabahki bildirim: uygulamada henüz görülmemiş artışlar; yoksa ya da ayar kapalıysa boş. */
function zamPaketi(simdi) {
  if (!zamBildirAcik()) return "";
  const l = zamDurumlari(simdi).filter(x => x.haber); if (!l.length) return "";
  const sat = z => `${z.s.ad}: ${para(z.eski)} → ${para(z.yeni)} (+%${z.yuzde})${z.deg ? ", geçen yıl aynı aya göre" : ""}`;
  return JSON.stringify({l: l.slice(0, 30).map(z => ({a: zamAnahtar(z), b: z.deg ? z.s.ad + " faturan arttı" : z.s.ad + " zamlandı", m: sat(z)}))});
}
function zamGorulduYap() {
  const l = zamDurumlari().filter(x => x.haber); if (!l.length) return;
  const g = D.ayar.zamGor = D.ayar.zamGor || {}; for (const z of l) g[zamAnahtar(z)] = 1;
  const an = Object.keys(g); if (an.length > 200) for (const k of an.slice(0, an.length - 200)) delete g[k];
  kaydet(); ciz();
}
/** Özet ekranındaki tespitler için görülmemiş artışlar (en çok iki). */
function zamTespitleri(simdi) {
  return zamDurumlari(simdi).filter(z => z.haber && !(z.s.p && z.s.p.yeniTutar > 0)).slice(0, 2).map(z => ({ikon: "artis", renk: "#EF5B6B", eylem: "zamlar", metin: z.deg
    ? `<b>${e(z.s.ad)}</b> geçen yılın aynı ayına göre arttı: ${kisa(z.eski)} → ${kisa(z.yeni)} (+%${z.yuzde}). İki ödemedir yüksek geliyor.` : `<b>${e(z.s.ad)}</b> zamlandı: ${para(z.eski)} → ${para(z.yeni)} (+%${z.yuzde}).`}));
}
const zamHaberMetni = z => z.tur === "zam" ? `${ayAdi(z.ay)} ayından beri zamlı` : z.tur === "artti" ? "Geçen yılın aynı ayına göre arttı" : z.deg ? (z.yil ? "Bu kez geçen yıldan yüksek; sonraki faturada da sürerse haber verilir" : "Son üç faturadan yüksek; mevsimden ya da kullanımdan olabilir") : "Bir kez farklı geldi; sonraki ödemede de sürerse zam sayılır";

const zamTiklama = s => s.p ? `data-a="plangecmis" data-id="${e(s.p.id)}"` : `data-a="yer" data-v="${e(s.ad)}"`;
function zamHaberKarti(hepsi) {
  if (!hepsi.length) return '<div class="not" style="margin-top:0">Son ödemelerinde kalıcı bir artış görünmüyor.</div>';
  return `<div class="kart liste">${hepsi.map(z => `<div class="satir" ${zamTiklama(z.s)}>${ki(kat(z.s.kat))}<div class="orta"><b>${e(z.s.ad)}<span class="rozet ${z.tur === "bekle" ? "sari" : "kirmizi"}">${z.tur === "zam" ? "zam" : z.tur === "artti" ? "arttı" : "bekleniyor"}</span></b><small style="white-space:normal">${zamHaberMetni(z)}</small></div><div class="sag ${z.tur === "bekle" ? "" : "gider"}">+${kisa(z.fark)}<small>${kisa(z.eski)} → ${kisa(z.yeni)}</small></div></div>`).join("")}</div>`;
}
function zamYilSayfasi() {
  const buYil = new Date().getFullYear(), gez = z => `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><button class="dugme kucuk" data-a="zamyil" data-k="${z.yil - 1}">‹ ${z.yil - 1}</button><b>${z.yil}</b>${+z.yil < buYil ? `<button class="dugme kucuk" data-a="zamyil" data-k="${+z.yil + 1}">${+z.yil + 1} ›</button>` : '<span style="width:64px"></span>'}</div>`;
  let z = zamYil(0, S.zamYili); if (!S.zamYili && !z.l.length && new Date().getMonth() < 2) z = zamYil(0, buYil - 1);      // yılın başında yeni yılın kaydı daha yok: geçen yıl açılır
  const tl = S.zamTL, l = z.l.slice().sort((a, b) => tl ? b.fark - a.fark : b.yuzde - a.yuzde || b.fark - a.fark), en = Math.max(1, ...l.map(x => Math.abs(tl ? x.fark : x.yuzde)));
  return `${gez(z)}${l.length ? `<div class="cipler" style="margin-bottom:8px"><button class="cip ${tl ? "" : "secili"}" data-a="zamsira" data-t="">Yüzdeye göre</button><button class="cip ${tl ? "secili" : ""}" data-a="zamsira" data-t="1">Liraya göre</button></div>
    <div class="kart liste">${l.map((x, j) => { const v = tl ? x.fark : x.yuzde; return `<div class="satir" ${zamTiklama(x.s)}><div class="ki kare" style="font-size:14px;font-weight:700">${j + 1}</div><div class="orta"><b>${e(x.s.ad)}</b><small style="white-space:normal">${kisa(x.once)} → ${kisa(x.son)} · ${x.s.deg ? `${x.aySay} ayın ortalaması, geçen yıla göre` : ayAdi(x.ilk) + " ayından beri"}</small><div class="cubuk"><i style="width:${Math.max(0, v) / en * 100}%"></i></div></div><div class="sag ${x.fark > 0.004 ? "gider" : x.fark < -0.004 ? "gelir" : "solgun"}">${Math.abs(x.fark) < 0.005 ? "aynı" : (x.fark > 0 ? "+" : "−") + (tl ? kisa(Math.abs(x.fark)) : "%" + Math.abs(x.yuzde))}</div></div>`; }).join("")}</div>
    <div class="not">Tutarı sabit ödemelerde yıl başındaki ödemeyle şimdiki karşılaştırılır. Elektrik, su, doğalgaz gibi kullanıma göre değişenlerde yalnız iki yılda da kaydı olan aylar sayılır; artış fiyattan da kullanımdan da olabilir.</div>` : bos("artis", `${z.yil} için sıralayacak kadar kayıt yok. Aynı ödemenin en az iki ayı birikince burada görünür.`)}
    ${z.yok.length && l.length ? `<div class="not">Kaydı yetmeyenler: ${z.yok.slice(0, 8).map(s => e(s.ad)).join(", ")}${z.yok.length > 8 ? " …" : ""}</div>` : ""}`;
}
function zamAySayfasi() {
  const bu = ayAnahtar(Date.now()), k = S.zamAy && S.zamAy <= bu ? S.zamAy : bu, z = zamGecenYil(k), ay = x => AYLAR[+x.slice(5) - 1];
  return `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><button class="dugme kucuk" data-a="zamay" data-k="${ayKaydir(k, -1)}">‹ ${ay(ayKaydir(k, -1))}</button><b>${ayAdi(k)}</b>${k < bu ? `<button class="dugme kucuk" data-a="zamay" data-k="${ayKaydir(k, 1)}">${ay(ayKaydir(k, 1))} ›</button>` : '<span style="width:64px"></span>'}</div>
    ${z.l.length ? `<div class="iki"><div class="kutu"><small>${ayAdi(z.gecen)}</small><b>${para(z.once)}</b></div><div class="kutu"><small>${ayAdi(k)}</small><b class="${z.bu > z.once ? "gider" : ""}">${para(z.bu)}</b></div></div>
    <div class="not">İki yılda da ödenen ${z.l.length} kalemin toplamı ${z.yuzde ? `<b class="${z.yuzde > 0 ? "gider" : "gelir"}">%${Math.abs(z.yuzde)} ${z.yuzde > 0 ? "arttı" : "azaldı"}</b>` : "değişmedi"}.</div>
    <div class="kart liste">${z.l.map(x => `<div class="satir" ${zamTiklama(x.s)}>${ki(kat(x.s.kat))}<div class="orta"><b>${e(x.s.ad)}${farkRozet(x.yuzde)}</b><small>${kisa(x.once)} → ${kisa(x.bu)}</small></div><div class="sag ${x.fark > 0.004 ? "gider" : ""}">${Math.abs(x.fark) < 0.005 ? "aynı" : (x.fark > 0 ? "+" : "−") + kisa(Math.abs(x.fark))}</div></div>`).join("")}</div>` : bos("takvim", `${ayAdi(k)} ile ${ayAdi(z.gecen)} aylarının ikisinde de ödenmiş kalem yok.`)}
    ${z.tek.length ? `<h2>Yalnız bir yılda olanlar</h2><div class="kart liste">${z.tek.map(x => `<div class="satir" ${zamTiklama(x.s)}>${ki(kat(x.s.kat))}<div class="orta"><b>${e(x.s.ad)}</b><small>${x.bu > 0 ? "geçen yıl bu ayda kaydı yok" : k === bu ? "bu ay henüz ödenmedi" : "bu yıl bu ayda kaydı yok"}</small></div><div class="sag">${kisa(x.bu || x.once)}</div></div>`).join("")}</div>` : ""}`;
}
const zamSekmeleri = () => `<div class="bolmeli" style="margin-bottom:12px">${[["", "Durum"], ["yil", "Yıl boyu"], ["ay", "Geçen yıl"]].map(([k, ad]) => `<button class="${(S.zamSekme || "") === k ? "secili" : ""}" data-a="zamsekme" data-k="${k}">${ad}</button>`).join("")}</div>`;
const zamBildirSatiri = () => typeof Y.zamHaber === "function" ? `<div class="serit" data-a="zambildir">${svg("zil")}<span><b>Artınca haber ver: ${zamBildirAcik() ? "açık" : "kapalı"}</b><br>${zamBildirAcik() && yerel("bildirimVar") === false ? "Bildirim izni kapalı; izin vermek için iki kez dokun" : "Kalıcı artış görülünce ertesi sabah bildirim"}</span></div>` : '<div class="not">Artış, uygulamayı açınca özet ekranında görünür. Bildirim için uygulamanın yeni sürümü gerekir.</div>';

const EYLEM_ZAM = {
  zamsekme: d => { S.zamSekme = d.k; zamSayfasi(); }, zamsira: d => { S.zamTL = !!d.t; zamSayfasi(); }, zamay: d => { S.zamAy = d.k; zamSayfasi(); }, zamyil: d => { S.zamYili = +d.k; zamSayfasi(); },
  zambildir: () => { D.ayar.zamBildir = !zamBildirAcik(); if (D.ayar.zamBildir) yerel("bildirimIzni"); simdiKaydet(); ciz(); if (F && F.zam) zamSayfasi(); tost(D.ayar.zamBildir ? "Bir ödeme kalıcı olarak artınca ertesi sabah haber verilir." : "Artış bildirimi kapatıldı; sayfada görünmeye devam eder."); },
};
