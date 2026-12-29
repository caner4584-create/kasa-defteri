"use strict";
/* Arayüz 13'ün ekleri: sürüş özeti, istatistik, son gidilenler, varış saati gönderme, yeni sesli komutlar, yarım kalan yolu kurtarma. */

// ---- istatistik (yalnız hesap; node ile sınanır) -------------------------------------------------------------------
/** [b, s) arasında başlayan yolların toplamı. Puan yol uzunluğuna göre tartılır. */
function yolOzet(l, b, s) {
  const y = l.filter(x => x.b >= b && x.b < s), p = y.filter(x => x.p != null && x.km > 0), km = y.reduce((t, x) => t + (x.km || 0), 0), sn = y.reduce((t, x) => t + (x.sn || 0), 0), pk = p.reduce((t, x) => t + x.km, 0);
  return { n: y.length, km, sn, ort: sn > 60 ? km / sn * 3600 : 0, en: y.reduce((t, x) => Math.max(t, x.en || 0), 0), f: y.reduce((t, x) => t + (x.f || 0), 0), p: pk >= 1 ? Math.round(p.reduce((t, x) => t + x.p * x.km, 0) / pk) : null };
}
const gunKay = (z, n) => { const d = new Date(z); d.setDate(d.getDate() + n); return d.getTime(); };
/** Haftanın pazartesi 00:00'ı. */
const haftaBasi = z => { const d = new Date(z); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); };
function istHesap(l, z) {
  const hb = haftaBasi(z), d = new Date(z), ay = n => new Date(d.getFullYear(), d.getMonth() + n, 1).getTime(), hafta = [], aylar = [];
  for (let i = 7; i >= 0; i--) { const b = gunKay(hb, -7 * i); hafta.push({ b, km: yolOzet(l, b, gunKay(b, 7)).km }); }
  for (let i = 5; i >= 0; i--) aylar.push({ b: ay(-i), km: yolOzet(l, ay(-i), ay(1 - i)).km });
  return { donem: [["Bu hafta", yolOzet(l, hb, gunKay(hb, 7))], ["Geçen hafta", yolOzet(l, gunKay(hb, -7), hb)], ["Bu ay", yolOzet(l, ay(0), ay(1))], ["Geçen ay", yolOzet(l, ay(-1), ay(0))], ["Bu yıl", yolOzet(l, new Date(d.getFullYear(), 0, 1).getTime(), new Date(d.getFullYear() + 1, 0, 1).getTime())]], hafta, aylar };
}
/** Varış tahmini (dakika): kuş uçuşu yolun 1,35 katı; kısa yolda şehir içi (28), uzadıkça şehirler arası hıza (80 km/sa) kesintisiz yaklaşır,
    böylece uzak yer hiçbir zaman yakındakinden kısa çıkmaz. Yol tarifi değildir, kaba bir tahmindir. */
