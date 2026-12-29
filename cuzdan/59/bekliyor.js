"use strict";
/* Tatlı Cüzdan — "Bu ay seni ne bekliyor" (tek ekran) ve önemli günler (D.gunNot). uyg.js'ten önce yüklenir; çizim yardımcıları orada.
   gunNot: {id, ad, tarih ("yyyy-aa-gg"), her (her yıl yinelenir), tutar (0 yok), gor (özette "Tamam" denen gün; ertesi gün yeniden görünür)} */
function gunNotOnar(r) {
  if (!r.gunNot) return; const g = new Set();
  r.gunNot = r.gunNot.filter(n => typeof n.id === "string" && n.id && !g.has(n.id) && g.add(n.id) && typeof n.tarih === "string" && gunGecerli(n.tarih));
  for (const n of r.gunNot) { n.ad = String(n.ad || "Not"); n.her = n.her !== false; const t = +n.tutar; n.tutar = Number.isFinite(t) && t > 0 ? t : 0; if (n.gor != null && typeof n.gor !== "string") delete n.gor; }
}
/** "yyyy-aa-gg" takvimde olan bir gün mü (30 Şubat değil). */
function gunGecerli(s) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); if (!m) return false; const d = new Date(+m[1], +m[2] - 1, +m[3]); return d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3]; }
/** Notun k ayındaki günü (öğlen, ms); o ayda yoksa 0. 29 Şubat, artık olmayan yılda 28 Şubat'ta görünür. */
function gunNotGunu(n, k) {
  if (n.her ? n.tarih.slice(5, 7) !== k.slice(5) || n.tarih.slice(0, 7) > k : n.tarih.slice(0, 7) !== k) return 0;
  return new Date(+k.slice(0, 4), +k.slice(5) - 1, Math.min(+n.tarih.slice(8), aydakiGun(k)), 12).getTime();
}
/** Notun bugünden sonraki (bugün dahil) ilk günü; geçmiş tek seferlikse 0. */
function gunNotSonraki(n, simdi) {
  const bu = ayAnahtar(simdi || Date.now()); if (!n.her) { const z = new Date(n.tarih + "T12:00").getTime(); return gunGecti(z, simdi) ? 0 : z; }
  const ilk = n.tarih.slice(0, 7) > bu ? n.tarih.slice(0, 7) : bu; for (let j = 0, k = ilk; j < 13; j++, k = ayKaydir(k, 1)) { const z = gunNotGunu(n, k); if (z && !gunGecti(z, simdi)) return z; } return 0;
}
/**
 * k ayında (içinde bulunulan ay ya da sonrası) bekleyenler, gün sırasıyla:
 * {l: [{z, tur: "plan"|"kart"|"taksit"|"borc"|"iade"|"garanti"|"not", ad, alt, tutar, yon: "cikis"|"giris"|"", gecikti, topla, a, id, k}], cikacak, gelecek, odeme, hatirlatma, notTutar, odendi}
 * Ödenmiş olanlar listeye girmez (sayısı "odendi"). Geçen aydan kalanlar bu ayda gecikmiş olarak durur. Kart taksiti ekstreyle ödendiği için toplanmaz.
 */
