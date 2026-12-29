"use strict";
/* Tatlı Cüzdan — garanti ve iade süreleri (D.garanti) ile "Almak istediklerim" (D.istek). uyg.js'ten önce yüklenir; çizim yardımcıları orada.
   garanti: {id, ad, yer, alis (alındığı gün), ay (garanti ayı; 0 yok) ya da bitis (elle yazılan son gün), iade (alıştan kaç gün; 0 yok), tutar, not, islem (harcamanın kimliği), fis (fotoğraf adı), gor (özette kapatılan uyarılar)}
   istek: {id, ad, tutar, z (yazıldığı an), bek (kaç gün beklenecek), durum ("" | "aldim" | "vazgec"), kz (karar anı), not, erte (yeniden sorulacak an)} */
const GARANTI_AY = [3, 6, 12, 24, 36, 48, 60, 84, 120], GARANTI_YAKIN = 30, IADE_YAKIN = 3;
const gBas = z => new Date(z).setHours(0, 0, 0, 0), gFark = (a, b) => Math.round((gBas(b) - gBas(a)) / 864e5);
/** Ay ekler; kısa ayda son güne iner (31 Ağustos + 6 ay = 28 ya da 29 Şubat). */
const ayEkle = (z, n) => { const d = new Date(z), y = d.getFullYear(), m = d.getMonth() + n; return new Date(y, m, Math.min(d.getDate(), new Date(y, m + 1, 0).getDate()), 12).getTime(); };
const gunEkle = (z, n) => { const d = new Date(z); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12).getTime(); };
function garantiIstekOnar(r) {
  const sayi_ = (o, a, yoksa) => { const v = typeof o[a] === "number" ? o[a] : typeof o[a] === "string" && o[a].trim() !== "" ? +o[a] : NaN; o[a] = Number.isFinite(v) && v >= 0 ? v : yoksa; }, yazi = (o, a) => { if (o[a] != null && typeof o[a] !== "string") o[a] = String(o[a]); };
  const temiz = l => { const g = new Set(); return l.filter(o => typeof o.id === "string" && o.id && !g.has(o.id) && g.add(o.id)); };
  if (r.garanti) { r.garanti = temiz(r.garanti); for (const g of r.garanti) { g.ad = String(g.ad || "Ürün"); for (const a of ["yer", "not", "islem", "fis"]) yazi(g, a); if (typeof g.alis === "string" && /^\d{4}-\d{2}-\d{2}/.test(g.alis)) g.alis = new Date(g.alis.slice(0, 10) + "T12:00").getTime(); sayi_(g, "alis", 0); sayi_(g, "ay", 0); g.ay = Math.min(600, Math.round(g.ay)); sayi_(g, "iade", 0); g.iade = Math.min(3650, Math.round(g.iade)); sayi_(g, "tutar", 0); if (g.bitis != null) sayi_(g, "bitis", 0); if (!Array.isArray(g.gor)) delete g.gor; }
    const once_ = r.garanti.length; r.garanti = r.garanti.filter(g => g.alis > 0 && g.alis < 8e15 && !(g.bitis >= 8e15)); r._atilanG = once_ - r.garanti.length; }
  if (r.istek) { r.istek = temiz(r.istek); for (const x of r.istek) { x.ad = String(x.ad || "İstek"); yazi(x, "not"); sayi_(x, "tutar", 0); sayi_(x, "z", 0); sayi_(x, "bek", 7); x.bek = Math.min(365, Math.round(x.bek)); if (x.kz != null) sayi_(x, "kz", 0); if (x.erte != null) sayi_(x, "erte", 0); if (x.durum !== "aldim" && x.durum !== "vazgec") x.durum = ""; }
    r.istek = r.istek.filter(x => x.z < 8e15); }
}