function varisDk(km) { const yol = Math.max(0, km) * 1.35, hiz = yol <= 5 ? 28 : yol <= 30 ? 28 + (yol - 5) * .88 : yol <= 120 ? 50 + (yol - 30) / 3 : 80; return Math.max(1, Math.round(yol / hiz * 60)); }
/** Sesle söylenen yakındaki yer: aranacak söz, yoksa "". */
function yakinSoz(s) {
  const m = /^(?:en yakin |yakin(?:da|daki|imdaki)? |bana |bir )*(benzin\S*|akaryakit\S*|petrol\S*|yakit istasyon\S*|otopark\S*|sarj\S*|dinlenme\S*|mola yeri\S*|lastikci\S*|oto yikama\S*|yikama\S*|tamirci\S*|oto sanayi\S*|sanayi\S*|market\S*|bakkal\S*|atm\S*|bankamatik\S*|lokanta\S*|restoran\S*|yemek yeri\S*|cami\S*|tuvalet\S*|otel\S*)(?: istasyon\S*| tesis\S*| yeri\S*)?(?: (?:nerede|nerde|bul|ara|goster|var mi|git|gidelim|gotur|lazim|ariyorum))*$/.exec(s); if (!m) return "";
  const k = m[1]; return /^(benzin|akaryakit|petrol|yakit)/.test(k) ? "benzin istasyonu" : /^otopark/.test(k) ? "otopark" : /^sarj/.test(k) ? "elektrikli araç şarj istasyonu" : /^(dinlenme|mola)/.test(k) ? "dinlenme tesisi" : /^lastik/.test(k) ? "lastikçi" : /yikama/.test(k) ? "oto yıkama" : /^(tamirci|oto sanayi|sanayi)/.test(k) ? "oto tamirci" : /^(market|bakkal)/.test(k) ? "market" : /^(atm|bankamatik)/.test(k) ? "ATM" : /^(lokanta|restoran|yemek)/.test(k) ? "lokanta" : /^cami/.test(k) ? "cami" : /^tuvalet/.test(k) ? "tuvalet" : "otel";
}
/** Yolun toplam süresi ve hareketsiz geçen süresi (saniye). Durmanın nedeni bilinmez: ışık, trafik ve mola birliktedir. */
function yolSure(y) { const t = Math.max(y.sn || 0, Math.round(((y.s || 0) - (y.b || 0)) / 1000)); return { t, d: t - (y.sn || 0) }; }
/** Yollarda arama: bütün sözcükler nereden, nereye ya da tarihte geçmeli. "5" yalnız 5'i bulur, 15'i bulmaz. ad: yer noktasından ad, sd: sadeleştirme. En yeni önce. */
function yolBul(l, q, ad, sd) {
  const w = sd(q).split(/[^a-z0-9]+/).filter(Boolean); if (!w.length) return [];
  return l.filter(y => { const m = sd(ad(y.a) + " " + ad(y.z) + " " + new Date(y.b).toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })).split(/[^a-z0-9]+/); return w.every(x => m.some(k => /^\d+$/.test(x) ? k === x : k.startsWith(x))); }).sort((a, b) => b.b - a.b);
}
if (typeof module !== "undefined") module.exports = { yolSure, yolBul, yolOzet, istHesap, haftaBasi, varisDk, yakinSoz };

// ---- sürüş özeti ---------------------------------------------------------------------------------------------------------
const yolOrt = y => y.sn > 30 ? Math.round(y.km / y.sn * 3600) : 0;
const durSoz = y => { const d = yolSure(y).d; return d >= 60 ? sure(d) : "Yok"; }, durNot = y => yolSure(y).d >= 60 ? "Duruş; ışık, trafik ve molanın toplamıdır. " : "";
const yolMetni = y => `${tarihYaz(y.b, true)} sürüşüm: ${kmy(y.km)}, ${sure(yolSure(y).t)}${yolSure(y).d >= 60 ? " (" + sure(yolSure(y).d) + " duruş)" : ""}, ortalama ${yolOrt(y)} km/sa` + (y.p != null && y.km >= 3 ? `, sürüş puanım ${y.p}` : "") + ". (Tatlı Araç)";
function ozetAc(y) {
  S.oz = y; const f = yakit(y.km);
  pencere("ozet", `<h2>Sürüş bitti</h2><p class="not">${tarihYaz(y.b, true)}, ${saatYaz(y.b)}–${saatYaz(y.s)}</p><div class="yozet" style="--kart:var(--zemin)"><div><small>Yol</small><b>${kmy(y.km)}</b></div><div><small>Toplam süre</small><b>${sure(yolSure(y).t)}</b></div><div><small>Duruş</small><b>${durSoz(y)}</b></div><div><small>Hareket</small><b>${sure(y.sn)}</b></div><div><small>Ortalama</small><b>${yolOrt(y)}</b><small>km/sa</small></div><div><small>En yüksek</small><b>${y.en || 0}</b><small>km/sa</small></div><div><small>Puan</small><b>${y.p != null && y.km >= 3 ? y.p : "–"}</b></div><div><small>Yakıt</small><b>${f ? para(Math.round(f)) : "–"}</b></div></div><p class="not">${y.p != null && y.km >= 3 ? PR(y.p) + ". " : ""}${y.f ? y.f + " sert fren. " : ""}${y.as > 5 ? "Hız sınırının üstünde " + (y.as < 60 ? y.as + " saniye" : sure(y.as)) + ". " : ""}${durNot(y)}${f ? "" : "Yakıt giderini görmek için Yollar sayfasında tüketimi yaz. "}${PARK && PARK.z >= y.s - 6e4 ? "Park yerin kaydedildi." : ""}</p><div class="cift"><button class="iki" data-a="ozetpay">${ik("paylas")}Paylaş</button><button class="ana" data-a="kapat">Tamam</button></div>`);
}