function ayBekleyen(k, simdi) {
  simdi = simdi || Date.now(); const bu = ayAnahtar(simdi), l = []; if (k < bu) k = bu; let odendi = 0;
  const plan = (x, ay, gec) => l.push({z: x.vade, tur: "plan", ad: x.p.ad + (gec ? " (" + AYLAR[+ay.slice(5) - 1] + ")" : ""), tutar: x.tutar, yon: x.p.t === "gelir" ? "giris" : "cikis", gecikti: x.durum === "gecikti", topla: true,
    alt: (t => t ? t.sira + "/" + t.toplam + ". taksit" : x.p.t === "gelir" ? "Sabit gelir" : "Sabit ödeme")(x.p.tek ? null : planTaksit(x.p, ay)), a: "planduzenle", id: x.p.id});
  if (k === bu) for (const x of gecikenler(simdi)) plan(x, x.ay, true);
  for (const x of ayPlanlari(k, simdi)) if (x.durum === "odendi") odendi++; else plan(x, planAyi(x.p, k));
  const son = new Date(+k.slice(0, 4), +k.slice(5), 0, 12).getTime();
  for (const x of yaklasanlar(simdi, gFark(simdi, son))) if (x.tur !== "plan" && (ayAnahtar(x.vade) === k || (k === bu && x.gecikti)))
    l.push({z: x.vade, tur: x.tur, ad: x.ad, tutar: x.tutar, yon: x.yon, gecikti: x.gecikti, topla: x.toplamaGirer, alt: x.tur === "kart" ? "Son ödeme günü" + (x.tahmini ? " · şimdilik, artabilir" : "") : x.tur === "taksit" ? (x.toplamaGirer ? "Taksit" : "Kart taksiti · ekstreye yansır") : "Vade günü", a: x.tur === "borc" ? "borclar" : x.tur === "taksit" ? "taksitler" : "hesaplar", id: ""});
  for (const g of D.garanti || []) { const d = garantiDurumu(g, simdi), ek = (z, tur, alt) => { if (z && ayAnahtar(z) === k && !gunGecti(z, simdi)) l.push({z, tur, ad: g.ad, alt, tutar: 0, yon: "", a: "garantiac", id: g.id}); }; ek(d.iadeSon, "iade", "İade için son gün"); ek(d.bitis, "garanti", "Garantinin son günü"); }
  let notTutar = 0; for (const n of D.gunNot || []) { const z = gunNotGunu(n, k); if (!z || gunGecti(z, simdi)) continue; notTutar += n.tutar; l.push({z, tur: "not", ad: n.ad, alt: n.her ? "Önemli gün · her yıl" : "Önemli gün", tutar: n.tutar, yon: "", a: "gunnotac", id: n.id}); }
  l.sort((a, b) => a.z - b.z); const top = y => kurus(l.reduce((t, x) => t + (x.yon === y && x.topla ? x.tutar : 0), 0));
  return {k, l, cikacak: top("cikis"), gelecek: top("giris"), odeme: l.filter(x => x.yon === "cikis" && x.topla).length, hatirlatma: l.filter(x => !x.yon).length, notTutar: kurus(notTutar), odendi};
}
const BEKLEYEN_SIMGE = {plan: ["takvim", "#A07CF5"], kart: ["kart", "#EF5B6B"], taksit: ["sepet", "#EC5C9A"], borc: ["kisiler", "#5B8DEF"], iade: ["iade", "#F5A623"], garanti: ["kalkan", "#34C77B"], not: ["yildiz", "#F5A623"]};
const bekleyenYazi = r => [r.odeme ? `${r.odeme} ödeme, ${kisa(r.cikacak)}` : "", r.hatirlatma ? r.hatirlatma + " hatırlatma" : ""].filter(Boolean).join(" · ");

// ---------------------------------------------------------------- özet ekranı
/** Ayın ilk 5 günü tek satır; ayrıca önemli günün kendisinde ve bir gün önce. */
function bekliyorSeridi() {
  const n = gunNotYakin(), k = ayAnahtar(Date.now()); let h = "";
  if (n.length) h = `<div class="serit">${svg("yildiz")}<span data-a="ayabakis"><b>${e(n[0].n.ad)}</b>: ${n[0].kalan ? "yarın" : "bugün"}${n.length > 1 ? ` · ${n.length - 1} gün daha` : ""}</span><button class="dugme kucuk" data-a="gunnotgor">Tamam</button></div>`;
  if (new Date().getDate() > 5 || D.ayar.ayaBakis === k) return h; const r = ayBekleyen(k); if (!r.l.length) return h;
  return h + `<div class="serit">${svg("takvim")}<span data-a="ayabakis"><b>${AYLAR[+k.slice(5) - 1]} ayında seni bekleyenler</b><br>${bekleyenYazi(r) || r.l.length + " kayıt"}</span><button class="dugme kucuk" data-a="ayabakiskapat">Kapat</button></div>`;
}
function gunNotYakin(simdi) { return (D.gunNot || []).map(n => { const z = gunNotSonraki(n, simdi); return {n, z, kalan: z ? gFark(simdi || Date.now(), z) : 99}; }).filter(x => x.kalan <= 1 && x.n.gor !== tarihDeger(simdi || Date.now())).sort((a, b) => a.kalan - b.kalan); }

