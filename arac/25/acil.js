"use strict";
/* Yolda yardım: yolda kaldım, kaza oldu, uzun yol hazırlığı, yol notları, hava kararınca hatırlatma. Kayıtlar yalnız cihazda durur. */
const YARD = (function () {
  /** Güneşin doğuşu ve batışı (ms); kutup günü ya da gecesinde null. NOAA'nın yaklaşık hesabı, birkaç dakika şaşar. */
  function gunes(z, la, lo) {
    const g = Math.PI / 180, n = Math.floor(z / 864e5 + 2440587.5 - 2451545 + .0008 + lo / 360 + .5), j = n - lo / 360, M = (357.5291 + .98560028 * j) % 360, C = 1.9148 * Math.sin(M * g) + .02 * Math.sin(2 * M * g) + .0003 * Math.sin(3 * M * g), L = (M + C + 282.9372) % 360, o = 2451545 + j + .0053 * Math.sin(M * g) - .0069 * Math.sin(2 * L * g), d = Math.asin(Math.sin(L * g) * Math.sin(23.44 * g)), c = (Math.sin(-.833 * g) - Math.sin(la * g) * Math.sin(d)) / (Math.cos(la * g) * Math.cos(d));
    if (c > 1 || c < -1) return null; const w = Math.acos(c) / g / 360, ms = x => Math.round((x - 2440587.5) * 864e5); return { dog: ms(o - w), bat: ms(o + w) };
  }
  /** Gün batımından önce 5, sonra 30 dakika: "kararıyor". Yola karanlıkta çıkana ayrıca denmez. */
  const kararir = (z, la, lo) => { const s = gunes(z, la, lo); return !!s && z >= s.bat - 3e5 && z <= s.bat + 18e5; };
  /** "not al: soldaki tabela düşmüş" → sözün kendisi; not isteği değilse "". */
  const notSoz = t => { const m = /^(?:not al|yol notu(?: al| ekle)?|bunu not et|not et)[\s:,]+(.{2,200})$/i.exec(String(t).trim()); return m ? m[1].trim() : ""; };
  return { gunes, kararir, notSoz };
})();
if (typeof module !== "undefined") module.exports = YARD;

if (typeof IK !== "undefined") IK.uyari2 = "M12 2.500 1.500 21h21zm-1.100 6.500h2.200v6.500h-2.200zm0 8h2.200v2.200h-2.200z";
const KAZA = [["Güvenlik", ["Dörtlüleri yak, motoru durdur", "Yaralı var mı bak. Varsa hemen 112'yi ara, tehlike yoksa yerinden oynatma", "Reflektörü araçtan en az 30 metre geriye koy; hızlı yolda daha uzağa", "Yolun dışında, varsa bariyerin arkasında bekle"]], ["Kanıt", ["Araçları çekmeden önce geniş açıdan fotoğraf çek: konum, şerit çizgileri, tabela", "Hasarı ve iki plakayı yakından çek", "Karşı tarafın ruhsat, ehliyet ve trafik sigortası poliçesini çek", "Gören varsa adını ve numarasını iste", "Araç kamerası açıksa “Bu anı sakla” de"]], ["Tutanak", ["Yaralı yoksa ve anlaşıyorsanız kaza tespit tutanağını birlikte doldurup imzalayın", "Sigorta şirketini ara, dosya numarasını not al"]]];
const POLIS = "Yaralı varsa, sürücülerden biri ehliyetsizse ya da alkollü olduğundan şüpheleniyorsan, araçlardan birinin trafik sigortası yoksa, kamu aracı ya da başkasının malı zarar gördüyse veya anlaşamıyorsanız araçları oynatmadan 112'yi ara, tutanağı polis ya da jandarma tutar.";
const UZUN = [["Araç", ["Lastiklerin havası ve dişi, yedek lastik ya da tamir kiti", "Motor yağı, su ve cam suyu", "Farlar, stoplar, silecekler", "Yakıt ya da şarj", "Kışın: kış lastiği, zincir, antifriz"]], ["Belgeler", ["Ehliyet ve ruhsat", "Trafik sigortası ve muayene günü geçmemiş", "HGS bakiyesi"]], ["Yanına al", ["Reflektör, ilk yardım çantası, yangın söndürücü", "Su, atıştırmalık, battaniye", "Şarj kablosu, el feneri"]], ["Yola çıkarken", ["Yolun radarına ve havasına bak", "Varış saatini birine gönder", "İki saatte bir mola ver"]]];
const tikL = (l, k, s) => l.map((g, a) => `<section><h2 class="bs">${g[0]}</h2><div class="grp">${g[1].map((x, q) => { const id = a + "." + q; return `<label class="sat"><input type="checkbox" class="ytik" data-d="${k}" data-i="${id}" ${s.includes(id) ? "checked" : ""}><span>${kac(x)}</span></label>`; }).join("")}</div></section>`).join("");
const acSat = (a, i, b, n, v) => `<button class="sat" data-a="${a}" ${v ? `data-v="${kac(v)}"` : ""}>${ik(i)}<span><b>${b}</b>${n ? `<small>${n}</small>` : ""}</span></button>`;
const acilP = { ciz: () => `${ust("Yolda yardım")}<div class="iksut"><section><h2 class="bs">Ara</h2><div class="grp buyuk">${telVar() ? acSat("acara", "tel", "112 Acil", "Kaza, yangın, yaralanma. Arama ekranı açılır, ara'ya sen basarsın", "112") + acSat("acara", "tel", "159 Karayolları", "Yol açık mı, kar ve çalışma bilgisi", "159") : '<div class="sat"><span>Bu cihazdan arama yapılamıyor. Acil için telefonundan 112, yol bilgisi için 159.</span></div>'}</div>
  <h2 class="bs">Neredesin?</h2><div class="kart"><p id="t_acyer">${acYer()}</p><button class="iki genis" data-a="konumgon">Konumumu gönder</button><button class="iki genis" data-a="acoku">Yerimi sesli söyle</button></div></section>
  <section><h2 class="bs">En yakın</h2><div class="grp buyuk">${[["oto çekici", "Çekici"], ["lastikçi", "Lastikçi"], ["oto tamirci", "Tamirci"], ["benzin istasyonu", "Benzinlik"], ["hastane", "Hastane"]].map(x => acSat("yakin", "konum", x[1], "", x[0])).join("")}</div><h2 class="bs">Adım adım</h2><div class="grp buyuk">${acSat("kazaac", "tamam", "Kaza oldu", "Ne yapacağını sırayla gösterir")}${acSat("uzunac", "yol", "Uzun yol hazırlığı", "Çıkmadan bakılacaklar")}${acSat("ynotac", "kalem", "Yol notlarım", (K.ynot || []).length ? K.ynot.length + " not" : "“Not al, …” de, yeriyle saklansın")}</div></section></div>` };