// ---- yolculuk geçmişinde arama -------------------------------------------------------------------------------------------
/** Yol satırları, gün başlıklarıyla. Satırdaki sıra S.yl dizinidir. */
function yolListeH(l, yil) { let g = ""; return l.map((y, i) => { const t = new Date(y.b).toLocaleDateString("tr-TR", Object.assign({ weekday: "long", day: "numeric", month: "long" }, yil ? { year: "numeric" } : {})), h = t !== g ? `${g ? "</div>" : ""}<h2 class="bs">${t}</h2><div class="grp">` : ""; g = t; const a = yerAd(y.a), z = yerAd(y.z); return h + satir("yolac", "", a && z ? a === z ? a + " içinde" : a + " → " + z : kmy(y.km) + " yol", saatYaz(y.b) + "–" + saatYaz(y.s) + (a && z ? " · " + kmy(y.km) : "") + " · " + sure(y.sn), `data-v="${i}"`); }).join("") + (l.length ? "</div>" : ""); }
const yolAraVar = () => YOL.length > 2 && !gidiyorMu(), YOLEN = 100;
/** Araç giderken yazı kutusu yok; dururken bütün aylarda arar. */
const yolAraKutu = () => yolAraVar() ? `<label class="ara">${ik("ara")}<input id="y_ara" type="search" data-g="yolbul" value="${kac(S.yq || "")}" maxlength="60" placeholder="Yollarda ara: yer, ay ya da gün" aria-label="Yollarda ara" enterkeyhint="search" autocomplete="off"></label>` : "";
function yolSonucH() {
  const l = S.yl = yolBul(YOL, S.yq, yerAd, sade), km = l.reduce((t, y) => t + y.km, 0), sn = l.reduce((t, y) => t + y.sn, 0), ad = YOL.some(y => [y.a, y.z].some(n => n.length && !yerAd(n)));
  return (l.length ? `<p class="not" role="status">${l.length} yol bulundu: ${kmy(km)}, ${sure(sn)}.${l.length > YOLEN ? " En yeni " + YOLEN + " yol gösteriliyor." : ""}</p>${yolListeH(l.slice(0, YOLEN), true)}` : bos("ara", "Böyle bir yol yok", "Yer adını ya da “mart 2026” gibi bir tarih yaz.")) + (ad ? '<p class="not">Yer adı henüz bilinmeyen yollar yalnız tarihle bulunur.</p>' : "");
}
let yolAraZ = 0;
/** Yazdıkça yalnız liste değişir, kutu yerinde kalır. */
function yolAraYaz(x) { const once = S.yq; S.yq = x.value.trim(); if (TAB && !once) { const y = yolSecili(); if (y) S.yb = y.b; } clearTimeout(yolAraZ); yolAraZ = setTimeout(yolAraYenile, 150); if (!once) adCek(YOL.filter(y => !yerAd(y.a) || !yerAd(y.z)).slice(-40)); }
function yolAraYenile() { const e = $("#t_yl"); if (S.sekme === "yollar" && !S.yol.length && e) e.innerHTML = S.yq ? yolSonucH() : yolAyH(); }
/** Araç yola çıkınca kutu kalkar, durunca geri gelir (rotaTik, saniyede bir). */
function yolAraTik() { if (S.sekme !== "yollar" || S.yol.length || S.pencere) return; const v = yolAraVar(), e = $("#y_ara"); if (v === !!e) return; if (e) { e.blur(); S.yq = ""; } ciz(); }