// ---------------------------------------------------------------- ekranlar
function ayaBakisSayfasi(k) {
  const bu = ayAnahtar(Date.now()), en = ayKaydir(bu, 12); k = k && k >= bu ? (k > en ? en : k) : bu; S.bakisAy = k; const r = ayBekleyen(k), gunler = {}; F = {tip: "ayabakis"};
  for (const x of r.l) (gunler[tarihDeger(x.z)] = gunler[tarihDeger(x.z)] || []).push(x);
  const dg = (a, yon) => `<button class="dugme kucuk" data-a="ayabakis" data-k="${a}">${yon < 0 ? "‹ " : ""}${AYLAR[+a.slice(5) - 1]}${yon > 0 ? " ›" : ""}</button>`, bosluk = '<span style="width:64px"></span>';
  const uzak = g => { const n = gFark(Date.now(), new Date(g + "T12:00").getTime()); return n < 0 ? -n + " gün geçti" : n === 0 ? "bugün" : n === 1 ? "yarın" : n + " gün sonra"; };
  const satir = x => { const s = BEKLEYEN_SIMGE[x.tur]; return `<div class="satir" data-a="${x.a}" data-id="${e(x.id)}">${mi(s[0], s[1])}<div class="orta"><b>${e(x.ad)}</b><small style="white-space:normal">${e(x.alt)}${x.gecikti ? ' · <span class="gider">gecikti</span>' : ""}</small></div><div class="sag ${x.yon === "giris" ? "gelir" : x.yon && x.topla ? "gider" : "solgun"}">${x.tutar ? (x.yon === "giris" ? "+" : x.yon ? "−" : "") + kisa(x.tutar) : ""}</div></div>`; };
  sayfaAc(baslik(k === bu ? "Bu ay seni ne bekliyor" : "Seni ne bekliyor") + `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">${k > bu ? dg(ayKaydir(k, -1), -1) : bosluk}<b>${ayAdi(k)}</b>${k < en ? dg(ayKaydir(k, 1), 1) : bosluk}</div>
    ${r.l.length ? `<div class="iki"><div class="kutu"><small>Çıkacak</small><b class="gider">${kisa(r.cikacak)}</b></div><div class="kutu"><small>Gelecek</small><b class="gelir">${kisa(r.gelecek)}</b></div></div>
      ${Object.keys(gunler).map(g => `<h2 style="margin-top:14px">${e(gunAyKisa(gunler[g][0].z))} <span class="solgun" style="font-weight:500;font-size:13px">${uzak(g)}</span></h2><div class="kart liste ayliste">${gunler[g].map(satir).join("")}</div>`).join("")}`
      : bos("takvim", `${r.odendi ? "Bu ayın sabit ödemeleri tamam, bekleyen başka bir şey yok." : "Bu ay için yazılmış bir şey yok."}<br>Sabit ödeme, vadeli borç, garanti ya da önemli bir gün ekleyince burada görünür.`)}
    <div class="dugmeler"><button class="dugme ana" data-a="gunnotyeni" style="flex:1">+ Önemli gün ekle</button>${(D.gunNot || []).length ? `<button class="dugme" data-a="gunnotlar" style="flex:1">Önemli günlerim (${D.gunNot.length})</button>` : ""}</div>
    ${r.l.length ? `<div class="not">Yalnız şimdiden belli olanlar; market, yakıt gibi harcamalar yok.${r.odendi ? ` Bu ayın ${r.odendi} sabit ödemesi tamam.` : ""}${r.notTutar ? ` Önemli günlere yazdığın ${kisa(r.notTutar)} toplama girmez.` : ""}${k > bu && D.hesaplar.some(h => h.tur === "kart") ? " Kart ekstresi, belli olan kadarıyla." : ""}</div>` : ""}`);
}
function gunNotSatiri(n) {
  const z = gunNotSonraki(n), s = z ? gFark(Date.now(), z) : -1, gun = new Date(z || n.tarih + "T12:00");
  return `<div class="satir ayliste" data-a="gunnotac" data-id="${e(n.id)}">${mi("yildiz", z ? "#F5A623" : "#8D99AE")}<div class="orta"><b>${e(n.ad)}</b><small style="white-space:normal">${gun.toLocaleDateString("tr-TR", {day: "numeric", month: "long", year: "numeric"})}${n.her ? " · her yıl" : ""} · ${s < 0 ? "geçti" : s === 0 ? "bugün" : s === 1 ? "yarın" : s + " gün sonra"}</small></div><div class="sag solgun">${n.tutar ? kisa(n.tutar) : ""}</div></div>`;
}
function gunNotlarSayfasi() {
  F = {tip: "gunnotlar"}; const l = (D.gunNot || []).slice().sort((a, b) => (gunNotSonraki(a) || 9e15) - (gunNotSonraki(b) || 9e15) || (a.tarih < b.tarih ? 1 : -1));
  sayfaAc(baslik("Önemli günler") + (l.length ? `<div class="kart liste">${l.map(gunNotSatiri).join("")}</div>` : bos("yildiz", "Doğum günü, yıl dönümü, araç muayenesi…<br>Yaz, ayı gelince önüne çıksın.")) + `<div class="dugmeler"><button class="dugme ana" data-a="gunnotyeni" style="flex:1">+ Önemli gün ekle</button></div>${onemliHaberSatiri()}<div class="not">Uygulamayı açtığında bir gün önce ve o gün özet ekranında görünür.${typeof Y.gunHaber === "function" ? "" : " Sabah bildirimi için Cüzdan 2.7 gerekir."}</div>`);
}
function gunNotFormu(n) {
  const k = S.bakisAy, bu = ayAnahtar(Date.now()); F = {tip: "gunnot", id: n ? n.id : ""};
  sayfaAc(baslik(n ? "Önemli günü düzenle" : "Önemli gün ekle") + `<label>Ne</label><input type="text" id="n_ad" maxlength="60" placeholder="örn. annemin doğum günü" value="${e(n ? n.ad : "")}">
    <label>Günü</label><input type="date" id="n_tarih" value="${n ? n.tarih : k && k > bu ? k + "-01" : tarihDeger(Date.now())}">
    <label>Yinelensin mi</label><select id="n_her"><option value="1"${!n || n.her ? " selected" : ""}>Her yıl</option><option value="0"${n && !n.her ? " selected" : ""}>Yalnız bu tarihte</option></select>
    <label>Ayıracağın para (isteğe bağlı)</label><input type="text" inputmode="decimal" id="n_tutar" placeholder="örn. hediye için 1.500" value="${n && n.tutar ? String(n.tutar).replace(".", ",") : ""}">
    <div class="dugmeler"><button class="dugme ana" data-a="gunnotkaydet" style="flex:1">Kaydet</button>${n ? '<button class="dugme tehlike" data-a="gunnotsil">Sil</button>' : ""}</div>`);
}
const gunNotDon = () => S.bakisListe ? gunNotlarSayfasi() : ayaBakisSayfasi(S.bakisAy);
/** Aramada: önemli günler. */
/** Telefonun sabah bildirimine giden paket: garanti/iade günleri ve önemli günler (bir gün önce, o gün sürer). */
const onemliHaberAcik = () => D.ayar.onemliHaber !== false;
function gunHaberPaketi(simdi) {
  simdi = simdi || Date.now(); const g = garantiPaketi(simdi), l = g ? JSON.parse(g).l : [];
  if (onemliHaberAcik()) for (const n of D.gunNot || []) { const z = gunNotSonraki(n, simdi); if (z && gFark(simdi, z) <= 120) l.push({a: n.id + ":gun:" + gunYazi(z), z: gunEkle(z, -1), s: z, b: "Önemli gün yaklaşıyor", m: n.ad + ": " + gunYazi(z) + (n.tutar ? " · " + para(n.tutar) : "")}); }
  return l.length ? JSON.stringify({l: l.sort((a, b) => a.z - b.z).slice(0, 80)}) : "";
}
const onemliHaberSatiri = () => typeof Y.gunHaber !== "function" ? "" : `<div class="serit" data-a="onemlihaber">${svg("zil")}<span><b>Sabah bildirimi: ${onemliHaberAcik() ? "açık" : "kapalı"}</b><br>${onemliHaberAcik() && yerel("bildirimVar") === false ? "Bildirim izni kapalı; izin vermek için iki kez dokun" : "Bir gün önce haber verir"}</span></div>`;
function gunNotArama(kelime) { const l = (D.gunNot || []).filter(n => { const m = aramaSade(n.ad); return kelime.every(k => m.includes(k)); }); return l.length ? `<h2>Önemli günler</h2><div class="kart liste">${l.slice(0, 5).map(gunNotSatiri).join("")}</div>` : ""; }

