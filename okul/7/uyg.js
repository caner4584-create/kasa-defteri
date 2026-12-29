"use strict";
/* Okul Arkadaşım — çekirdek: kayıt, ana sayfa, ders programı, ödev, çanta, yıldız, profil.
   Oyunlar ve keşifler kendi dosyalarında durur, OYUNLAR / KESIFLER listesine bir kayıt ekler; sayfalar SAYFA'ya, düğmeler EYLEM'e yazılır. */
const ARAYUZ = 7;
const SAYFA = {}, OYUNLAR = [], KESIFLER = [], NESNELER = ["odev", "kitap", "gunluk", "tahmin", "cizim", "bolum", "odul", "iz", "mektup"];
const GUNAD = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"], GK = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const VARSAYILAN = {
  kur: 0, profil: { ad: "", foto: 0, takim: "", sac: 0, sinif: 3 }, ders: { g0: [], g1: [], g2: [], g3: [], g4: [], g5: [], g6: [] }, odev: [], canta: { her: ["Kalem kutusu", "Suluk", "Beslenme"], derse: {}, gun: "", tam: [] },
  yildiz: { var: 0, top: 0 }, iz: [], rozet: {}, odul: [], bilgi: { carpim: {}, oyna: {} }, anne: { sure: 0, uyku: false, ubas: "20:30", ubit: "07:00", kapali: [], ek: "" , ekdk: 0, moral: false, moralgun: "", aksam: true, aksaat: "19:00" }, kullan: { gun: "", sn: 0 }, gecmis: {},
  alarm: { acik: false, saat: "07:15", gun: [0, 1, 2, 3, 4], atla: [], ses: "" }, arkadas: { sev: {} }, il: {}, gez: {}, damga: {}, tarih: {}, hikaye: {}, aile: [], uye: [], mektup: [], tahmin: [], gunluk: [], kitap: [], kitaphedef: 10, cizim: [], bolum: [], ayar: { sesli: true, ince: 1.1, ses: "" }
};
const iki = n => (n < 10 ? "0" : "") + n;
const gunYaz = d => d.getFullYear() + "-" + iki(d.getMonth() + 1) + "-" + iki(d.getDate());
const gunCoz = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(Number(m[1]), m[2] - 1, Number(m[3]), 12) : null; };
const gunEkle = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
const bugun = () => gunYaz(new Date()), haftaGun = d => (d.getDay() + 6) % 7;
const gunFark = s => { const d = gunCoz(s); return d ? Math.round((d - gunCoz(bugun())) / GUN) : 0; };
const gunAdi = s => { const f = gunFark(s); return f === 0 ? "bugün" : f === 1 ? "yarın" : f === -1 ? "dün" : f > 1 && f < 7 ? GUNAD[haftaGun(gunCoz(s))] : tarihYaz(gunCoz(s)); };
const RESMI = ["01-01", "04-23", "05-01", "05-19", "07-15", "08-30", "10-29"];
const tatilMi = d => { const s = gunYaz(d); return RESMI.includes(s.slice(5)) || K.alarm.atla.some(a => Array.isArray(a) && s >= a[0] && s <= a[1]); };
const rast = n => Math.floor(Math.random() * n), kar = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = rast(i + 1), t = l[i]; l[i] = l[j]; l[j] = t; } return l; };
const cocuk = () => K.profil.ad || "Arkadaşım", takimim = () => TAKIM.find(t => t.id === K.profil.takim) || null;
/** Çocuk ya da büyükler kapattıysa menüde görünmez. */
const acikMi = id => !K.anne.kapali.includes(id);