// ---- istatistik sayfası -------------------------------------------------------------------------------------------------
const cubuk = (l, ad) => { const en = Math.max.apply(0, l.map(x => x.km).concat(1)); return `<div class="cbk">${l.map(x => `<div><i style="height:${Math.round(x.km / en * 100)}px"></i><b>${x.km >= 1 ? sayi(x.km, 0) : ""}</b><small>${kac(ad(x.b))}</small></div>`).join("")}</div>`; };
const istOzet = () => { const o = yolOzet(YOL, haftaBasi(Date.now()), Date.now() + 1); return o.n ? "Bu hafta " + kmy(o.km) + ", " + o.n + " yol" : "Haftalık ve aylık özet"; };
const istP = { ciz: () => {
  const v = istHesap(YOL, Date.now());
  return `${ust("İstatistik")}${YOL.length ? `<div class="iksut"><section><h2 class="bs">Son 8 hafta (km)</h2><div class="kart">${cubuk(v.hafta, b => new Date(b).toLocaleDateString("tr-TR", { day: "numeric", month: "numeric" }))}</div><h2 class="bs">Son 6 ay (km)</h2><div class="kart">${cubuk(v.aylar, b => new Date(b).toLocaleDateString("tr-TR", { month: "short" }))}</div></section><section>${v.donem.map(x => { const o = x[1], f = yakit(o.km); return `<h2 class="bs">${x[0]}</h2>${o.n ? `<div class="yozet"><div><small>Yol</small><b>${kmy(o.km)}</b></div><div><small>Süre</small><b>${sure(o.sn)}</b></div><div><small>Yol sayısı</small><b>${o.n}</b></div><div><small>Ortalama</small><b>${Math.round(o.ort)}</b><small>km/sa</small></div><div><small>Puan</small><b>${o.p == null ? "–" : o.p}</b></div><div><small>Yakıt</small><b>${f ? para(Math.round(f)) : "–"}</b></div></div>` : '<p class="not">Yol yok.</p>'}`; }).join("")}</section></div>` : bos("yol", "Henüz yol yok", "Sürüşü başlatınca yolların burada toplanır.")}`; } };

// ---- son gidilenler ve varış saati -------------------------------------------------------------------------------------------
/** Yazılan ya da söylenen hedef listeye girer (en çok 8); koordinat ve kayıtlı yer girmez. Uygulamanın içinde aranıp seçilen yerin koordinatı da saklanır: bir daha aranmaz. */
function sonEkle(q, la, lo) { q = String(q || "").trim(); if (!q || q.length > 80 || /^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(q) || K.yerler.some(y => sade(y.ad) === sade(q))) return; const e = (K.son || []).find(x => sade(x.q) === sade(q)), k = isFinite(la) && isFinite(lo) && la != null && lo != null ? { lat: la, lon: lo } : e && e.lat != null ? { lat: e.lat, lon: e.lon } : {}; K.son = [Object.assign({ q, z: Date.now() }, k)].concat((K.son || []).filter(x => sade(x.q) !== sade(q))).slice(0, 8); kay(); }
const sonH = () => (K.son || []).length ? `<h2 class="bs">Son gidilenler</h2><div class="grp buyuk">${K.son.map((x, i) => `<div class="sat">${ik("saatik")}<button data-a="songit" data-v="${i}" style="flex:1;min-height:56px;font-weight:500"><b>${kac(x.q)}</b></button>${yuv("sonyildiz", "yildizbos", x.q + " kayıtlı yerlere eklensin", `data-v="${i}"`)}</div>`).join("")}</div><button class="bag tek" data-a="sonsil">Son gidilenleri temizle</button>` : "";
const yerliL = () => K.yerler.filter(y => y.lat != null);
function varisMetni(y) { const km = uzak(YER.lat, YER.lon, y.lat, y.lon), dk = varisDk(km); return { km, dk, saat: saatYaz(Date.now() + dk * 6e4) }; }
function varisGonder(y) { /* O yere yol tarifi sürüyorsa tarifin varış saati gönderilir (kuş uçuşu tahminden doğrudur). */ if (RH.st && !RH.demo && RH.h && ROTA.metre(RH.h.lat, RH.h.lon, y.lat, y.lon) < 500 && etaPaylas()) return; tazeYer(() => { const v = varisMetni(y); yerel("paylas", `Yoldayım, ${y.ad} tarafına geliyorum. Tahminen ${v.saat} gibi oradayım (yaklaşık ${sure(v.dk * 60)}). Şu an buradayım: https://maps.google.com/?q=${YER.lat.toFixed(5)},${YER.lon.toFixed(5)}`); }); }