// ---------------------------------------------------------------- garanti: hesap
/** {bitis, kalan (gün; eksi: bitti), iadeSon, iadeKalan, durum: "suruyor" | "yakin" | "bitti" | "yok"}. Son gün dahildir. */
function garantiDurumu(g, simdi) {
  simdi = simdi || Date.now(); const bitis = g.bitis > 0 ? g.bitis : g.ay > 0 ? ayEkle(g.alis, g.ay) : 0, kalan = bitis ? gFark(simdi, bitis) : null, iadeSon = g.iade > 0 ? gunEkle(g.alis, g.iade) : 0;
  return {bitis, kalan, iadeSon, iadeKalan: iadeSon ? gFark(simdi, iadeSon) : null, durum: !bitis ? "yok" : kalan < 0 ? "bitti" : kalan <= GARANTI_YAKIN ? "yakin" : "suruyor"};
}
/** Süresi yaklaşanlar: [{g, tur: "iade" | "garanti", kalan, son}], yakın olan önce. Özette kapatılan (g.gor) girmez. */
function garantiYaklasan(simdi) {
  const l = []; for (const g of D.garanti || []) { const d = garantiDurumu(g, simdi), gor_ = g.gor || [];
    if (d.iadeKalan != null && d.iadeKalan >= 0 && d.iadeKalan <= IADE_YAKIN && !gor_.includes("iade")) l.push({g, tur: "iade", kalan: d.iadeKalan, son: d.iadeSon});
    if (d.durum === "yakin" && !gor_.includes("garanti")) l.push({g, tur: "garanti", kalan: d.kalan, son: d.bitis}); }
  return l.sort((a, b) => a.kalan - b.kalan);
}
/** Telefonun sabah bildirimi: önümüzdeki 120 günde uyarı günü gelecekler (uygulama açılmasa da günü gelince haber verilir). */
const garantiHaberAcik = () => D.ayar.garantiHaber !== false;
function garantiPaketi(simdi) {
  if (!garantiHaberAcik()) return ""; simdi = simdi || Date.now(); const l = [];
  for (const g of D.garanti || []) { const d = garantiDurumu(g, simdi), gor_ = g.gor || [], ek = (tur, son, once, b, m) => { if (son && !gor_.includes(tur) && gFark(simdi, son) >= 0 && gFark(simdi, gunEkle(son, -once)) <= 120) l.push({a: g.id + ":" + tur + ":" + gunYazi(son), z: gunEkle(son, -once), s: son, b, m}); };
    ek("iade", d.iadeSon, IADE_YAKIN, g.ad + ": iade süresi bitiyor", g.ad + ": son iade günü " + gunYazi(d.iadeSon)); ek("garanti", d.bitis, GARANTI_YAKIN, g.ad + ": garanti bitiyor", g.ad + ": garantinin son günü " + gunYazi(d.bitis)); }
  return l.length ? JSON.stringify({l: l.sort((a, b) => a.z - b.z).slice(0, 60)}) : "";
}
/** Süresi sürenler (yakın biten önce), sonra süresi bitenler (yeni biten önce). */
function garantiSirali(simdi) {
  const l = (D.garanti || []).map(g => ({g, d: garantiDurumu(g, simdi)})), bitti = x => x.d.durum === "bitti" || (x.d.durum === "yok" && !(x.d.iadeKalan >= 0));
  const son = x => Math.min(x.d.kalan != null && x.d.kalan >= 0 ? x.d.kalan : 1e9, x.d.iadeKalan != null && x.d.iadeKalan >= 0 ? x.d.iadeKalan : 1e9);
  return {surer: l.filter(x => !bitti(x)).sort((a, b) => son(a) - son(b)), biten: l.filter(bitti).sort((a, b) => (b.d.bitis || b.d.iadeSon || b.g.alis) - (a.d.bitis || a.d.iadeSon || a.g.alis))};
}
const garantiUyar = (g, kelime) => { const m = aramaSade([g.ad, g.yer, g.not].filter(Boolean).join(" ")); return kelime.every(k => m.includes(k)); };
const garantiIslem = g => g.islem ? D.islemler.find(i => i.id === g.islem) : null;
const garantiSilinen = g => g.islem ? ((D.silinen || []).find(x => x.i.id === g.islem) || {}).i : null;
const garantiFis = g => g.fis || (garantiIslem(g) || garantiSilinen(g) || {}).fis || "";
/** Alışverişin garantisi: taksitlide hangi taksitten bakılırsa bakılsın aynı kayıt. */
const islemGarantisi = i => (D.garanti || []).find(g => g.islem && (g.islem === i.id || i.grup && (garantiIslem(g) || {}).grup === i.grup)) || null;
const garantiIlk = i => i.grup ? D.islemler.filter(x => x.grup === i.grup).sort((a, b) => a.zaman - b.zaman)[0] || i : i;
/** Son 120 günün büyük alışverişleri: garanti eklerken seçmek için. */
function garantiAdaylari(simdi) {
  simdi = simdi || Date.now(); const yok = ["fatura", "kredi", "market", "yeme", "vergi", "konut"];
  return D.islemler.filter(i => i.t === "gider" && tlMi(i) && !i.planId && i.zaman <= simdi && i.zaman > simdi - 120 * 864e5 && !yok.includes(i.kat) && (i.isyeri || i.not) && (!i.taksit || i.taksit.sira === 1) && !islemGarantisi(i)).sort((a, b) => alisverisTutari(b) - alisverisTutari(a)).slice(0, 15);
}
function garantiCsv() { return csvYaz(["Ürün", "Nereden", "Alındığı gün", "Tutar", "Garanti sonu", "Son iade günü", "Not"], (D.garanti || []).slice().sort((a, b) => b.alis - a.alis).map(g => { const d = garantiDurumu(g); return [g.ad, g.yer || "", gunYazi(g.alis), g.tutar ? csvSayi(g.tutar) : "", d.bitis ? gunYazi(d.bitis) : "", d.iadeSon ? gunYazi(d.iadeSon) : "", g.not || ""]; })); }

