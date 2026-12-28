"use strict";
/* Fotoğraf Avı: "kırmızı bir şey" gibi ekransız avlar. Kayıt K.fotoav [{id: "fav…", g: görev no, z}] (resimler foto/ içinde, telefonda) ve K.bilgi.fotoav {yap: {görev no: gün}, sec: [şimdiki üç av]}.
   Köprüler var olanlar: foto, fotoAl, fotoSakla, fotoSil; yoksa yalnız "Buldum" işaretlenir.
   Görev kuralı (sina14 denetler): tırmanma, su kenarı, yol, ateş, kesici, priz yok; insan yüzü istenmez; hepsi evde ya da büyükle bulunur. FAV'da sıra değişmez, sona eklenir (numara kayıtta durur). */
KESIFLER.push({ id: "fotoav", grup: "plan", ad: "Fotoğraf Avı", alt: "Bul, istersen resmini çek", renk: "#D6F0E4", resim: `<path d="M10 30h20l8-12h24l8 12h20v52H10z" fill="#B99BE0" ${cizg}/><circle cx="50" cy="55" r="19" fill="#fff" ${cizg}/><circle cx="50" cy="55" r="10" fill="#6FC3E8" ${cizg}/><circle cx="80" cy="40" r="3" fill="#FFC83D" ${cizg}/>` });
NESNELER.push("fotoav"); Object.assign(VARSAYILAN, { fotoav: [] });
const FATUR = { r: ["Renk", "#FFD0CC"], s: ["Şekil", "#CFE0F8"], d: ["Doku", "#E3D8F5"], h: ["Harf ve sayı", "#FFE9A8"], b: ["Boy ve sayma", "#D6F0CF"], m: ["Merak", "#FFDDB8"], p: ["Doğa", "#C9EBD2"] };
const FAV = `r|Kırmızı bir şey
r|Mavi bir şey
r|Sapsarı bir şey
r|Yeşil bir oyuncak
r|Turuncu bir şey
r|Mor bir şey
r|Pembe bir şey
r|Kahverengi bir şey
r|Aynı anda üç rengi olan bir şey
r|Bembeyaz bir şey
r|Siyah beyaz çizgili bir şey
r|Takımının renginde bir şey
s|Üçgen bir şey
s|Yusyuvarlak bir şey
s|Kare bir şey
s|Dikdörtgen bir şey
s|Yıldız şeklinde bir şey
s|Kalp şeklinde bir şey
s|Silindir gibi bir şey
s|Küp gibi bir şey
s|Ortasında delik olan bir şey
s|Kıvrım kıvrım bir şey
s|İki yanı birbirinin aynı olan bir şey
s|Oval bir şey
d|Yumuşacık bir şey
d|Pütürlü bir şey
d|Kaygan bir şey
d|Tüylü bir oyuncak ya da kumaş
d|Tahtadan bir şey
d|Kâğıttan bir şey
d|İpten ya da yünden bir şey
d|Parlayan bir şey
d|Arkası görünen saydam bir şey
d|Esneyen bir şey
h|Adının ilk harfi
h|Üstünde 7 yazan bir şey
h|A’ya benzeyen bir eşya
h|O’ya benzeyen bir eşya
h|İçinde Ş geçen bir yazı
h|Üstünde bir tarih yazan şey
h|Sekiz harfli bir kelime
h|Yaşın kadar olan bir şey: say ve diz
b|Başparmağından küçük bir şey
b|Kolundan uzun bir şey
b|Beş tane aynı şey yan yana
b|Tüy kadar hafif bir şey
b|En kalın kitabın
b|Boyu bir karış olan bir şey
b|İkişer ikişer duran bir şey
b|İç içe giren iki şey
m|Yüze benzeyen bir eşya
m|Kendi gölgen
m|Bir şeyin aynadaki görüntüsü
m|Evdeki en eski eşya
m|Ses çıkaran bir şey
m|Düğmesi olan bir şey
m|Işığın duvara çizdiği bir desen
m|Kendi yaptığın bir şey
m|Kapağı olan bir şey
m|Başka bir ülkeden gelen bir şey
m|İçine bir şey konan bir şey
m|En sevdiğin oyuncak
p|Pencereden görünen bir bulut
p|Bir yaprağın damarları
p|Evdeki bir çiçek ya da bitki
p|Pencereden görünen bir ağaç
p|Bir meyvenin içindeki desen
p|Gökyüzünün şimdiki rengi
p|Bir kuş tüyü, taş ya da kozalak
p|Bir tohum ya da çekirdek`.split("\n").map((s, i) => ({ no: i, t: s[0], ad: s.slice(2) }));
const FAEN = 60, faB = () => { const b = nesB("fotoav"); if (!duzNesne(b.yap)) b.yap = {}; if (!Array.isArray(b.sec)) b.sec = []; return b; }, faSay = () => Object.keys(faB().yap).length, faKam = () => yerelVar("foto") && yerelVar("fotoAl") && yerelVar("fotoSakla");
GTEMIZ.push(() => { K.fotoav = K.fotoav.filter(x => typeof x.id === "string" && /^fav[a-z0-9]{1,20}$/.test(x.id) && Number.isFinite(x.z) && FAV[x.g]).slice(-FAEN); if (K.bilgi.fotoav == null) return; const b = faB(); for (const a in b.yap) if (!FAV[a] || !gunGec(b.yap[a])) delete b.yap[a]; b.sec = b.sec.filter(n => FAV[n]).slice(0, 3); });
/** Üç ayrı türden, önce yapılmamış avlar */
function faYeni() { const b = faB(), eski = b.sec, l = kar(FAV).filter(x => !eski.includes(x.no)).sort((x, y) => (b.yap[x.no] ? 1 : 0) - (b.yap[y.no] ? 1 : 0)), s = []; for (const x of l) if (s.length < 3 && !s.some(y => y.t === x.t)) s.push(x); b.sec = s.map(x => x.no); kaydet(); }
SAYFA.fotoav = { ciz: () => {
  const b = faB(), n = faSay(), kam = faKam(); if (b.sec.length < 3) faYeni(); return ust("Fotoğraf Avı", `<b>${n} / ${FAV.length}</b>`) + `<p class="not">Telefonu bırak, ara. Bulunca buraya dön. Dışarıdaysan yanında bir büyüğün olsun.</p>${b.sec.map(i => { const x = FAV[i], t = FATUR[x.t], y = b.yap[i]; return `<div class="fak" style="background:${t[1]}"><small>${t[0]}</small><h2>${kac(x.ad)}</h2>${y ? `<p><b>Buldun!</b> ${kac(gunAdi(y))}</p>` : ""}<div class="sira">${dgm("favbul", i, y ? "Bir daha buldum" : "Buldum!")}${kam ? dgm("favcek", i, "Resmini çek", "vur") : ""}</div></div>`; }).join("")}<button class="iki genis" data-a="favyeni">Başka üç av</button>${kam ? '<p class="not"><b>Eşyaları çek, insanları değil.</b> Resimler yalnız bu telefonda durur.</p>' : ""}${K.fotoav.length ? `<h2 class="bs">Koleksiyonum (${K.fotoav.length})</h2><div class="rsgal">${K.fotoav.slice().reverse().map(x => `<button data-a="favac" data-v="${x.id}" aria-label="${kac(FAV[x.g].ad)}"><img src="${fotoYol(x.id, x.z)}" alt="${kac(FAV[x.g].ad)}"></button>`).join("")}</div>` : ""}`; } };