// ---- kahraman: resim varsa yüzü, yoksa çizim ----
const SAC = ["#3B2A20", "#1D1B1A", "#8A5A2B", "#D9A441"];
const fotoYol = (ad, z) => "veri/foto/" + ad + "?z=" + z;
/** d: dolap önizlemesi için parça seçimi (resim çizilmez) */
function kahraman(ek, d) {
  const t = takimim(), a = t ? t.a : "#2B4BA8", b = t ? t.b : "#FFC83D", p = K.profil, D = typeof dolapKat === "function" ? dolapKat(ek, d) : { alt: "", kiy: "", on: "" }, y = p.foto && !d ? `<clipPath id="ky"><circle cx="50" cy="38" r="29"/></clipPath><image href="${fotoYol("kahraman", p.foto)}" x="21" y="9" width="58" height="58" clip-path="url(#ky)" preserveAspectRatio="xMidYMid slice"/><circle cx="50" cy="38" r="29" fill="none" stroke="#1D2540" stroke-width="3"/>`
    : `<circle cx="50" cy="40" r="26" fill="#F6CFA6" stroke="#1D2540" stroke-width="3"/><path d="M24 38C22 16 38 8 52 9c18 0 27 13 24 30-5-9-12-13-22-13-9 0-20 2-30 12z" fill="${SAC[p.sac] || SAC[0]}" stroke="#1D2540" stroke-width="3" stroke-linejoin="round"/><circle cx="41" cy="42" r="3" fill="#1D2540"/><circle cx="59" cy="42" r="3" fill="#1D2540"/><path d="M41 52q9 8 18 0" fill="none" stroke="#1D2540" stroke-width="3" stroke-linecap="round"/>`;
  return `<svg class="${ek || "kah"}" viewBox="0 0 100 112" role="img" aria-label="${kac(cocuk())}" style="fill:none">${D.alt}<path d="M16 111c0-26 12-40 34-40s34 14 34 40z" fill="${D.a || a}" stroke="#1D2540" stroke-width="3"/>${D.kiy || `<path d="M42 72h16v39H42z" fill="${b}"/>`}${y}${D.on}</svg>`;
}
const kahBuyuk = w => kahraman("kahb").replace('style="fill:none"', `style="fill:none;width:${w}px;height:${Math.round(w * 1.12)}px;margin:0 auto"`);
// ---- renkler takıma göre ----
function renkler() { const t = takimim(), k = document.documentElement.style; k.setProperty("--takim", t ? t.a : "#2B4BA8"); k.setProperty("--takim2", t ? t.b : "#FFC83D"); k.setProperty("--ana", t ? t.a : "#2B4BA8"); document.body.dataset.kur = K.kur ? 1 : 0; }

// ---- yıldız ve rozet ----
const oynaNo = id => K.bilgi.oyna[id] || 0;
const ROZET = [
  ["ilk", "⭐", "İlk yıldız", () => K.yildiz.top >= 1], ["y50", "🌟", "50 yıldız", () => K.yildiz.top >= 50], ["y200", "💫", "200 yıldız", () => K.yildiz.top >= 200],
  ["odev10", "📚", "10 ödev", () => (K.bilgi.odev || 0) >= 10], ["canta10", "🎒", "10 kez hazır çanta", () => (K.bilgi.canta || 0) >= 10], ["carpim", "🚀", "Çarpım ustası", () => bilinen() >= 60],
  ["kelime", "🔤", "Kelime avcısı", () => oynaNo("kelime") >= 5], ["saat", "🕐", "Saat ustası", () => oynaNo("saat") >= 5], ["bakkal", "🧺", "İyi bakkal", () => oynaNo("bakkal") >= 5], ["hafiza", "🧠", "Güçlü hafıza", () => oynaNo("hafiza") >= 5]
];
function rozetBak() { for (const r of ROZET) if (!K.rozet[r[0]]) { let v = false; try { v = r[3](); } catch (x) {} if (v) { K.rozet[r[0]] = bugun(); setTimeout(() => serit(r[1] + " Yeni rozet: " + r[2]), 500); } } }
function yildizVer(n, ne) { if (n > 0) { K.yildiz.var += n; K.yildiz.top += n; } K.iz.push({ g: bugun(), n, ne }); if (K.iz.length > 600) K.iz.splice(0, K.iz.length - 600); if (typeof IZDINLE !== "undefined") IZDINLE.forEach(f => f(ne)); rozetBak(); kaydet(); }
/** Çarpım tablosunda iyi bilinenler (2–10, 81 çift) */
const bilinen = () => Object.keys(K.bilgi.carpim).filter(k => (K.bilgi.carpim[k] || {}).k >= 3).length;

