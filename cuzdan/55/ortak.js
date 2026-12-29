"use strict";
/* Tatlı Cüzdan — ortak harcama hesabı (tatil, ev, yemek). Kişi adları yalnız bu telefondaki kayıtta durur; Asistan'a da verilmez.
 * D.ortak: [{id, ad, z, kapali, kisiler: [{id, ad, pay}], harcama: [{id, z, ad, tutar, odeyen, kim: [kişi kimlikleri]}], odeme: [{id, z, kimden, kime, tutar}]}]
 * Bütün hesap kuruşla yapılır: payların toplamı harcamanın tutarına, net durumların toplamı sıfıra eşittir. */
const ORTAK_KISI = 20;
function ortakOnar(l) {
  const nesne = v => v && typeof v === "object" && !Array.isArray(v), sayiMi = v => typeof v === "number" && Number.isFinite(v), dizi = v => Array.isArray(v) ? v.filter(nesne) : [], tekil = (x, gor) => typeof x.id === "string" && x.id && !gor.has(x.id) && gor.add(x.id);
  const gor = new Set();
  return dizi(l).filter(o => tekil(o, gor)).map(o => {
    o.ad = String(o.ad || "Ortak hesap").slice(0, 40); if (!sayiMi(o.z)) o.z = 0; if (o.kapali != null && !sayiMi(o.kapali)) o.kapali = o.kapali ? 1 : 0;
    const kg = new Set(), hg = new Set(), og = new Set();
    o.kisiler = dizi(o.kisiler).filter(k => tekil(k, kg)).slice(0, ORTAK_KISI); for (const k of o.kisiler) { k.ad = String(k.ad || "Adsız").slice(0, 24); k.pay = Number.isInteger(k.pay) && k.pay > 0 && k.pay < 21 ? k.pay : 1; }
    const var_ = new Set(o.kisiler.map(k => k.id));
    o.harcama = dizi(o.harcama).filter(h => tekil(h, hg) && sayiMi(h.tutar) && h.tutar > 0 && var_.has(h.odeyen)); for (const h of o.harcama) { h.ad = String(h.ad || "").slice(0, 60); if (!sayiMi(h.z)) h.z = o.z; h.kim = [...new Set(Array.isArray(h.kim) ? h.kim : [])].filter(k => var_.has(k)); if (!h.kim.length) h.kim = [...var_]; }
    o.odeme = dizi(o.odeme).filter(h => tekil(h, og) && sayiMi(h.tutar) && h.tutar > 0 && var_.has(h.kimden) && var_.has(h.kime) && h.kimden !== h.kime); for (const h of o.odeme) if (!sayiMi(h.z)) h.z = o.z;
    return o;
  });
}
const ortakHesap = id => (D.ortak || []).find(o => o.id === id) || null;
/** Kuruşu paylara göre böler; artan kuruşlar baştan sırayla birer birer dağıtılır (toplam hep tutar). */
function kurusBol(krs, paylar) {
  const t = paylar.reduce((a, b) => a + b, 0), r = paylar.map(p => Math.floor(krs * p / t)); let artan = krs - r.reduce((a, b) => a + b, 0);
  const sira = paylar.map((p, j) => ({j, k: krs * p / t - r[j]})).sort((a, b) => b.k - a.k || a.j - b.j); for (let j = 0; artan > 0; j++, artan--) r[sira[j % sira.length].j]++;
  return r;
}
/**
 * Net durumları (kuruş; + alacaklı) en az sayıda transferle kapatır. En fazla sayıda "kendi içinde sıfırlanan" kişi kümesi bulunur
 * (alt küme taraması), her kümede kişi sayısı − 1 transfer yeter. 14 kişiden çok borçlu/alacaklı varsa büyükten küçüğe eşleştirilir.
 */