// ---------------------------------------------------------------- istek: hesap
/** {kalan (gün), hazir (bekleme doldu)} */
const istekDurumu = (x, simdi) => { const son = x.erte > 0 ? x.erte : gunEkle(x.z, x.bek), k = gFark(simdi || Date.now(), son); return {son, kalan: Math.max(0, k), hazir: k <= 0}; };
const istekHazir = simdi => (D.istek || []).filter(x => !x.durum && istekDurumu(x, simdi).hazir);
function istekOzeti() { const l = D.istek || [], top = f => { const y = l.filter(f); return {n: y.length, t: kurus(y.reduce((a, x) => a + x.tutar, 0))}; }; return {bekleyen: top(x => !x.durum), aldim: top(x => x.durum === "aldim"), vazgec: top(x => x.durum === "vazgec")}; }

// ---------------------------------------------------------------- özet ekranı
function garantiSeridi() {
  const l = garantiYaklasan(); if (!l.length) return ""; const x = l[0], gun = x.kalan === 0 ? "bugün son gün" : x.kalan === 1 ? "yarın son gün" : x.kalan + " gün kaldı";
  return `<div class="serit">${svg("kalkan")}<span data-a="garantiler"><b>${e(x.g.ad)}</b>: ${x.tur === "iade" ? "iade için" : "garantinin bitmesine"} ${gun}${l.length > 1 ? ` · ${l.length - 1} ürün daha` : ""}</span><button class="dugme kucuk" data-a="garantikapat">Tamam</button></div>`;
}
function istekSeridi() {
  const l = istekHazir(); if (!l.length) return "";
  return `<div class="serit" data-a="istekler">${svg("sepet")}<span><b>${e(l[0].ad)}</b>: bekleme süren doldu, hâlâ istiyor musun?${l.length > 1 ? ` · ${l.length - 1} istek daha` : ""}</span>${svg("ileri")}</div>`;
}