function faBulundu(i, soz) { const b = faB(); b.yap[i] = bugun(); kaydet(); const y = gunYildiz("fotoav", 1); rozetBak(); if (typeof albumBak === "function") albumBak(); if (b.sec.every(n => b.yap[n] === bugun())) S.favtam = 1; ciz(); serit((soz || "Avcı gözü! Buldun.") + (y ? " 1 yıldız senin." : "")); }
Object.assign(EYLEM, {
  favyeni: () => { faYeni(); ciz(); $("#ekran").scrollTop = 0; }, favbul: d => faBulundu(Number(d.v)),
  favcek: d => { const i = Number(d.v); if (K.fotoav.length >= FAEN) { serit("Koleksiyonun dolu (" + FAEN + " resim). Önce birini sil."); return; } fotoIste("cek", r => { const id = "fav" + Date.now().toString(36); if (K.fotoav.length >= FAEN || !yerel("fotoSakla", id, kucultR(r, 520))) { serit("Resim saklanamadı"); return; } K.fotoav.push({ id, g: i, z: Date.now() }); faBulundu(i, "Koleksiyonuna eklendi!"); }); },
  favac: d => { const x = K.fotoav.find(y => y.id === d.v); if (x) pencere("fav", `<h2>${kac(FAV[x.g].ad)}</h2><img class="denf" src="${fotoYol(x.id, x.z)}" alt="Bu resim bu telefonda yok" style="max-height:50vh"><p class="not">${kac(tarihYaz(x.z, true))}</p><div class="cift"><button class="iki" data-a="favsil" data-v="${x.id}">Sil</button><button class="ana" data-a="kapat">Tamam</button></div>`); },
  favsil: d => sor("Resim silinsin mi?", "Sil", () => { yerel("fotoSil", d.v); K.fotoav = K.fotoav.filter(x => x.id !== d.v); kaydet(); ciz(); })
});
ROZET.push(["fotoav", "📷", "Avcı gözü", () => faSay() >= 15]);