function enAzTransfer(net) {
  const l = net.filter(x => x.n !== 0), n = l.length, r = []; if (!n) return r;
  const esle = g => { const al = g.filter(x => x.n > 0).map(x => ({id: x.id, n: x.n})), ver = g.filter(x => x.n < 0).map(x => ({id: x.id, n: -x.n}));
    while (al.length && ver.length) { al.sort((a, b) => b.n - a.n); ver.sort((a, b) => b.n - a.n); const t = Math.min(al[0].n, ver[0].n); r.push({kimden: ver[0].id, kime: al[0].id, tutar: t / 100}); al[0].n -= t; ver[0].n -= t; if (!al[0].n) al.shift(); if (!ver[0].n) ver.shift(); } };
  if (n > 14) { esle(l); return r; }
  const N = 1 << n, top = new Float64Array(N), en = new Int8Array(N), onceki = new Int32Array(N);
  for (let m = 1; m < N; m++) { const a = m & -m; top[m] = top[m ^ a] + l[31 - Math.clz32(a)].n; }
  for (let m = 1; m < N; m++) { let e1 = -1, k1 = 0; for (let j = 0; j < n; j++) if (m & (1 << j)) { const o = m ^ (1 << j); if (en[o] > e1) { e1 = en[o]; k1 = o; } } en[m] = e1 + (top[m] === 0 ? 1 : 0); onceki[m] = k1; }
  let m = N - 1, grup = []; while (m) { const o = onceki[m]; grup.push(l[31 - Math.clz32(m ^ o)]); if (top[o] === 0) { esle(grup); grup = []; } m = o; }
  return r;
}
/** {toplam, kisi: [{id, ad, odedi, pay, verdi, aldi, net}], transfer: [{kimden, kime, tutar}], esit} */
function ortakDurumu(o) {
  const m = new Map(o.kisiler.map(k => [k.id, {id: k.id, ad: k.ad, odedi: 0, pay: 0, verdi: 0, aldi: 0}])), kr = x => Math.round(x * 100); let toplam = 0;
  for (const h of o.harcama) { const t = kr(h.tutar), kim = o.kisiler.filter(k => h.kim.includes(k.id)), b = kurusBol(t, kim.map(k => k.pay || 1)); toplam += t; m.get(h.odeyen).odedi += t; kim.forEach((k, j) => { m.get(k.id).pay += b[j]; }); }
  for (const h of o.odeme) { const t = kr(h.tutar); m.get(h.kimden).verdi += t; m.get(h.kime).aldi += t; }
  const kisi = [...m.values()], net = kisi.map(k => ({id: k.id, n: k.odedi - k.pay + k.verdi - k.aldi})), transfer = enAzTransfer(net);
  return {toplam: toplam / 100, kisi: kisi.map((k, j) => ({id: k.id, ad: k.ad, odedi: k.odedi / 100, pay: k.pay / 100, verdi: k.verdi / 100, aldi: k.aldi / 100, net: net[j].n / 100})), transfer, esit: !transfer.length};
}
const ortakAd = (o, id) => (o.kisiler.find(k => k.id === id) || {}).ad || "?";
function ortakMetni(o) {
  const d = ortakDurumu(o);
  return [`${o.ad} — ortak hesap (${gunYazi(Date.now())})`, `Toplam ${para(d.toplam)}, ${o.harcama.length} harcama`, "", ...d.kisi.map(k => `• ${k.ad}: ödediği ${para(k.odedi)}, payı ${para(k.pay)}`), "",
    ...(d.esit ? ["Hesap kapandı, kimsenin borcu yok."] : ["Hesaplaşma:"].concat(d.transfer.map(t => `${ortakAd(o, t.kimden)} → ${ortakAd(o, t.kime)}: ${para(t.tutar)}`)))].join("\n");
}
/** Paylaşılacak resim: kişiler, payları ve kim kime ne verecek. Cüzdandaki başka hiçbir bilgi görünmez. */
function ortakResmi(o) {
  const d = ortakDurumu(o), W = 1080, H = 640 + d.kisi.length * 96 + Math.max(1, d.transfer.length) * 84, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  const yazi = (t, px, py, boy, renk, kalin, sag, en) => { x.font = (kalin ? "700 " : "500 ") + boy + "px Roboto, system-ui, sans-serif"; x.fillStyle = renk; x.textAlign = sag ? "right" : "left"; if (en && x.measureText(t).width > en) { while (t.length > 1 && x.measureText(t + "…").width > en) t = t.slice(0, -1); t = t.trim() + "…"; } x.fillText(t, px, py); };
  x.fillStyle = "#FFFFFF"; x.fillRect(0, 0, W, H); x.fillStyle = "#14231C"; x.fillRect(0, 0, W, 270);
  yazi("Ortak hesap", 64, 88, 36, "#8EE3B5", true); yazi(gunYazi(Date.now()), W - 64, 88, 32, "#C9D3CD", false, true); yazi(o.ad, 64, 164, 58, "#FFFFFF", true, false, W - 128); yazi(`Toplam ${para(d.toplam)} · ${o.harcama.length} harcama`, 64, 224, 32, "#C9D3CD");
  let y = 340; for (const k of d.kisi) { yazi(k.ad, 64, y, 36, "#1A2027", true, false, 460); yazi("ödediği " + para(k.odedi), W - 64, y, 32, "#1A2027", true, true); yazi("payı " + para(k.pay), W - 64, y + 36, 26, "#69737F", false, true); x.fillStyle = "#E3E7EB"; x.fillRect(64, y + 54, W - 128, 2); y += 96; }
  y += 40; yazi("Hesaplaşma", 64, y, 38, "#14231C", true); y += 66;
  if (d.esit) yazi("Hesap kapandı, kimsenin borcu yok.", 64, y, 34, "#1A2027"); else for (const t of d.transfer) { yazi(`${ortakAd(o, t.kimden)}  →  ${ortakAd(o, t.kime)}`, 64, y, 36, "#1A2027", false, false, 640); yazi(para(t.tutar), W - 64, y, 38, "#1A2027", true, true); y += 84; }
  yazi("Tatlı Cüzdan ile hazırlandı", 64, H - 44, 24, "#96A0AA"); return c.toDataURL("image/png");
}
function ortakCsv(o) {
  const s = o.harcama.slice().sort((a, b) => a.z - b.z).map(h => [gunYazi(h.z), h.ad || "Harcama", ortakAd(o, h.odeyen), csvSayi(h.tutar), h.kim.map(k => ortakAd(o, k)).join(", ")]);
  for (const h of o.odeme.slice().sort((a, b) => a.z - b.z)) s.push([gunYazi(h.z), "Hesaplaşma", ortakAd(o, h.kimden), csvSayi(h.tutar), ortakAd(o, h.kime)]);
  return csvYaz(["Tarih", "Ne için", "Ödeyen", "Tutar", "Kimler paylaştı / kime"], s);
}