// ---------------------------------------------------------------- garanti: ekranlar
const gKalan = n => n === 0 ? "bugün son gün" : n === 1 ? "yarın son gün" : n < 61 ? n + " gün kaldı" : n < 730 ? Math.floor(n / 30.4) + " ay kaldı" : (Math.floor(n / 36.525) / 10).toString().replace(".", ",") + " yıl kaldı";
function garantiSatiri(x) {
  const g = x.g, d = x.d, rz = d.durum === "yakin" ? "sari" : d.durum === "bitti" ? "kirmizi" : "yesil";
  const s = [d.bitis ? "Garanti " + gunYazi(d.bitis) : "", d.iadeKalan >= 0 && d.iadeSon ? "iade " + gunYazi(d.iadeSon) + " (" + gKalan(d.iadeKalan) + ")" : "", g.yer ? e(g.yer) : ""].filter(Boolean).join(" · ");
  return `<div class="satir" data-a="garantiac" data-id="${e(g.id)}">${mi("kalkan", d.durum === "bitti" ? "#8D99AE" : d.durum === "yakin" ? "#F5A623" : "#34C77B")}<div class="orta"><b>${e(g.ad)}${garantiFis(g) ? '<span class="rozet">fiş</span>' : ""}</b><small style="white-space:normal">${s || "Süre yazılmadı"}</small>${d.bitis ? `<small><span class="rozet ${rz}" style="margin-left:0">${d.kalan < 0 ? "garanti bitti" : gKalan(d.kalan)}</span></small>` : ""}</div><div class="sag">${g.tutar ? kisa(g.tutar) : ""}</div></div>`;
}
function garantiListe() {
  const r = garantiSirali(), k = aramaKelime(S.garAra || ""), suz = l => k.length ? l.filter(x => garantiUyar(x.g, k)) : l, a = suz(r.surer), b = suz(r.biten);
  return (a.length ? a.map(garantiSatiri).join("") : `<div class="not">${k.length ? "Süresi sürenlerde bu ad yok." : "Süresi süren ürün yok."}</div>`) + (b.length ? `<h2>Süresi bitenler <span>${b.length}</span></h2>${b.map(garantiSatiri).join("")}` : "");
}
function garantiSayfasi() {
  F = {tip: "garantiler"}; const l = D.garanti || [], s = garantiSirali().surer, t = s.reduce((a, x) => a + (x.d.kalan >= 0 && x.d.bitis ? x.g.tutar : 0), 0), n = s.filter(x => x.d.bitis).length;
  if (l.length < 7) S.garAra = "";
  sayfaAc(baslik("Garanti ve iade") + `<div class="dugmeler" style="margin-top:0"><button class="dugme ana" data-a="garantiyeni">+ Ürün ekle</button>${l.length ? '<button class="dugme" data-a="garanticsv">Excel\'e aktar</button>' : ""}</div>
    ${l.length ? `${n ? `<div class="iki" style="margin-top:12px"><div class="kutu"><small>Garantisi süren</small><b>${n} ürün</b></div><div class="kutu"><small>Toplam değeri</small><b>${kisa(t)}</b></div></div>` : ""}
      ${l.length > 6 ? `<input type="text" id="g_ara" aria-label="Garantilerde ara" placeholder="Ara: ürün, mağaza, not" value="${e(S.garAra || "")}" style="margin-top:12px">` : ""}<div id="g_liste">${garantiListe()}</div>`
      : `<div class="bos"><div class="ki">${svg("kalkan")}</div>Telefon, beyaz eşya, ayakkabı… Aldığın günü ve garanti süresini yaz; bozulunca belgesini aramazsın.<br>İade süresi bitmeden de haber verir.</div>`}
    <div class="not">Garantinin bitmesine ${GARANTI_YAKIN} gün, iadeye ${IADE_YAKIN} gün kala özet ekranında görünür.</div>${typeof Y.gunHaber === "function" ? `<div class="serit" data-a="garantihaber">${svg("zil")}<span><b>Sabah bildirimi: ${garantiHaberAcik() ? "açık" : "kapalı"}</b><br>${garantiHaberAcik() && yerel("bildirimVar") === false ? "Bildirim izni kapalı; izin vermek için iki kez dokun" : "Aynı günlerde bir kez haber verir"}</span></div>` : ""}`);
}
/** g: var olan kayıt; i: doldurulacak harcama. */
function garantiFormu(g, i) {
  i = i ? garantiIlk(i) : null; const v = g || (i ? {ad: "", yer: i.isyeri || i.not || "", alis: i.zaman, tutar: alisverisTutari(i), ay: 24, iade: 0, islem: i.id} : {ad: "", yer: "", alis: Date.now(), tutar: 0, ay: 24, iade: 0});
  F = {tip: "garanti", id: g ? g.id : "", islem: v.islem || "", ad: g ? g.ad : "", yer: v.yer || "", alis: tarihDeger(v.alis), tutar: v.tutar ? String(v.tutar).replace(".", ",") : "", ay: v.bitis > 0 ? "elle" : String(v.ay || 0), bitis: v.bitis > 0 ? tarihDeger(v.bitis) : "", iade: v.iade ? String(v.iade) : "", not: v.not || ""};
  garantiFormuCiz();
}
function garantiOku() { for (const a of ["ad", "yer", "alis", "tutar", "ay", "bitis", "iade", "not"]) { const x = $("#g_" + a); if (x) F[a] = x.value; } }
function garantiFormuCiz() {
  const g = F.id ? (D.garanti || []).find(x => x.id === F.id) : null, d = g ? garantiDurumu(g) : null, i = F.islem ? D.islemler.find(x => x.id === F.islem) : null, fis = g ? garantiFis(g) : i && i.fis || "", ad = !g && !F.islem && !_donus ? garantiAdaylari() : [];
  const aylar = GARANTI_AY.concat(/^\d+$/.test(F.ay) && +F.ay > 0 && !GARANTI_AY.includes(+F.ay) ? [+F.ay] : []).sort((a, b) => a - b), ayAd = n => n < 12 || n % 12 ? n + " ay" : n / 12 + " yıl";
  sayfaAc(baslik(g ? "Garanti bilgisi" : "Ürün ekle") + (d && d.bitis ? `<div class="kutu"><small>${e(g.ad)}</small><b class="${d.kalan < 0 ? "gider" : ""}">${d.kalan < 0 ? "Garantisi bitti" : gKalan(d.kalan)}</b><small style="white-space:normal">${d.kalan < 0 ? "Son günü " : "Garanti "}${e(gunYazi(d.bitis))}${d.kalan < 0 ? "" : " günü biter"}${d.iadeSon ? ` · iade ${d.iadeKalan < 0 ? "süresi geçti" : gunYazi(d.iadeSon) + " gününe kadar"}` : ""}</small></div>` : "") + `
    ${ad.length ? `<label>Bir harcamandan doldur (isteğe bağlı)</label><select id="g_sec"><option value="">Elle yazacağım</option>${ad.map(x => `<option value="${e(x.id)}">${e((x.isyeri || x.not).slice(0, 28))} · ${kisa(alisverisTutari(x))} · ${gunYazi(x.zaman)}</option>`).join("")}</select>` : ""}
    <label>Ürün</label><input type="text" id="g_ad" maxlength="60" placeholder="örn. Çamaşır makinesi" value="${e(F.ad)}">
    <div class="iki"><div><label>Alındığı gün</label><input type="date" id="g_alis" value="${e(F.alis)}"></div><div><label>Garanti süresi</label><select id="g_ay"><option value="0" ${F.ay === "0" ? "selected" : ""}>Garantisi yok</option>${aylar.map(n => `<option value="${n}" ${F.ay === String(n) ? "selected" : ""}>${ayAd(n)}</option>`).join("")}<option value="elle" ${F.ay === "elle" ? "selected" : ""}>Bitiş gününü yazacağım</option></select></div></div>
    ${F.ay === "elle" ? `<label>Garantinin son günü</label><input type="date" id="g_bitis" value="${e(F.bitis)}">` : ""}
    <div class="iki"><div><label>İade süresi (gün)</label><input type="text" inputmode="numeric" id="g_iade" maxlength="4" placeholder="örn. 14" value="${e(F.iade)}"></div><div><label>Tutar (₺)</label><input type="text" inputmode="decimal" id="g_tutar" placeholder="0,00" value="${e(F.tutar)}"></div></div>
    <div class="not">Süreleri garanti belgesinden ve mağazanın iade koşulundan yaz. İade günü, yazdığın alış gününden sayılır.</div>
    <label>Nereden aldın</label><input type="text" id="g_yer" maxlength="60" placeholder="Mağaza ya da site" value="${e(F.yer)}">
    <label>Not (isteğe bağlı)</label><input type="text" id="g_not" maxlength="200" placeholder="örn. seri no, belge mutfak çekmecesinde" value="${e(F.not)}">
    ${fis ? `<label>Fiş ya da garanti belgesi</label><img class="fis" data-a="fisbuyut" src="${yerel("fisOku", fis) || ""}" alt="Belge fotoğrafı">` : ""}
    ${g && typeof Y.fisSec === "function" ? `<div class="dugmeler" style="margin-top:10px">${typeof Y.fisCek === "function" ? `<button class="dugme" data-a="garantifis" data-k="1" style="flex:1">${svg("kamera")}${fis ? "Yeniden çek" : "Belgeyi çek"}</button>` : ""}<button class="dugme" data-a="garantifis" style="flex:1">Galeriden</button></div>` : !g && typeof Y.fisSec === "function" ? '<div class="not">Belgenin fotoğrafını kaydettikten sonra ekleyebilirsin.</div>' : ""}
    ${i && !_donus ? `<div class="serit" data-a="garantiharcama" data-id="${e(i.id)}">${svg("fis")}<span><b>${e(i.isyeri || i.not || kat(i.kat).ad)}</b> · ${para(alisverisTutari(i))}</span>${svg("ileri")}</div>` : ""}
    <div class="dugmeler"><button class="dugme ana" data-a="garantikaydet" style="flex:1">Kaydet</button>${g ? '<button class="dugme tehlike" data-a="garantisil">Sil</button>' : ""}</div>`);
}
/** İşlem formunda: garantisi varsa satır, yoksa ekleme düğmesi. */
function garantiFormSatiri(i) {
  const g = islemGarantisi(i); if (!g) return `<div style="margin-top:8px"><button class="cip kesik" data-a="garantiislem">${svg("kalkan")}Garanti ya da iade süresi yaz</button></div>`;
  const d = garantiDurumu(g); return `<div class="serit" data-a="garantiislem" style="margin-top:10px">${svg("kalkan")}<span><b>${e(g.ad)}</b> · ${d.bitis ? d.kalan < 0 ? "garantisi bitti" : "garanti " + gunYazi(d.bitis) : d.iadeSon ? "iade " + gunYazi(d.iadeSon) : "süre yazılmadı"}</span>${svg("ileri")}</div>`;
}
/** İşlem aramasında adı geçen garanti kayıtları. */
function garantiArama(kelime) { const l = (D.garanti || []).filter(g => garantiUyar(g, kelime)); return l.length ? `<h2>Garantiler</h2><div class="kart liste">${l.slice(0, 5).map(g => garantiSatiri({g, d: garantiDurumu(g)})).join("")}</div>` : ""; }