// ---- sesli komut ekleri ----------------------------------------------------------------------------------------------------
const YARDIM = [["Konuştuğun gibi", ["Benzin bitiyor", "Beni eve götür", "Karnım acıktı", "Nereye park etsem", "Başka şarkı", "Kaçta orada oluruz"]], ["Yol", ["Eve git", "İşe gidelim", "Akhisar otogara git", "En yakın benzinlik", "Otopark bul", "Her zamanki yola git", "Eve ne zaman varırım", "Arabam nerede"]], ["Yol tarifi sürerken", ["Ne kadar yol kaldı", "Ne zaman varırım", "Rotayı göster", "Dönüş listesi", "Yol üstünde benzinlik", "Hedefte otopark", "Durak ekle", "Durağı atla", "Varış saatimi paylaş", "Yakıt kaça gider", "Sesi kapat", "Sesi aç", "Yol tarifini bitir"]], ["Müzik ve arama", ["Kral FM aç", "Spotify'da Tarkan çal", "Sonraki", "Dur", "Ahmet'i ara"]], ["Sürüş", ["Sürüşü başlat", "Sürüşü bitir", "Hızım kaç", "Ne kadar yol geldik", "Hız sınırı 90", "Hız sınırını kapat", "Kamerayı aç", "Bu anı sakla"]], ["Yardım ve not", ["Yolda kaldım", "Kaza yaptım", "Uzun yola çıkıyorum", "Not al, dönüşte buraya uğra", "Notlarımı göster", "Lastik ölçüsü ne", "Bu ay ne kadar harcadım", "Hangi ilçedeyiz", "Güneş ne zaman batıyor"]], ["Ekran", ["Yakınlaş", "Uzaklaş", "Hız göstergesi", "Haritayı göster", "Cama yansıt", "Konumumu gönder", "Hava nasıl", "Muayene ne zaman"]]];
const yardimP = { ciz: () => `${ust("Ne diyebilirim?")}<p class="not">Mikrofona dokun, bip sesinden sonra söyle.</p><div class="iksut">${YARDIM.concat(TAB ? [TAB_YARDIM] : []).map(g => `<section><h2 class="bs">${g[0]}</h2><div class="grp">${g[1].map(x => `<div class="sat">${ik("mik")}<span><b>“${kac(x)}”</b></span></div>`).join("")}</div></section>`).join("")}</div>` };
/** Arayüz 13 ile gelen komutlar; tanırsa true. s: sadeleşmiş söz. */
function ekKomut(s) {
  let m;
  if (/^(yardim|ne diyebilirim|neler diyebilirim|komutlar|neler yapabilirsin|ne yapabilirsin)/.test(s)) { sayfaAc("yardim"); return true; }
  if (/^saat kac/.test(s)) { de("Saat " + saatYaz(Date.now())); return true; }
  if (/hizim kac|kacla gidiyor|kac kilometre(yle| ile| hizla) gidiyor|^hiz(im)?$/.test(s)) { de(!D.acik ? "Sürüş açık değil" : Date.now() - YERZ < 6000 ? "Hızın " + Math.round(HIZ) + " kilometre" : "Hızı şu an göremiyorum"); return true; }
  if (m = /^(.+?) (?:(ne zaman var\S*|varis\S* (?:gonder|paylas|yolla))|kac dakika\S*(?: surer)?|ne kadar (?:surer|uzak\S*|kaldi|yol kaldi|var)|kac kilometre(?: kaldi| uzak\S*)?)$/.exec(s)) {
    const y = yakin(m[1], yerliL(), x => x.ad);
    if (y && /(gonder|paylas|yolla)$/.test(s)) { varisGonder(y); return true; }
    if (y) { if (!YER || Date.now() - HAR.yz > 120000 && Date.now() - YER.z > 120000) { de("Yerini bilmiyorum, biraz sonra yeniden sor"); return true; } const v = varisMetni(y); de(`${y.ad} kuş uçuşu ${kmy(v.km).replace(" km", " kilometre")}. Yaklaşık ${sureSoz(v.dk * 60)} sürer, tahminen ${v.saat} gibi varırsın.`); return true; }
    if (m[2]) { de("Bu yer kayıtlı değil. Önce Yol tarifi sayfasından ekle."); return true; }
  }
  if (/(ne kadar|kac kilometre)( yol\S*)? kaldi/.test(s)) { de("Nereye gittiğini bilmiyorum. “Eve ne kadar kaldı” diye sor."); return true; }
  if (/ne kadar yol|kac kilometre (gittik|geldik|yaptik|yol)|ne kadardir yolda|kac saattir/.test(s)) { de(D.acik ? kmy(D.km || 0).replace(" km", " kilometre") + " yol geldin. Süre " + sureSoz((Date.now() - D.bas) / 1000) + "." : "Sürüş açık değil"); return true; }
  if (m = /hiz (?:sinir\S*|uyari\S*) (\d{2,3})/.exec(s)) { const v = Number(m[1]); if (v < 30 || v > 200) return false; K.sinir = v; kay(); if (S.sekme === "surus" && !S.yol.length) ciz(); hizYaz(); de(v + " kilometreyi geçince uyarırım"); return true; }
  if (/hiz (sinir|uyari)\S* ?(kapat|kaldir|iptal|sus)/.test(s)) { K.sinir = 0; kay(); if (S.sekme === "surus" && !S.yol.length) ciz(); hizYaz(); de("Hız uyarısı kapalı"); return true; }
  if (/^(harita\S* )?(yakinlas\S*|buyut\S*|yaklas\S*)$/.test(s)) { EYLEM.zum({ v: 1 }); return true; } if (/^(harita\S* )?(uzaklas\S*|kucult\S*)$/.test(s)) { EYLEM.zum({ v: -1 }); return true; }
  if (/^hiz gosterge\S*( (ac|goster))?$/.test(s) || /^harita\S* (goster|getir)$/.test(s)) { const h = s[1] === "a"; if (TAB) tabOrtaSec(h ? "harita" : "hiz"); else if (HARVAR && haritaMi() !== h) { K.gorunum = h ? "harita" : "gosterge"; kay(); } S.yol = []; S.sekme = "surus"; ciz(); return true; }
  if (/^(araca don|ortala|beni goster|neredeyim|nerdeyim)$/.test(s)) { HAR.serb = null; S.yol = []; S.sekme = "surus"; ciz(); return true; }
  if (/(konum|yer)\S* (gonder|paylas|yolla)/.test(s)) { EYLEM.konumgon(); return true; }
  if (/cam\S* yansit|^hud/.test(s)) { if (D.acik) sayfaAc("hud"); else de("Önce sürüşü başlat"); return true; }
  if (/istatistik|bu (hafta|ay) (kac|ne kadar)/.test(s)) { sayfaAc("istatistik"); return true; }
  if (/(buraya|burada|simdi) park|park (yeri\S* )?(kaydet|et)|park ettim/.test(s)) { EYLEM.parkburada(); return true; }
  // Kayıtlı bir yerin ("Markete git") ya da kişinin ("Tamirciyi ara") adı, yakındaki yer aramasından önce gelir.
  const q = yakinSoz(s); if (q && !kayitliMi(s)) { hedefSec({ q, yakin: true }, { ses: true }); return true; }
  return false;
}
/** Söz "… git" ya da "… ara" ile bitiyor ve kayıtlı bir yeri ya da kişiyi gösteriyorsa true. */
function kayitliMi(s) { let m = /^(.+?) (git|gidelim|gidiyoruz|gotur|goturur musun|yol tarifi)$/.exec(s); if (m) return !!yakin(m[1], K.yerler, x => x.ad); m = /^(.+?) (ara|arar misin)$/.exec(s); return !!m && !!yakin(m[1], K.kisi, x => x.ad); }
const sureSoz = sn => sure(sn).replace("dk", "dakika").replace("sa", "saat");