function ortakSayfasi() {
  F = {tip: "liste"}; const l = (D.ortak || []).slice().sort((a, b) => (a.kapali ? 1 : 0) - (b.kapali ? 1 : 0) || b.z - a.z);
  sayfaAc(baslik("Ortak harcama") + `<div class="dugmeler" style="margin-top:0"><button class="dugme ana" data-a="ortakyeni">+ Yeni ortak hesap</button></div>
    ${l.length ? `<div class="kart liste" style="margin-top:12px">${l.map(o => { const d = ortakDurumu(o); return `<div class="satir" data-a="ortakac" data-id="${e(o.id)}">${mi("kisiler", o.kapali ? "#8D99AE" : "#22B8C4")}<div class="orta"><b>${e(o.ad)}${o.kapali ? '<span class="rozet">kapandı</span>' : ""}</b><small>${o.kisiler.length} kişi · ${o.harcama.length} harcama${!o.harcama.length ? "" : d.esit ? " · herkes eşit" : " · " + d.transfer.length + " ödeme kaldı"}</small></div><div class="sag">${kisa(d.toplam)}</div></div>`; }).join("")}</div>`
      : bos("kisiler", "Tatilde, evde, yemekte kim ne ödedi yaz; kimin kime ne vereceğini en az ödemeyle çıkarır.")}
    <div class="not">Adlar ve tutarlar yalnız bu telefonda durur; özeti sen paylaşmadıkça kimse görmez. Buradaki harcamalar cüzdanındaki giderlere eklenmez.</div>`);
}
function ortakFormu(o) {
  F = {tip: "ortak", id: o ? o.id : "", form: true}; const ks = o ? o.kisiler : [{id: "", ad: "Ben", pay: 1}, {id: "", ad: "", pay: 1}, {id: "", ad: "", pay: 1}];
  sayfaAc(baslik(o ? "Kişiler ve ad" : "Yeni ortak hesap") + `<label style="margin-top:0">Hesabın adı</label><input type="text" id="o_ad" maxlength="40" placeholder="örn. Yaz tatili, ev giderleri" value="${o ? e(o.ad) : ""}">
    <label>Kişiler <span class="solgun">(yanındaki sayı: kaç kişilik pay)</span></label><div id="o_kisiler">${ks.map(ortakKisiSatiri).join("")}</div>
    <button class="dugme kucuk" data-a="ortakkisi" style="margin-top:8px">+ Kişi</button>
    <div class="not">Bir aile tek ödeme yapıyorsa tek kişi yazıp payını 2, 3… yap; masraf kişi sayısına göre bölünür.${o ? " Adını boşalttığın kişi, harcaması yoksa silinir." : ""}</div>
    <div class="dugmeler"><button class="dugme ana" data-a="ortakkaydet" style="flex:1">${o ? "Kaydet" : "Oluştur"}</button>${o ? '<button class="dugme tehlike" data-a="ortaksil">Hesabı sil</button>' : ""}</div>`);
}
const ortakKisiSatiri = k => `<div class="okisi" data-id="${e(k.id)}"><input type="text" class="o_kad" aria-label="Kişinin adı" maxlength="24" placeholder="Ad" value="${e(k.ad)}"><select class="o_kpay" aria-label="Kaç kişilik pay">${Array.from({length: Math.max(8, k.pay || 1)}, (_, j) => `<option ${j + 1 === (k.pay || 1) ? "selected" : ""}>${j + 1}</option>`).join("")}</select></div>`;
function ortakAc(id) {
  const o = ortakHesap(id); if (!o) return ortakSayfasi(); F = {tip: "ortak", id};
  const d = ortakDurumu(o), hr = o.harcama.map(h => ({h, z: h.z})).concat(o.odeme.map(h => ({h, z: h.z, od: true}))).sort((a, b) => b.z - a.z);
  sayfaAc(baslik(e(o.ad)) + `<div class="iki"><div class="kutu"><small>Toplam harcama</small><b>${para(d.toplam)}</b></div><div class="kutu"><small>Kişi başı ortalama</small><b>${para(d.toplam / o.kisiler.reduce((t, k) => t + (k.pay || 1), 0))}</b></div></div>
    <div class="dugmeler">${o.kapali ? "" : '<button class="dugme ana" data-a="ortakharca" style="flex:1">+ Harcama</button>'}<button class="dugme" data-a="ortakkisiler" style="flex:1">Kişiler</button></div>
    ${o.harcama.length ? `<h2>Hesaplaşma${d.esit ? "" : ` <span>${d.transfer.length} ödeme</span>`}</h2><div class="kart liste">${d.esit ? '<div class="satir"><div class="orta"><b>Herkes eşit, kimsenin borcu yok.</b></div></div>' : d.transfer.map(t => `<div class="satir otransfer"><div class="orta"><b>${e(ortakAd(o, t.kimden))} → ${e(ortakAd(o, t.kime))}</b><small>${para(t.tutar)}</small></div><button class="dugme kucuk" data-a="ortakodendi" data-f="${e(t.kimden)}" data-t="${e(t.kime)}" data-v="${t.tutar}">Ödendi</button></div>`).join("")}</div>
    <h2>Kim ne ödedi</h2><div class="kart liste">${d.kisi.map(k => `<div class="satir"><div class="orta"><b>${e(k.ad)}</b><small style="white-space:normal">ödediği ${kisa(k.odedi)} · payı ${kisa(k.pay)}${k.verdi ? " · verdi " + kisa(k.verdi) : ""}${k.aldi ? " · aldı " + kisa(k.aldi) : ""}</small></div><div class="sag ${k.net > 0 ? "gelir" : k.net < 0 ? "gider" : "solgun"}">${k.net === 0 ? "eşit" : para(Math.abs(k.net))}<small>${k.net > 0 ? "alacak" : k.net < 0 ? "verecek" : ""}</small></div></div>`).join("")}</div>
    <div class="dugmeler">${typeof Y.resimPaylas === "function" ? `<button class="dugme ana" data-a="ortakresim" style="flex:1">${svg("paylas")}Özeti gönder</button>` : ""}<button class="dugme" data-a="ortakmetin" style="flex:1">Yazıyı kopyala</button></div>` : `<div class="bos">Henüz harcama yok. Kim ne ödediyse ekle.</div>`}
    ${hr.length ? `<h2>Kayıtlar <span>${hr.length}</span></h2><div class="kart liste">${hr.map(x => x.od ? `<div class="satir"><div class="orta"><b>${e(ortakAd(o, x.h.kimden))} → ${e(ortakAd(o, x.h.kime))}</b><small>${gunYazi(x.z)} · hesaplaşma</small></div><div class="sag gelir">${para(x.h.tutar)}<small><button class="dugme kucuk" data-a="ortakodemesil" data-h="${e(x.h.id)}">Sil</button></small></div></div>`
      : `<div class="satir" data-a="ortakharca" data-h="${e(x.h.id)}"><div class="orta"><b>${e(x.h.ad || "Harcama")}</b><small>${gunYazi(x.z)} · ${e(ortakAd(o, x.h.odeyen))} ödedi${x.h.kim.length < o.kisiler.length ? " · " + x.h.kim.length + " kişi paylaştı" : ""}</small></div><div class="sag">${para(x.h.tutar)}</div></div>`).join("")}</div>` : ""}
    ${hr.length ? `<div class="dugmeler"><button class="dugme" data-a="ortakcsv" style="flex:1">Excel'e aktar</button><button class="dugme" data-a="ortakkapat" style="flex:1">${o.kapali ? "Yeniden aç" : "Hesabı kapat"}</button></div>` : ""}`);
}
function ortakHarcaFormu(o, h) {
  F = {tip: "ortak", id: o.id, form: true, hid: h ? h.id : "", kim: h ? h.kim.slice() : o.kisiler.map(k => k.id)};
  sayfaAc(baslik(h ? "Harcamayı düzenle" : "Harcama ekle") + `<label style="margin-top:0">Tutar (₺)</label><input type="text" inputmode="decimal" id="o_tutar" class="tutargir" placeholder="0,00" value="${h ? String(h.tutar).replace(".", ",") : ""}">
    <label>Ne için</label><input type="text" id="o_ne" maxlength="60" placeholder="örn. Benzin, market, otel" value="${h ? e(h.ad) : ""}">
    <div class="iki"><div><label>Kim ödedi</label><select id="o_kim">${o.kisiler.map(k => `<option value="${e(k.id)}" ${k.id === (h ? h.odeyen : o.sonOdeyen || o.kisiler[0].id) ? "selected" : ""}>${e(k.ad)}</option>`).join("")}</select></div><div><label>Tarih</label><input type="date" id="o_tarih" value="${tarihDeger(h ? h.z : Date.now())}"></div></div>
    <label>Kimler paylaşıyor</label><div class="cipler" id="o_pay" style="flex-wrap:wrap">${o.kisiler.map(k => `<button class="cip ${F.kim.includes(k.id) ? "secili" : ""}" data-a="ortakpay" data-k="${e(k.id)}" aria-pressed="${F.kim.includes(k.id)}" style="margin-bottom:6px">${e(k.ad)}${k.pay > 1 ? " ×" + k.pay : ""}</button>`).join("")}</div>
    <div class="dugmeler"><button class="dugme ana" data-a="ortakharcakaydet" style="flex:1">${h ? "Kaydet" : "Ekle"}</button>${h ? '<button class="dugme tehlike" data-a="ortakharcasil">Sil</button>' : ""}</div>`);
  if (!h) setTimeout(() => { const g = $("#o_tutar"); if (g && !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) g.focus(); }, 60);   /* kişi başka kutuya geçtiyse imleci çalma */
}
const ortakGeri = () => F.form && F.id ? ortakAc(F.id) : ortakSayfasi();

const EYLEM_ORTAK = {
  ortak: ortakSayfasi, ortakyeni: () => ortakFormu(null), ortakac: d => ortakAc(d.id), ortakkisiler: () => ortakFormu(ortakHesap(F.id)),
  ortakkisi: () => { const k = $("#o_kisiler"); if (k.children.length >= ORTAK_KISI) return tost("En çok " + ORTAK_KISI + " kişi."); k.insertAdjacentHTML("beforeend", ortakKisiSatiri({id: "", ad: "", pay: 1})); k.lastElementChild.querySelector("input").focus(); },
  ortakkaydet: () => {
    const o = F.id ? ortakHesap(F.id) : null, ad = $("#o_ad").value.trim(), l = [...document.querySelectorAll("#o_kisiler .okisi")].map(s => ({id: s.dataset.id, ad: s.querySelector(".o_kad").value.trim(), pay: +s.querySelector(".o_kpay").value || 1}));
    const dolu = l.filter(k => k.ad), adlar = dolu.map(k => sade(k.ad)); if (dolu.length < 2) return tost("En az iki kişi yaz."); if (new Set(adlar).size < adlar.length) return tost("Aynı ad iki kez yazılmış; ayırt etmek için soyadının ilk harfini ekle.");
    if (o) { const bagli = l.find(k => !k.ad && k.id && (o.harcama.some(h => h.odeyen === k.id || h.kim.includes(k.id)) || o.odeme.some(h => h.kimden === k.id || h.kime === k.id))); if (bagli) return tost(ortakAd(o, bagli.id) + " harcamalarda geçiyor; silmek için önce o kayıtlardan çıkar."); }
    const ks = dolu.map(k => ({id: k.id || kimlik(), ad: k.ad, pay: k.pay})); let h = o;
    if (h) { h.ad = ad || h.ad; h.kisiler = ks; if (h.sonOdeyen && !ks.some(k => k.id === h.sonOdeyen)) delete h.sonOdeyen; } else { h = {id: kimlik(), ad: ad || "Ortak hesap", z: Date.now(), kisiler: ks, harcama: [], odeme: []}; (D.ortak = D.ortak || []).push(h); }
    kaydet(); ortakAc(h.id); if (o) tost("Kaydedildi. Yeni eklenen kişi eski harcamalara girmez."); },
  ortaksil: () => { const o = ortakHesap(F.id); if (!o || !confirm(`"${o.ad}" ve içindeki bütün kayıtlar silinsin mi?`)) return; const geri = durumAni(["ortak"]); D.ortak = D.ortak.filter(x => x !== o); kaydet(); ortakSayfasi(); aniTost("Ortak hesap silindi.", geri, ortakSayfasi); },
  ortakharca: d => { const o = ortakHesap(F.id); if (o) ortakHarcaFormu(o, d && d.h ? o.harcama.find(h => h.id === d.h) : null); },
  ortakpay: (d) => { const j = F.kim.indexOf(d.k); if (j >= 0) F.kim.splice(j, 1); else F.kim.push(d.k); for (const b of document.querySelectorAll("#o_pay .cip")) { const s = F.kim.includes(b.dataset.k); b.classList.toggle("secili", s); b.setAttribute("aria-pressed", s); } },
  ortakharcakaydet: () => { const o = ortakHesap(F.id), t = kurus(sayi($("#o_tutar").value)), tarih = $("#o_tarih").value; if (!o) return; if (!(t > 0)) return tost("Tutarı yaz."); if (!F.kim.length) return tost("En az bir kişi paylaşmalı."); if (!tarih) return tost("Tarihi seç.");
    const h = F.hid ? o.harcama.find(x => x.id === F.hid) : null, v = {ad: $("#o_ne").value.trim(), tutar: t, odeyen: $("#o_kim").value, kim: o.kisiler.map(k => k.id).filter(k => F.kim.includes(k)), z: zamanDeger(tarih, h && h.z)};
    if (h) Object.assign(h, v); else o.harcama.push(Object.assign({id: kimlik()}, v)); o.sonOdeyen = v.odeyen; kaydet(); ortakAc(o.id); tost(h ? "Kaydedildi." : "Harcama eklendi."); },
  ortakharcasil: () => { const o = ortakHesap(F.id), hid = F.hid; if (!o) return; const geri = durumAni(["ortak"]); o.harcama = o.harcama.filter(h => h.id !== hid); kaydet(); ortakAc(o.id); aniTost("Harcama silindi.", geri, () => ortakAc(o.id)); },
  ortakodendi: d => { const o = ortakHesap(F.id); if (!o) return; const geri = durumAni(["ortak"]); o.odeme.push({id: kimlik(), z: Date.now(), kimden: d.f, kime: d.t, tutar: +d.v}); kaydet(); ortakAc(o.id); aniTost(ortakDurumu(o).esit ? "Hesap eşitlendi, herkes ödeşti." : "Ödeme yazıldı.", geri, () => ortakAc(o.id)); },
  ortakodemesil: d => { const o = ortakHesap(F.id); if (!o) return; const geri = durumAni(["ortak"]); o.odeme = o.odeme.filter(h => h.id !== d.h); kaydet(); ortakAc(o.id); aniTost("Ödeme kaydı silindi.", geri, () => ortakAc(o.id)); },
  ortakmetin: () => { const o = ortakHesap(F.id); if (o) panoyaYaz(ortakMetni(o), "Özet kopyalandı; mesaja yapıştırabilirsin."); },
  ortakresim: () => { const o = ortakHesap(F.id); if (o) tost(Y.resimPaylas("TatliCuzdan_ortak_hesap", ortakResmi(o)) ? "Paylaşım açılıyor…" : "Resim hazırlanamadı."); },
  ortakcsv: () => { const o = ortakHesap(F.id); if (o) dosyaYaz("TatliCuzdan_ortak_hesap", ortakCsv(o), o.harcama.length + o.odeme.length); },
  ortakkapat: () => { const o = ortakHesap(F.id); if (!o) return; if (!o.kapali && !ortakDurumu(o).esit && !confirm("Henüz ödenmemiş paylar var. Yine de kapatılsın mı?")) return; if (o.kapali) delete o.kapali; else o.kapali = Date.now(); kaydet(); ortakAc(o.id); tost(o.kapali ? "Hesap kapatıldı; listede en altta durur." : "Hesap yeniden açıldı."); },
};