function acYer() { if (!YER) return "Yerin henüz bilinmiyor. Konum açıksa birkaç saniye bekle."; const i = ilceYakin(YER.lat, YER.lon), t = Date.now() - (HAR.yz || 0) > 120000; return `${i ? `<b>${kac(i.il)}, ${kac(i.ad)}</b> çevresi<br>` : ""}${YER.lat.toFixed(5)}, ${YER.lon.toFixed(5)}${YER.dog > 0 ? ` (${Math.round(YER.dog)} m)` : ""}${t ? "<br>Son bilinen yer, şimdi farklı olabilir." : ""}`; }
const acSoz = () => { if (!YER) return "Yerin henüz bilinmiyor"; const i = ilceYakin(YER.lat, YER.lon), s = n => String(Math.abs(n).toFixed(5)).replace(".", " nokta "); return `${i ? i.il + " " + i.ad + " çevresindesin. " : ""}Enlem ${s(YER.lat)}, boylam ${s(YER.lon)}`; };
const kazaP = { ciz: () => ust("Kaza oldu") + (telVar() ? '<button class="ana genis" data-a="acara" data-v="112">112\'yi ara</button>' : '<p class="uyari">Acil durumda telefonundan 112\'yi ara.</p>') + `<div class="iksut">${tikL(KAZA, "kaztik", S.kazT || [])}</div><div class="kart"><h2>Polis ya da jandarma ne zaman gerekir?</h2><p>${POLIS}</p></div><div class="ikili"><button class="iki" data-a="konumgon">Konumumu gönder</button><button class="iki" data-a="yakin" data-v="oto çekici">Çekici bul</button></div><p class="not">Genel bilgidir. Emin olmadığında 112'ye ya da sigortana sor.</p>` };
const uzunP = { ciz: () => { const s = K.uzT || [], n = UZUN.reduce((t, g) => t + g[1].length, 0); return ust("Uzun yol hazırlığı") + `<p class="not">${s.length} / ${n} tamam</p><div class="iksut">${tikL(UZUN, "uztik", s)}</div>${s.length ? '<button class="iki genis" data-a="uzsil">İşaretleri kaldır</button>' : ""}`; } };
const ynotP = { ciz: () => ust("Yol notlarım", yuv("ynyaz", "arti", "Not ekle")) + ((K.ynot || []).length ? `<div class="grp">${K.ynot.map((x, i) => `<div class="sat"><span><b>${kac(x.t)}</b><small>${tarihYaz(x.z, true)} ${saatYaz(x.z)}${x.y ? ", " + kac(x.y) : ""}</small></span>${x.la != null ? yuv("yngit", "yon", "Oraya git", `data-v="${i}"`) : ""}${yuv("ynsil", "cop", "Sil", `data-v="${i}"`)}</div>`).join("")}</div>` : bos("kalem", "Henüz not yok", "Sürerken “Not al, dönüşte bu peynirciye uğra” de. Not, bulunduğun yerle birlikte burada durur.", '<button class="ana" data-a="ynyaz">Not yaz</button>')) };
function ynEkle(t) { const i = YER && ilceYakin(YER.lat, YER.lon), taze = YER && Date.now() - (HAR.yz || 0) < 120000; K.ynot = [Object.assign({ t: String(t).slice(0, 200), z: Date.now() }, taze ? { la: +YER.lat.toFixed(5), lo: +YER.lon.toFixed(5), y: i ? i.il + " " + i.ad : "" } : {})].concat(K.ynot || []).slice(0, 100); kay(); }
/** Bozuk ya da eski kayıt. */
function acilAc() { K.ynot = (K.ynot || []).filter(x => x && typeof x.t === "string" && x.z > 0 && (x.la == null || isFinite(x.la) && isFinite(x.lo))); K.uzT = (K.uzT || []).filter(x => typeof x === "string"); }
/** Sürerken hava kararınca bir kez. */
function kararTik(y) { const z = Date.now(); if (!D.acik || K.farH === false || !(HIZ > 15) || z - (S.farZ || 0) < 6e4) return; S.farZ = z; const g = gunAn(z); if (K.farG === g || !YARD.kararir(z, y.lat, y.lon)) return; K.farG = g; kay(); serit("Hava kararıyor, farlarını yak"); if (K.sesli !== false) yerel("soyle", "Hava kararıyor, farlarını yak"); }
const gunAn = z => { const d = new Date(z); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
function acilKomut(s, ham) {
  const n = YARD.notSoz(ham); if (n) { ynEkle(n); de("Not aldım"); return true; }
  if (/^(yolda (kaldim|kaldik)|yolda yardim|yardim lazim|imdat)/.test(s)) { sayfaAc("acil"); de(telVar() ? "Dörtlüleri yak, güvenli bir yere geç. Çekici, lastikçi ve aranacak numaralar ekranda." : "Dörtlüleri yak, güvenli bir yere geç. En yakın çekici ve lastikçi ekranda."); return true; }
  if (/^(kaza (yaptim|yaptik|oldu|gecirdim)|carptilar|bana carptilar|arabaya carptilar)/.test(s)) { sayfaAc("kaza"); de("Yaralı varsa hemen 112'yi ara. Yapılacaklar sırayla ekranda."); return true; }
  if (/^(uzun yol(a)? (hazirligi|cikiyorum|cikiyoruz|cikacagim|cikacagiz)|yola cikmadan ne)/.test(s)) { sayfaAc("uzunyol"); return true; }
  if (/^(yol )?notlarim(i)?( goster| ac)?$/.test(s)) { sayfaAc("yolnot"); return true; }
  if (/(koordinat|hangi il|hangi ilce)\S*/.test(s) && /(ne|soyle|neredeyim|nerdeyim|neredeyiz|nerdeyiz|hangi)/.test(s)) { de(acSoz()); return true; }
  if (/gunes (ne zaman|kacta) bat|hava (ne zaman|kacta) karar/.test(s)) { const g = YER && YARD.gunes(Date.now(), YER.lat, YER.lon); de(g ? "Güneş " + saatYaz(g.bat).replace(/[:.]/, " ") + " gibi batıyor" : "Yerini bilmeden söyleyemem"); return true; }
  return false;
}
const ACEY = {
  acilac() { sayfaAc("acil"); }, acara(d) { if (yerel("ac", "tel:" + d.v) !== true) serit("Arama ekranı açılamadı"); }, acoku() { yerel("soyle", acSoz()); }, kazaac() { S.kazT = []; sayfaAc("kaza"); }, uzunac() { sayfaAc("uzunyol"); }, ynotac() { sayfaAc("yolnot"); }, uzsil() { K.uzT = []; kay(); ciz(); },
  ynyaz() { pencere("ynot", `<h2>Yol notu</h2><form id="g_ynot">${alan("f_ynot", "Not", "", 'maxlength="200"')}<button class="ana genis">Kaydet</button></form>`); }, yngit(d) { const x = K.ynot[+d.v]; if (x) hedefSec({ ad: x.t.slice(0, 40), lat: x.la, lon: x.lo }); },
  ynsil(d) { const i = +d.v, x = K.ynot.splice(i, 1)[0]; kay(); ciz(); serit("Not silindi", "Geri al", () => { K.ynot.splice(i, 0, x); kay(); ciz(); }); }
};
const acTik = (l, x) => { l = l.filter(i => i !== x.dataset.i); return x.checked ? l.concat(x.dataset.i) : l; };
const ACDEG = { kaztik: x => { S.kazT = acTik(S.kazT || [], x); }, uztik: x => { K.uzT = acTik(K.uzT || [], x); kay(); ciz(); }, r_far: x => { K.farH = x.checked; kay(); } };
const ACGON = { g_ynot: () => { const t = deger("f_ynot").trim(); if (!t) return; pencereKapat(); ynEkle(t); ciz(); } };