// ---- yarım kalan yol ----------------------------------------------------------------------------------------------------------
/** Servis beklenmedik biçimde kapandıysa (telefon kapandı, sistem durdurdu) dakikada bir yazılan ara kayıt yollara eklenir. */
function yarimKurtar() {
  if (D.acik) return; const ham = yerel("okuAd", "yarim"); if (!ham) return; yerel("yazAd", "yarim", ""); const y = yolOnar(cozJ(ham, null));
  if (!y || !(y.km >= .3) || YOL.some(x => x.b === y.b)) return; YOL.push(y); YOL.sort((a, b) => a.b - b.b); yerel("yazAd", "yollar", JSON.stringify(YOL));
  if (y.z && y.z.length === 2 && (!PARK || PARK.z < y.s)) { PARK = { lat: y.z[0], lon: y.z[1], dog: 30, z: y.s }; yerel("yazAd", "park", JSON.stringify(PARK)); }
  setTimeout(() => serit("Yarım kalan sürüş yollara eklendi: " + kmy(y.km)), 1500);
}

// ---- ayarlarda arama -------------------------------------------------------------------------------------------------------------
function ayarSuz() {
  const e = $("#a_ara"); if (!e) return; const q = sade(e.value); let var2 = false;
  $$("#ekran .grp").forEach(g => { let n = 0; Array.from(g.children).forEach(r => { const u = !q || sade(r.textContent).includes(q); r.hidden = !u; if (u) n++; }); const b = g.previousElementSibling, bu = !!q && b && b.tagName === "H2" && sade(b.textContent).includes(q); if (bu) { Array.from(g.children).forEach(r => { r.hidden = false; }); n = 1; } g.hidden = !n; if (b && b.tagName === "H2") b.hidden = !n; if (n) var2 = true; });
  const y = $("#t_ayok"); if (y) y.hidden = var2 || !q;
}