// ---- ana sayfa ----
/** Öğleden sonra ikiden sonra yarına bakılır. */
const hedefGun = () => { const s = new Date(); return s.getHours() < 14 ? s : gunEkle(s, 1); };
const dersleri = d => tatilMi(d) ? [] : K.ders["g" + haftaGun(d)] || [];
const programVar = () => GUNAD.some((x, i) => (K.ders["g" + i] || []).length);
function cantaListe(d) { const l = [], ekle = x => { if (x && !l.includes(x)) l.push(x); }, ds = dersleri(d); if (!ds.length) return l; ds.forEach(x => (K.canta.derse[x] || DCANTA[x] || []).forEach(ekle)); K.canta.her.forEach(ekle); K.odev.filter(o => !o.yap && o.gun === gunYaz(d)).forEach(o => ekle("Ödev: " + o.ders)); return l; }
const cantaTam = d => K.canta.gun === gunYaz(d) ? K.canta.tam : [];
const isKutu = (a, v, tam, ad, alt, ek) => `<button class="is ${tam ? "tam" : ""}" data-a="${a}" data-v="${kac(v)}" aria-pressed="${!!tam}"><i class="kutu">${ik("tamam")}</i><span><b>${kac(ad)}</b>${alt ? `<small class="${ek || ""}">${kac(alt)}</small>` : ""}</span></button>`;
const dersSatir = (x, i) => `<div class="ders"><i>${i + 1}</i><u style="background:${DRENK[x] || "#495057"}"></u>${kac(x)}</div>`;
const odevKutu = o => isKutu("odevtam", o.id, o.yap, o.ders + (o.ne ? ": " + o.ne : ""), o.yap ? "bitti" : gunFark(o.gun) < 0 ? "günü geçti: " + gunAdi(o.gun) : "teslim: " + gunAdi(o.gun), !o.yap && gunFark(o.gun) < 0 ? "gec" : "");
const odevSira = () => K.odev.filter(o => !o.yap).sort((a, b) => a.gun < b.gun ? -1 : 1);
function anaCiz() {
  const s = new Date(), h = s.getHours(), d = hedefGun(), yarin = gunYaz(d) !== bugun(), ds = dersleri(d), c = cantaListe(d), ct = cantaTam(d), od = odevSira(), g = GUNAD[haftaGun(d)];
  const selam = h < 6 ? "İyi geceler" : h < 11 ? "Günaydın" : h < 18 ? "Merhaba" : "İyi akşamlar";
  return `<div class="selam"><button data-a="sayfa" data-v="profil" aria-label="Profil">${kahraman()}</button><div><h1>${selam}${K.profil.ad ? ", " + kac(K.profil.ad) : ""}!</h1><small>${kac(tarihYaz(s) + " " + GUNAD[haftaGun(s)])}</small></div>${yuv("annegir", "ayar", "Anne Baba Köşesi")}</div>${guncelKart()}${typeof anneNotu === "function" ? anneNotu() : ""}
  <div class="bilgi"><button class="yild" data-a="sayfa" data-v="rozet">${ik("yildiz")}${K.yildiz.var}</button><button class="bag" data-a="sayfa" data-v="alarm">${K.alarm.acik ? "Alarm " + kac(K.alarm.saat) : "Alarm kur"}</button></div>
  ${typeof evSatir === "function" ? evSatir() : ""}
  <div class="anaiki">${notKart()}${typeof ttKart === "function" ? ttKart() : ""}${gorevKart()}${kavKart()}${tkKart()}
  <div class="kart"><div class="kbas"><h2>${yarin ? "Yarın" : "Bugün"}, ${g}</h2><button class="bag" data-a="sayfa" data-v="ders">Program</button></div>${ds.length ? ds.map(dersSatir).join("") : programVar() ? `<p class="not">${tatilMi(d) ? "Tatil! İyi eğlenceler." : "Bu gün ders yok."}</p>` : `<p class="not">Ders programın daha boş. Bir büyüğünle birlikte doldur.</p><button class="ana genis" data-a="sayfa" data-v="ders">Programı doldur</button>`}</div>
  <div class="kart"><div class="kbas"><h2>Ödevlerim</h2><button class="bag" data-a="odevekle">Ödev ekle</button></div>${od.length ? od.slice(0, 4).map(odevKutu).join("") + (od.length > 4 ? `<button class="bag tek" data-a="sayfa" data-v="odev">${od.length - 4} ödev daha</button>` : "") : `<p class="not">Bekleyen ödevin yok.</p>`}${K.odev.some(o => o.yap) ? `<button class="bag tek" data-a="sayfa" data-v="odev">Bitenler</button>` : ""}</div>
  ${c.length ? `<div class="kart"><div class="kbas"><h2>Çantam</h2><button class="bag" data-a="sayfa" data-v="canta">Düzenle</button></div>${c.every(x => ct.includes(x)) ? `<p class="not"><b>Çantan hazır!</b> ${yarin ? "Yarına rahat rahat uyuyabilirsin." : "İyi dersler."}</p>` : c.map(x => isKutu("cantatam", x, ct.includes(x), x)).join("")}</div>` : ""}</div>`;
}
// ---- ders programı ----
SAYFA.ders = { ciz: p => { const g = p.g == null ? Math.min(haftaGun(hedefGun()), 4) : p.g, l = K.ders["g" + g]; return ust("Ders programı") + cipler("dersgun", GK.map((x, i) => [i, x]), g, true) + `<div class="kart">${l.length ? l.map((x, i) => `<div class="ders"><i>${i + 1}</i><u style="background:${DRENK[x] || "#495057"}"></u><span style="flex:1">${kac(x)}</span>${yuv("derssil", "kapat", x + " dersini sil", `data-v="${i}"`)}</div>`).join("") : '<p class="not">Aşağıdan derslere sırayla dokun.</p>'}</div><h2 class="bs">Ders ekle</h2><div class="cip">${DERSLER.map(x => `<button data-a="dersekle" data-v="${kac(x)}">${kac(x)}</button>`).join("")}<button data-a="dersbaska">Başka…</button></div>${l.length ? `<button class="iki genis" data-a="derskopya">Bu günü başka güne kopyala</button>` : ""}`; } };
const dersG = () => { const p = ustSayfa().p; return p.g == null ? Math.min(haftaGun(hedefGun()), 4) : p.g; };
function dersDegisti() { kaydet(); if (typeof aksamKur === "function") aksamKur(); ciz(); }
// ---- ödev ----
SAYFA.odev = { ciz: () => { const b = K.odev.filter(o => o.yap).sort((x, y) => y.yap - x.yap), od = odevSira(); return ust("Ödevlerim") + `<button class="ana genis" data-a="odevekle">${ik("arti")}Ödev ekle</button><div class="kart">${od.length ? od.map(o => `<div style="display:flex">${odevKutu(o)}${yuv("odevduz", "kalem", "Düzenle", `data-v="${o.id}"`)}${yuv("odevsil", "cop", "Sil", `data-v="${o.id}"`)}</div>`).join("") : '<p class="not">Bekleyen ödevin yok.</p>'}</div>${b.length ? `<h2 class="bs">Bitenler</h2><div class="kart">${b.slice(0, 30).map(odevKutu).join("")}</div>` : ""}`; } };
function odevPencere() { const d = hedefGun(), y = K.ders["g" + haftaGun(new Date())] || [], ds = (y.length ? y.concat(DERSLER) : DERSLER).filter((x, i, l) => l.indexOf(x) === i); S.od = { ders: ds[0], gun: gunYaz(gunEkle(new Date(), 1)) }; void d; odevCizP(ds); }
DEGIS.o_gun = e => { if (S.od && gunCoz(e.value) && e.value >= bugun()) { S.od.gun = e.value; odevCizP(); } else serit("Bugünden sonraki bir gün seç"); };
function odevCizP(ds) { S.ods = ds || S.ods; const ne = document.getElementById("o_ne") ? deger("o_ne") : S.od.ne || ""; pencere("odev", `<h2>${S.od.id ? "Ödevi düzenle" : "Yeni ödev"}</h2>${cipler("odders", S.ods.map(x => [x, x]), S.od.ders)}${alan("o_ne", "Ne yapacaksın?", ne, 'maxlength="120" placeholder="Örneğin sayfa 42"')}<div class="cip">${[1, 2, 3, 4, 5, 6, 7].map(n => gunYaz(gunEkle(new Date(), n))).map(g => `<button data-a="odgun" data-v="${g}" class="${g === S.od.gun ? "sec" : ""}">${kac(gunFark(g) === 7 ? "haftaya " + GK[haftaGun(gunCoz(g))] : gunAdi(g))}</button>`).join("")}</div>${alan("o_gun", "Başka gün", S.od.gun, 'type="date"')}<button class="ana genis" data-a="odkaydet">Kaydet</button>`); }
// ---- çanta ----
SAYFA.canta = { ciz: () => { const d = hedefGun(), c = cantaListe(d), ct = cantaTam(d), ds = Array.from(new Set([].concat(...GUNAD.map((x, i) => K.ders["g" + i])))); return ust("Çantam") + `<div class="kart"><h2>${GUNAD[haftaGun(d)]} için</h2>${c.length ? c.map(x => isKutu("cantatam", x, ct.includes(x), x)).join("") : '<p class="not">Bu gün ders yok, çantan dinleniyor.</p>'}</div><h2 class="bs">Her gün</h2>${esyalar("", K.canta.her)}${ds.map(x => `<h2 class="bs">${kac(x)}</h2>${esyalar(x, K.canta.derse[x] || DCANTA[x] || [])}`).join("")}`; } };
const esyalar = (ders, l) => `<div class="cip">${l.map(x => `<button data-a="esyasil" data-d="${kac(ders)}" data-v="${kac(x)}">${kac(x)} ✕</button>`).join("")}<button data-a="esyaekle" data-d="${kac(ders)}">+ Ekle</button></div>`;
const esyaL = d => { if (!d) return K.canta.her; if (!K.canta.derse[d]) K.canta.derse[d] = (DCANTA[d] || []).slice(); return K.canta.derse[d]; };
// ---- yıldız, rozet, ödül ----
SAYFA.rozet = { ciz: () => ust("Yıldızlarım") + `<div class="sonuc"><div class="uyil">${ik("yildiz").replace("<svg", '<svg class="var"')}</div><h2>${K.yildiz.var} yıldızın var</h2><p class="not">Bugüne kadar ${K.yildiz.top} yıldız topladın.</p></div><button class="ana genis" data-a="sayfa" data-v="kavanoz">Ödül Kavanozum</button><h2 class="bs">Ödüller</h2><div class="grp">${K.odul.length ? K.odul.map(o => { const y = K.yildiz.var >= o.f; return `<button class="sat" data-a="odulal" data-v="${o.id}" ${y ? "" : "disabled"}><span><b>${kac(o.ad)}</b><small>${o.f} yıldız${o.ist ? " · büyüğün onaylayacak" : y ? "" : " · " + (o.f - K.yildiz.var) + " yıldız kaldı"}</small></span>${ik(o.ist ? "tamam" : "kalp")}</button>`; }).join("") : '<p class="not" style="padding:14px 0">Ödülleri bir büyüğün Anne Baba Köşesi\'nden ekler.</p>'}</div><h2 class="bs">Rozetler</h2><div class="rz">${ROZET.map(r => `<div class="${K.rozet[r[0]] ? "var" : ""}"><em>${r[1]}</em>${kac(r[2])}</div>`).join("")}</div>` };
// ---- profil ----
SAYFA.profil = { ciz: () => ust("Benim sayfam") + `<div class="sonuc">${kahBuyuk(170)}</div><div class="cift"><button class="iki" data-a="fotocek" data-n="cek">Resmimi çek</button><button class="iki" data-a="fotocek" data-n="sec">Resim seç</button></div>${K.profil.foto ? '<button class="bag tek" data-a="fotosil">Resmi kaldır</button>' : `<div class="cip">${SAC.map((x, i) => `<button data-a="sac" data-v="${i}" class="${K.profil.sac === i ? "sec" : ""}" aria-label="Saç rengi ${i + 1}"><i style="display:inline-block;width:24px;height:24px;border-radius:50%;background:${x};vertical-align:middle"></i></button>`).join("")}</div>`}${alan("p_ad", "Adım", K.profil.ad, 'maxlength="20"')}${acikMi("dolap") ? `<button class="iki genis" data-a="oyunac" data-v="dolap">Kahraman Dolabım</button>` : ""}<h2 class="bs">Takımım</h2>${takimSec("takimsec")}<p class="dip">Adın ve resmin yalnız bu telefonda durur.</p>` };
const takimSec = a => `<div class="cip">${TAKIM.map(t => `<button data-a="${a}" data-v="${t.id}" class="${K.profil.takim === t.id ? "sec" : ""}"><i style="display:inline-block;width:18px;height:18px;border-radius:5px;border:2px solid #1D2540;background:linear-gradient(90deg,${t.a} 50%,${t.b} 50%);vertical-align:-3px;margin-right:8px"></i>${kac(t.ad)}</button>`).join("")}<button data-a="${a}" data-v="" class="${K.profil.takim ? "" : "sec"}">Takım tutmuyorum</button></div>`;
// ---- fotoğraf: çek/seç → kes → sakla ----
let FOTO = null;
/** is(resim) seçilen fotoğrafla çağrılır; vazgeçilirse çağrılmaz. */
function fotoIste(ne, is) { FOTO = is; if (!yerelVar("foto")) { serit("Kamera açılamadı"); return; } yerel("foto", ne); }
window.fotoGeldi = () => { const v = yerel("fotoAl"), f = FOTO; if (!v) { if (v === "") serit("Resim açılamadı"); return; } FOTO = null; if (!f) return; const r = new Image(); r.onload = () => f(r); r.onerror = () => serit("Resim açılamadı"); r.src = v; };
window.fotoYok = h => { FOTO = null; if (h) serit("Kamera açılamadı"); };
function yuzKes(r, is) {
  S.kes = { r, b: 1, x: 0, y: -.08, is }; pencere("kes", `<h2>Yüzünü yuvarlağa getir</h2><canvas id="kesk" width="600" height="600" style="width:260px;height:260px;display:block;margin:10px auto;border-radius:50%;border:3px solid var(--murek);touch-action:none"></canvas><p class="not">Parmağınla kaydır, çubukla büyüt.</p><input type="range" id="kesb" min="1" max="4" step=".05" value="1" style="width:100%;height:44px" aria-label="Büyüt"><button class="ana genis" data-a="kestamam">Tamam</button>`);
  kesCiz(); const c = $("#kesk"); let s = null; c.onpointerdown = e => { s = [e.clientX, e.clientY]; try { c.setPointerCapture(e.pointerId); } catch (x) {} }; c.onpointermove = e => { if (!s) return; S.kes.x += (e.clientX - s[0]) / 260; S.kes.y += (e.clientY - s[1]) / 260; s = [e.clientX, e.clientY]; kesCiz(); }; c.onpointerup = c.onpointercancel = () => { s = null; };
}
function kesCiz() { const k = S.kes, c = $("#kesk"); if (!c) return; const g = c.getContext("2d"), o = 600 / Math.min(k.r.width, k.r.height) * k.b, w = k.r.width * o, h = k.r.height * o, sx = (w - 600) / 1200, sy = (h - 600) / 1200; k.x = Math.max(-sx, Math.min(sx, k.x)); k.y = Math.max(-sy, Math.min(sy, k.y)); g.fillStyle = "#fff"; g.fillRect(0, 0, 600, 600); g.drawImage(k.r, (600 - w) / 2 + k.x * 600, (600 - h) / 2 + k.y * 600, w, h); }
GIRDI.kesb = x => { S.kes.b = Number(x.value); kesCiz(); };
GIRDI.p_ad = x => { K.profil.ad = x.value.trim().slice(0, 20); kaydet(); };

Object.assign(EYLEM, {
  dersgun: d => { ustSayfa().p.g = Number(d.v); ciz(); }, dersekle: d => { const l = K.ders["g" + dersG()]; if (l.length >= 10) { serit("Bir güne en çok 10 ders"); return; } l.push(d.v); dersDegisti(); }, derssil: d => { K.ders["g" + dersG()].splice(Number(d.v), 1); dersDegisti(); },
  dersbaska: () => pencere("dersb", `<h2>Ders ekle</h2><form id="f_ders">${alan("d_ad", "Dersin adı", "", 'maxlength="30"')}<button class="ana genis">Ekle</button></form>`),
  derskopya: () => pencere("dersk", `<h2>${GUNAD[dersG()]} gününü kopyala</h2><p class="not">Seçtiğin günün dersleri değişir.</p><div class="cip">${GUNAD.map((x, i) => i === dersG() ? "" : `<button data-a="derskop" data-v="${i}">${x}</button>`).join("")}</div>`), derskop: d => { K.ders["g" + d.v] = K.ders["g" + dersG()].slice(); ustSayfa().p.g = Number(d.v); pencereKapat(); dersDegisti(); },
  odevekle: () => odevPencere(), odevduz: d => { const o = K.odev.find(x => x.id === d.v); if (!o) return; S.od = { id: o.id, ders: o.ders, gun: o.gun, ne: o.ne }; odevCizP([o.ders].concat(DERSLER).filter((x, i, l) => l.indexOf(x) === i)); }, odders: d => { S.od.ders = d.v; odevCizP(); }, odgun: d => { S.od.gun = d.v; odevCizP(); }, odkaydet: () => { const og = K.odev.find(x => x.id === S.od.id); if (og) { og.ders = S.od.ders; og.ne = deger("o_ne").trim(); og.gun = S.od.gun; } else K.odev.push({ id: Date.now().toString(36) + rast(99), ders: S.od.ders, ne: deger("o_ne").trim(), gun: S.od.gun, yap: 0 }); if (K.odev.length > 300) K.odev = K.odev.filter(o => !o.yap).concat(K.odev.filter(o => o.yap).slice(-100)); pencereKapat(); kaydet(); ciz(); },
  odevtam: d => { const o = K.odev.find(x => x.id === d.v); if (!o) return; o.yap = o.yap ? 0 : Date.now(); if (o.yap && !o.al) { o.al = 1; K.bilgi.odev = (K.bilgi.odev || 0) + 1; yildizVer(2, "odev"); serit("Aferin! 2 yıldız kazandın."); } S.seritKal = true; kaydet(); ciz(); }, odevsil: d => sor("Ödev silinsin mi?", "Sil", () => { const i = K.odev.findIndex(x => x.id === d.v), o = K.odev[i]; if (!o) return; K.odev.splice(i, 1); S.seritKal = true; kaydet(); ciz(); serit("Ödev silindi", "Geri al", () => { K.odev.splice(i, 0, o); kaydet(); ciz(); }); }),
  cantatam: d => { const g = gunYaz(hedefGun()); if (K.canta.gun !== g) { K.canta.gun = g; K.canta.tam = []; } const t = K.canta.tam, i = t.indexOf(d.v); if (i < 0) t.push(d.v); else t.splice(i, 1); if (cantaListe(hedefGun()).every(x => t.includes(x)) && K.canta.al !== g) { K.canta.al = g; K.bilgi.canta = (K.bilgi.canta || 0) + 1; yildizVer(1, "canta"); serit("Çantan hazır! 1 yıldız kazandın."); S.seritKal = true; } kaydet(); ciz(); },
  esyasil: d => { const l = esyaL(d.d), i = l.indexOf(d.v); if (i >= 0) l.splice(i, 1); kaydet(); ciz(); }, esyaekle: d => { S.esd = d.d; pencere("esya", `<h2>${kac(d.d || "Her gün")} için eşya</h2><form id="f_esya">${alan("e_ad", "Ne götüreceksin?", "", 'maxlength="40"')}<button class="ana genis">Ekle</button></form>`); },
  odulal: d => { const o = K.odul.find(x => x.id === d.v); if (!o || o.ist) return; sor(o.ad + " istensin mi?", "İste", () => { o.ist = 1; kaydet(); ciz(); serit("Bir büyüğün onaylayınca ödül senin."); }, o.f + " yıldızın kullanılacak."); },
  fotocek: d => fotoIste(d.n, r => yuzKes(r, v => { if (yerel("fotoSakla", "kahraman", v)) { K.profil.foto = Date.now(); kaydet(); ciz(); } else serit("Resim saklanamadı"); })), kestamam: () => { const v = $("#kesk").toDataURL("image/jpeg", .88), f = S.kes.is; S.kes = null; pencereKapat(); f(v); },
  fotosil: () => sor("Resmin kaldırılsın mı?", "Kaldır", () => { yerel("fotoSil", "kahraman"); K.profil.foto = 0; kaydet(); ciz(); }), sac: d => { K.profil.sac = Number(d.v); kaydet(); ciz(); }, takimsec: d => { K.profil.takim = d.v; renkler(); kaydet(); ciz(); },
  kurileri: () => { const ad = deger("k_ad").trim(); if (S.kurad !== 1) { if (ad) K.profil.ad = ad.slice(0, 20); S.kurad = 1; } else { K.kur = 1; S.kurad = 0; S.yol = []; renkler(); } kaydet(); ciz(); }
});
GONDER.f_ders = () => { const v = deger("d_ad").trim(); if (v) { K.ders["g" + dersG()].push(v); pencereKapat(); dersDegisti(); } };
GONDER.f_esya = () => { const v = deger("e_ad").trim(); if (v) { const l = esyaL(S.esd); if (!l.includes(v)) l.push(v); pencereKapat(); kaydet(); ciz(); } };
// ---- ilk açılış ----
const kurCiz = () => S.kurad !== 1 ? `<div class="sonuc" style="padding-top:36px">${kahBuyuk(190)}<h2>Merhaba! Ben senin okul arkadaşınım.</h2><p class="not">Senin adın ne?</p></div>${alan("k_ad", "Adım", K.profil.ad, 'maxlength="20"')}<div class="cift"><button class="iki" data-a="fotocek" data-n="cek">Resmimi çek</button><button class="iki" data-a="fotocek" data-n="sec">Resim seç</button></div><p class="not">Resmin oyunların kahramanı olur. İstemezsen boş geç. Adın ve resmin bu telefondan çıkmaz.</p><button class="ana genis" data-a="kurileri">İleri</button>` : `<div class="sonuc">${kahBuyuk(150)}<h2>Hangi takımı tutuyorsun${K.profil.ad ? ", " + kac(K.profil.ad) : ""}?</h2></div>${takimSec("takimsec")}<button class="ana genis" data-a="kurileri">Başlayalım!</button>`;