const EYLEM_BEKLIYOR = {
  ayabakis: d => { S.bakisListe = false; ayaBakisSayfasi(d && d.k); },
  ayabakiskapat: () => { const once = D.ayar.ayaBakis; D.ayar.ayaBakis = ayAnahtar(Date.now()); kaydet(); ciz(); tost("Daha'da “Bu ay seni ne bekliyor” diye durur.", "Geri al", () => { if (once) D.ayar.ayaBakis = once; else delete D.ayar.ayaBakis; kaydet(); ciz(); }); },
  gunnotgor: () => { const geri = durumAni(["gunNot"]); for (const x of gunNotYakin()) x.n.gor = tarihDeger(Date.now()); kaydet(); ciz(); aniTost("Tamam, bugün bir daha çıkmaz.", geri); },
  onemlihaber: () => { D.ayar.onemliHaber = !onemliHaberAcik(); if (D.ayar.onemliHaber) yerel("bildirimIzni"); simdiKaydet(); gunNotlarSayfasi(); tost(D.ayar.onemliHaber ? "Bir gün önce sabah bildirimi gelir." : "Bildirim kapatıldı; özet ekranında görünmeye devam eder."); },
  gunnotlar: () => { S.bakisListe = true; gunNotlarSayfasi(); }, gunnotyeni: () => gunNotFormu(null),
  gunnotac: d => { const n = (D.gunNot || []).find(x => x.id === d.id); if (n) { if (!F) S.bakisListe = true; gunNotFormu(n); } },
  gunnotkaydet: () => { const ad = $("#n_ad").value.trim(), tarih = $("#n_tarih").value, ham = $("#n_tutar").value.trim(), t = ham ? kurus(sayi(ham)) : 0; if (!ad) { $("#n_ad").focus(); return tost("Ne olduğunu yaz."); } if (!gunGecerli(tarih)) return tost("Gününü seç."); if (!(t >= 0)) return tost("Para sayı olmalı.");
    D.gunNot = D.gunNot || []; const v = {ad, tarih, her: $("#n_her").value === "1", tutar: t}; let n = F.id && D.gunNot.find(x => x.id === F.id); if (n) { Object.assign(n, v); delete n.gor; } else { D.gunNot.push(n = Object.assign({id: kimlik()}, v)); if (typeof Y.gunHaber === "function" && onemliHaberAcik() && yerel("bildirimVar") === false) yerel("bildirimIzni"); }
    kaydet(); ciz(); const z = gunNotSonraki(n); if (!S.bakisListe && z && ayAnahtar(z) <= ayKaydir(ayAnahtar(Date.now()), 12)) S.bakisAy = ayAnahtar(z); gunNotDon(); tost(z ? `Kaydedildi: ${gunYazi(z)}.` : "Kaydedildi. Bu tarih geçmiş."); },
  gunnotsil: () => { const n = (D.gunNot || []).find(x => x.id === F.id); if (!n) return; const geri = durumAni(["gunNot"]); D.gunNot = D.gunNot.filter(x => x !== n); kaydet(); ciz(); gunNotDon(); aniTost("Önemli gün silindi.", geri, gunNotDon); },
};