const EK_EYLEM = {
  ozetpay: () => { if (S.oz) yerel("paylas", yolMetni(S.oz)); }, yolpay: () => { const y = YOL.find(x => x.b === S.yb); if (y) yerel("paylas", yolMetni(y)); },
  istatistik: () => sayfaAc("istatistik"), yardim: () => sayfaAc("yardim"),
  songit: d => { const x = K.son[d.v]; if (x) hedefSec(x.lat != null ? { ad: x.q, lat: x.lat, lon: x.lon, son: true } : { q: x.q }); }, sonsil: () => { const e = K.son; K.son = []; kay(); ciz(); serit("Temizlendi", "Geri al", () => { K.son = e; kay(); ciz(); }); },
  sonyildiz: d => { const x = K.son[d.v]; if (!x) return; K.yerler.push(x.lat != null ? { ad: x.q, tur: "yer", lat: x.lat, lon: x.lon } : { ad: x.q, tur: "yer" }); K.son.splice(d.v, 1); kay(); ciz(); serit(x.q + " kayıtlı yerlere eklendi"); },
  varis: () => { const l = yerliL(); if (!l.length) { serit("Önce Yol tarifi sayfasından ev ya da iş adresini ekle"); return; } izin("konum", v => { if (!v) { serit("Konum izni verilmedi"); return; } if (l.length === 1) varisGonder(l[0]); else pencere("varis", `<h2>Nereye gidiyorsun?</h2><p class="not">Tahmini varış saatin ve bulunduğun yer, seçtiğin kişiye senin göndereceğin bir mesaj olarak hazırlanır.</p><div class="grp buyuk">${l.map((y, i) => satir("varissec", YT[y.tur], y.ad, "", `data-v="${i}"`)).join("")}</div>`); }); },
  varissec: d => { const y = yerliL()[d.v]; pencereKapat(); if (y) varisGonder(y); }
};