// ---------------------------------------------------------------- istek: ekranlar
function istekSayfasi() {
  F = {tip: "istekler"}; const l = D.istek || [], o = istekOzeti(), bek = l.filter(x => !x.durum).map(x => ({x, d: istekDurumu(x)})).sort((a, b) => a.d.son - b.d.son), biten = l.filter(x => x.durum).sort((a, b) => (b.kz || 0) - (a.kz || 0));
  sayfaAc(baslik("Almak istediklerim") + `<div class="dugmeler" style="margin-top:0"><button class="dugme ana" data-a="istekyeni">+ İstek yaz</button></div>
    ${o.vazgec.n ? `<div class="kutu" style="margin-top:12px"><small>Vazgeçince cebinde kalan</small><b class="gelir">${para(o.vazgec.t)}</b><small style="white-space:normal">${o.vazgec.n} şeyi almadın${o.aldim.n ? `, ${o.aldim.n} şeyi aldın` : ""}</small></div>` : ""}
    ${bek.length ? bek.map(({x, d}) => `<div class="kart" style="margin-top:12px"><div data-a="istekac" data-id="${e(x.id)}" style="display:flex;justify-content:space-between"><div style="min-width:0;overflow-wrap:anywhere;margin-right:10px"><b>${e(x.ad)}</b><div class="solgun" style="font-size:13px;margin-top:3px">${d.hazir ? "Süre doldu. Hâlâ istiyor musun?" : d.kalan + " gün daha düşün"}${x.not ? " · " + e(x.not) : ""}</div></div><b style="white-space:nowrap">${x.tutar ? kisa(x.tutar) : ""}</b></div>
      <div class="dugmeler" style="margin-top:10px">${d.hazir ? `<button class="dugme kucuk ana" data-a="istekvazgec" data-id="${e(x.id)}">Vazgeçtim</button><button class="dugme kucuk" data-a="istekaldim" data-id="${e(x.id)}">Aldım</button><button class="dugme kucuk" data-a="istekerte" data-id="${e(x.id)}">Bir hafta daha</button>` : `<button class="dugme kucuk" data-a="istekvazgec" data-id="${e(x.id)}">Vazgeçtim</button><button class="dugme kucuk" data-a="istekaldim" data-id="${e(x.id)}">Aldım</button>`}${x.tutar ? `<button class="dugme kucuk" data-a="istekhesap" data-id="${e(x.id)}">Bütçeme etkisi</button>` : ""}</div></div>`).join("") : l.length ? '<div class="bos">Bekleyen istek yok.</div>' : `<div class="bos"><div class="ki">${svg("sepet")}</div>Canın bir şey çekince hemen alma, buraya yaz. Seçtiğin süre dolunca “hâlâ istiyor musun” diye sorarım.<br>Vazgeçtiklerin birikir, ne kadar para kaldığını görürsün.</div>`}
    ${biten.length ? `<h2>Karar verdiklerin <span>${biten.length}</span></h2>${biten.slice(0, 40).map(x => `<div class="satir" data-a="istekac" data-id="${e(x.id)}"><div class="orta"><b>${e(x.ad)}</b><small>${x.durum === "aldim" ? "Aldın" : "Vazgeçtin"}${x.kz ? " · " + gunYazi(x.kz) : ""}</small></div><div class="sag ${x.durum === "vazgec" ? "gelir" : ""}">${x.tutar ? kisa(x.tutar) : ""}</div></div>`).join("")}` : ""}`);
}
function istekFormu(x, v) {
  F = {tip: "istek", id: x ? x.id : ""}; const o = x || Object.assign({ad: "", tutar: 0, bek: 7, not: ""}, v), gun = [1, 3, 7, 14, 30, 60].concat([1, 3, 7, 14, 30, 60].includes(o.bek) ? [] : [o.bek]).sort((a, b) => a - b);
  sayfaAc(baslik(x ? "İsteği düzenle" : "İstek yaz") + `<label>Ne almak istiyorsun</label><input type="text" id="i_ad" maxlength="60" placeholder="örn. Kahve makinesi" value="${e(o.ad)}">
    <div class="iki"><div><label>Fiyatı (₺)</label><input type="text" inputmode="decimal" id="i_tutar" placeholder="0,00" value="${o.tutar ? String(o.tutar).replace(".", ",") : ""}"></div><div><label>Ne kadar düşüneyim</label><select id="i_bek">${gun.map(n => `<option value="${n}" ${n === o.bek ? "selected" : ""}>${n === 1 ? "Yarına kadar" : n === 7 ? "Bir hafta" : n === 14 ? "İki hafta" : n + " gün"}</option>`).join("")}</select></div></div>
    <label>Not (isteğe bağlı)</label><input type="text" id="i_not" maxlength="120" placeholder="örn. indirimi bekle, model adı" value="${e(o.not || "")}">
    ${x && x.durum ? `<div class="not">${x.durum === "aldim" ? "Aldın" : "Vazgeçtin"}${x.kz ? " · " + gunYazi(x.kz) : ""}. <a data-a="istekgeri" style="color:var(--vurgu)">Yeniden düşüneyim</a></div>` : ""}
    <div class="dugmeler"><button class="dugme ana" data-a="istekkaydet" style="flex:1">Kaydet</button>${x ? '<button class="dugme tehlike" data-a="isteksil">Sil</button>' : ""}</div>
    ${x && !x.durum && x.tutar ? '<div class="dugmeler" style="margin-top:8px"><button class="dugme" data-a="istekhedef" style="flex:1">Bunun için biriktir (kumbara aç)</button></div>' : ""}`);
}
const istekBul = id => (D.istek || []).find(x => x.id === id);
/** İşlem formu kaydedilince: "Aldım" denen istek kapanır. */
function istekAlindi(id) { const x = istekBul(id); if (x) { x.durum = "aldim"; x.kz = Date.now(); } }

const EYLEM_GARANTI = {
  garantiler: () => garantiSayfasi(), garantiyeni: () => garantiFormu(null), garantiac: d => { const g = (D.garanti || []).find(x => x.id === d.id); if (g) garantiFormu(g); },
  garantiislem: () => { formOku(); const i = F.asil; if (!i) return; const g = islemGarantisi(i); donusKoy(); garantiFormu(g, g ? null : i); },
  garantiharcama: d => { const i = D.islemler.find(x => x.id === d.id); if (i) islemFormu(i); },
  garantihaber: () => { D.ayar.garantiHaber = !garantiHaberAcik(); if (D.ayar.garantiHaber) yerel("bildirimIzni"); simdiKaydet(); garantiSayfasi(); tost(D.ayar.garantiHaber ? "Süre dolmadan sabah bildirimi gelir." : "Bildirim kapatıldı; özet ekranında görünmeye devam eder."); },
  garantikaydet: () => { garantiOku(); const ad = F.ad.trim(), t = F.tutar.trim() ? kurus(sayi(F.tutar)) : 0, iade = F.iade.trim() ? +F.iade.trim() : 0, gun = /^\d{4}-\d{2}-\d{2}$/;
    if (!ad) { const x = $("#g_ad"); if (x) x.focus(); return tost("Ürünün adını yaz."); } if (!gun.test(F.alis)) return tost("Alındığı günü seç."); if (!(t >= 0)) return tost("Tutar sayı olmalı."); if (!(iade >= 0 && iade <= 3650 && iade % 1 === 0)) return tost("İade süresini gün olarak yaz.");
    const alis = new Date(F.alis + "T12:00").getTime(), elle = F.ay === "elle"; if (elle && !gun.test(F.bitis)) return tost("Garantinin son gününü seç."); const bitis = elle ? new Date(F.bitis + "T12:00").getTime() : 0; if (elle && bitis < alis) return tost("Garantinin son günü, alındığı günden önce olamaz.");
    if (!elle && !(+F.ay > 0) && !iade) return tost("Garanti ya da iade süresinden birini yaz.");
    const v = {ad, yer: F.yer.trim(), alis, ay: elle ? 0 : +F.ay, iade, tutar: t, not: F.not.trim()}; D.garanti = D.garanti || []; let g = F.id && D.garanti.find(x => x.id === F.id);
    if (g) { const a = garantiDurumu(g); Object.assign(g, v); if (elle) g.bitis = bitis; else delete g.bitis; const b = garantiDurumu(g); if (a.bitis !== b.bitis || a.iadeSon !== b.iadeSon) delete g.gor; }
    else { g = Object.assign({id: kimlik()}, v); if (elle) g.bitis = bitis; if (F.islem) g.islem = F.islem; D.garanti.push(g); if (typeof Y.gunHaber === "function" && garantiHaberAcik() && yerel("bildirimVar") === false) yerel("bildirimIzni"); }
    kaydet(); ciz(); if (_donus) donVeyaKapat(); else garantiSayfasi(); const d = garantiDurumu(g); tost(d.bitis ? `Kaydedildi. Garanti ${gunYazi(d.bitis)} gününe kadar.` : `Kaydedildi. Son iade günü ${gunYazi(d.iadeSon)}.`); },
  garantisil: () => { const g = D.garanti.find(x => x.id === F.id); if (!g || !confirm(`"${g.ad}" silinsin mi?`)) return; const j = D.garanti.indexOf(g); D.garanti.splice(j, 1); kaydet(); ciz(); const sayfada = !_donus; if (sayfada) garantiSayfasi(); else donVeyaKapat();
    if (g.fis) setTimeout(() => fisSilGuvenli(g.fis), 12000);      // geri alınırsa fotoğraf durur
    tost("Garanti kaydı silindi.", "Geri al", () => { if (!D.garanti.includes(g)) D.garanti.splice(j, 0, g); kaydet(); ciz(); if (F && F.tip === "garantiler") garantiSayfasi(); tost("Geri alındı."); }); },
  garanticsv: () => dosyaYaz("TatliCuzdan_garantiler", garantiCsv(), D.garanti.length),
  garantifis: d => { garantiOku(); S.garFis = F; yerel(d.k ? "fisCek" : "fisSec", F.id); },
  garantikapat: () => { const y = garantiYaklasan(); for (const x of y) (x.g.gor = x.g.gor || []).push(x.tur); kaydet(); ciz(); tost("Bu uyarı bir daha çıkmaz.", "Geri al", () => { for (const x of y) { x.g.gor = (x.g.gor || []).filter(t => t !== x.tur); if (!x.g.gor.length) delete x.g.gor; } kaydet(); ciz(); }); },
  istekler: () => istekSayfasi(), istekyeni: () => istekFormu(null), istekac: d => { const x = istekBul(d.id); if (x) istekFormu(x); },
  istekkaydet: () => { const ad = $("#i_ad").value.trim(), ham = $("#i_tutar").value.trim(), t = ham ? kurus(sayi(ham)) : 0, bek = +$("#i_bek").value || 7, not = $("#i_not").value.trim(); if (!ad) { $("#i_ad").focus(); return tost("Ne almak istediğini yaz."); } if (!(t >= 0)) return tost("Fiyat sayı olmalı.");
    D.istek = D.istek || []; const x = F.id && istekBul(F.id); if (x) { if (x.bek !== bek) delete x.erte; Object.assign(x, {ad, tutar: t, bek, not}); } else D.istek.unshift({id: kimlik(), ad, tutar: t, z: Date.now(), bek, durum: "", not}); kaydet(); ciz(); istekSayfasi(); if (!x) tost(bek === 1 ? "Yazdım. Yarın soracağım." : `Yazdım. ${bek} gün sonra soracağım.`); },
  isteksil: () => { const x = istekBul(F.id); if (!x) return; const geri = durumAni(["istek"]); D.istek = D.istek.filter(y => y !== x); kaydet(); ciz(); istekSayfasi(); aniTost("İstek silindi.", geri, istekSayfasi); },
  istekvazgec: d => { const x = istekBul(d.id); if (!x) return; const geri = durumAni(["istek"]); x.durum = "vazgec"; x.kz = Date.now(); kaydet(); ciz(); istekSayfasi(); aniTost(x.tutar ? kisa(x.tutar) + " cebinde kaldı." : "Vazgeçtin.", geri, istekSayfasi); },
  istekerte: d => { const x = istekBul(d.id); if (!x) return; const geri = durumAni(["istek"]); x.erte = gunEkle(Date.now(), 7); kaydet(); ciz(); istekSayfasi(); aniTost("Bir hafta sonra yeniden sorarım.", geri, istekSayfasi); },
  istekgeri: () => { const x = istekBul(F.id); if (!x) return; x.durum = ""; delete x.kz; x.erte = gunEkle(Date.now(), x.bek || 7); kaydet(); ciz(); istekSayfasi(); },
  istekaldim: d => { const x = istekBul(d.id); if (!x) return; islemFormu(null); F.tutar = x.tutar ? String(x.tutar).replace(".", ",") : ""; F.not = x.ad; F.istek = x.id; islemFormuCiz(); },
  istekhesap: d => { const x = istekBul(d.id); if (x) almaSayfasi({tutar: String(x.tutar).replace(".", ","), ad: x.ad}); },
  istekhedef: () => { const x = istekBul(F.id); if (!x) return; const h = {id: kimlik(), ad: x.ad, ikon: "", hedef: x.tutar, biriken: 0, tarih: 0, hareket: []}; D.hedefler.push(h); kaydet(); ciz(); hedefFormu(h); tost("Kumbara açıldı. İstek listende de durur."); },
  almaistek: () => istekFormu(null, {tutar: sayi(S.alma.tutar) > 0 ? kurus(sayi(S.alma.tutar)) : 0, ad: S.alma.ad || ""}),
};
document.addEventListener("input", ev => { if (ev.target.id === "g_ara") { S.garAra = ev.target.value; $("#g_liste").innerHTML = garantiListe(); } });
document.addEventListener("change", ev => {
  if (!F || F.tip !== "garanti") return;
  if (ev.target.id === "g_ay") { const y = $("#sayfa").scrollTop, onceki = F.ay; garantiOku(); if ((onceki === "elle") !== (F.ay === "elle")) { garantiFormuCiz(); $("#sayfa").scrollTop = y; } }
  if (ev.target.id === "g_sec") { garantiOku(); const i = D.islemler.find(x => x.id === ev.target.value); if (!i) return; const ad = F.ad; garantiFormu(null, i); F.ad = ad; garantiFormuCiz(); }
});
