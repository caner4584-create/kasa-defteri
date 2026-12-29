"use strict";
/* Arayüz 26: ay ay gider özeti, araç bilgileri, sık gidilen yola tek dokunuşla başlama. Hepsi cihazda hesaplanır, hiçbir yere gönderilmez.
   K.arac: {plaka, lastik, hava, yag, sirket, police, hasar, yardim, not}; K.alis: alışılmış yolu öner; K.alGiz: [[la, lo]] önerilmeyecek yerler. */

// ---- hesap (node ile sınanır) ----------------------------------------------------------------------------------------
const GGRUP = { yakit: "yakit", bakim: "bakim", lastik: "bakim" };
/** Son n ayın gideri, eskiden yeniye: {b: ayın başı, yakit, bakim, obur, top, lt, n}. Bakım: bakım ve lastik; öbürleri "obur". */
function aylikHesap(mas, z, n) {
  const d = new Date(z), l = []; for (let i = (n || 12) - 1; i >= 0; i--) l.push({ b: new Date(d.getFullYear(), d.getMonth() - i, 1).getTime(), yakit: 0, bakim: 0, obur: 0, top: 0, lt: 0, n: 0 });
  for (const x of mas) { if (!(x.tl > 0) || x.z >= new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime()) continue; for (let i = l.length - 1; i >= 0; i--) if (x.z >= l[i].b) { const a = l[i]; a[GGRUP[x.tur] || "obur"] += x.tl; a.top += x.tl; a.n++; if (x.tur === "yakit") a.lt += x.lt || 0; break; } }
  return l;
}
/** Bitmiş ayların ortalaması: ilk kayıttan geçen aya kadar; bitmiş ay yoksa null. Kaydı olmayan ara ay sıfır sayılır. */
function aylikOrt(l) { const i = l.findIndex(x => x.n), t = i < 0 ? [] : l.slice(i, -1); return t.length ? t.reduce((a, x) => a + x.top, 0) / t.length : null; }
/** Yolları vardıkları yere göre toplar (yarım kilometre içi aynı yer). uz: iki nokta arası km. */
function varisTopla(l, uz) {
  const k = []; for (const y of l) { const c = k.find(c => uz(c.la, c.lo, y.z[0], y.z[1]) < .5); if (!c) k.push({ la: y.z[0], lo: y.z[1], l: [y] }); else { c.l.push(y); const n = c.l.length; c.la += (y.z[0] - c.la) / n; c.lo += (y.z[1] - c.lo) / n; } }
  return k;
}
const yolGec = (y, z, gun) => y.b > z - gun * 864e5 && y.b <= z && y.km >= 1 && Array.isArray(y.a) && Array.isArray(y.z) && y.a.length === 2 && y.z.length === 2;
/** Son 90 günde en az 3 kez gidilen yerler, çoktan aza. */
function sikYollar(l, z, uz) { return varisTopla(l.filter(y => yolGec(y, z, 90)), uz).filter(c => c.l.length >= 3).map(c => ({ la: c.la, lo: c.lo, n: c.l.length, km: c.l.map(y => y.km).sort((a, b) => a - b)[c.l.length >> 1], son: c.l.reduce((a, y) => y.b > a.b ? y : a) })).sort((a, b) => b.n - a.n || b.son.b - a.son.b); }
/** Alışılmış yol: buradan (1 km içinden) bu saatlerde (75 dakika) hafta içi ya da hafta sonu en az 3 ayrı gün aynı yere gidilmişse o yer; yoksa null.
    O saatte buradan başka yerlere de gidiliyorsa öbür yollar beşte ikiyi geçmemeli. */
function aliskin(l, yer, z, uz) {
  const hs = t => { const g = new Date(t).getDay(); return g === 0 || g === 6; }, dk = t => { const d = new Date(t); return d.getHours() * 60 + d.getMinutes(); }, s0 = dk(z), ay = l.filter(y => { if (!yolGec(y, z, 60) || hs(y.b) !== hs(z) || uz(yer.la, yer.lo, y.a[0], y.a[1]) > 1) return false; const f = Math.abs(dk(y.b) - s0); return Math.min(f, 1440 - f) <= 75; });
  const c = varisTopla(ay, uz).map(c => ({ la: c.la, lo: c.lo, n: new Set(c.l.map(y => new Date(y.b).toDateString())).size, say: c.l.length, son: c.l.reduce((a, y) => y.b > a.b ? y : a) })).sort((a, b) => b.n - a.n)[0];
  return c && c.n >= 3 && c.say / ay.length >= .6 && uz(yer.la, yer.lo, c.la, c.lo) > .7 ? c : null;
}
if (typeof module !== "undefined") module.exports = { aylikHesap, aylikOrt, sikYollar, aliskin };

// ---- ay ay özet ---------------------------------------------------------------------------------------------------------
const GAD = [["yakit", "Yakıt"], ["bakim", "Bakım ve lastik"], ["obur", "Öbür"]], tlY = n => para(Math.round(n)), ayAd = (b, u) => new Date(b).toLocaleDateString("tr-TR", u ? { month: "long", year: "numeric" } : { month: "short" });
const aylikOzet = () => { const l = aylikHesap(K.mas, Date.now(), 2); return l[0].n || l[1].n ? "Bu ay " + tlY(l[1].top) + ", geçen ay " + tlY(l[0].top) : "Yakıt, bakım ve öbür giderler"; };
/** Üst üste üç renkli çubuk: her ay bir sütun. */
function aylikCubuk(l) { const en = Math.max.apply(0, l.map(x => x.top).concat(1)); return `<div class="cbk ayc" role="img" aria-label="Son 12 ayın gideri">${l.map(x => `<div><i>${GAD.slice().reverse().map(g => x[g[0]] ? `<u class="g-${g[0]}" style="height:${Math.max(2, Math.round(x[g[0]] / en * 100))}px"></u>` : "").join("")}</i><small>${kac(ayAd(x.b))}</small></div>`).join("")}</div><div class="ayl">${GAD.map(g => `<span><u class="g-${g[0]}"></u>${g[1]}</span>`).join("")}</div>`; }
function aylikFark(l) { const o = aylikOrt(l), s = l[l.length - 2]; return o == null ? "Geçen aylarla karşılaştırmak için en az bir ay dolmalı." : `Bitmiş ayların ortalaması ${tlY(o)}.` + (s && s.n && o > 0 && Math.abs(s.top - o) / o >= .1 ? ` Geçen ay bunun ${tlY(Math.abs(s.top - o))} ${s.top > o ? "üstünde" : "altında"}ydı.` : ""); }
const aylikP = { ciz: () => {
  const l = aylikHesap(K.mas, Date.now(), 12), bu = l[11], d = l.filter(x => x.n).reverse(), t = l.reduce((a, x) => a + x.top, 0); S.agl = d; const bas = ust("Ay ay özet", d.length ? yuv("aylikpay", "paylas", "Özeti paylaş") : "");
  if (!d.length) return bas + bos("istat", "Son 12 ayda kayıt yok", "Yakıt ve bakım masraflarını yazdıkça her ayın toplamı burada çıkar.", '<button class="ana" data-a="myeni" data-v="yakit">Yakıt aldım</button>');
  return `${bas}<div class="iksut"><section><div class="yozet ayo"><div><small>Bu ay</small><b>${tlY(bu.top)}</b></div><div><small>Geçen ay</small><b>${tlY(l[10].top)}</b></div><div><small>12 ay</small><b>${tlY(t)}</b></div></div><div class="kart">${aylikCubuk(l)}</div><p class="not">${aylikFark(l)} Yalnız yazdığın giderler sayılır.</p></section><section><h2 class="bs">Aylar</h2><div class="grp">${d.map((x, i) => satir("aylikay", "", ayAd(x.b, 1) + " · " + tlY(x.top), GAD.filter(g => x[g[0]]).map(g => g[1] + " " + tlY(x[g[0]])).join(" · "), `data-v="${i}"`)).join("")}</div></section></div>`;
} };
function aylikPen(x) { const s = new Date(x.b); s.setMonth(s.getMonth() + 1); const k = K.mas.filter(m => m.z >= x.b && m.z < s.getTime()).sort((a, b) => b.tl - a.tl); pencere("aylik", `<h2>${ayAd(x.b, 1)}</h2><div class="yozet ayo" style="--kart:var(--zemin)">${GAD.map(g => `<div><small>${g[1]}</small><b>${tlY(x[g[0]])}</b></div>`).join("")}</div>${x.lt ? `<p class="not">${sayi(x.lt, 1)} litre yakıt, litresi ortalama ${para(x.yakit / x.lt)}.</p>` : ""}<div class="grp">${k.map(m => `<div class="sat"><span><b>${(MTUR[m.tur] || MTUR.diger)[0]} · ${para(m.tl)}</b><small>${tarihYaz(m.z)}${m.not ? " · " + kac(m.not) : ""}</small></span></div>`).join("")}</div><button class="ana genis" data-a="kapat">Tamam</button>`); }
const aylikMetin = l => "Araç giderlerim\n" + l.map(x => ayAd(x.b, 1) + ": " + tlY(x.top) + " (" + GAD.filter(g => x[g[0]]).map(g => g[1].toLocaleLowerCase("tr") + " " + tlY(x[g[0]])).join(", ") + ")").join("\n");

// ---- araç bilgileri --------------------------------------------------------------------------------------------------------
const ABIL = [["plaka", "Plaka", "35 ABC 123"], ["lastik", "Lastik ölçüsü", "205/55 R16"], ["hava", "Lastik havası", "ön 2,3, arka 2,1"], ["yag", "Motor yağı", "5W-30"], ["sirket", "Sigorta şirketi", ""], ["police", "Poliçe numarası", ""], ["hasar", "Hasar telefonu", ""], ["yardim", "Yol yardım telefonu", ""], ["not", "Not", "Yedek anahtar çekmecede"]];
const abil = k => (K.arac || {})[k] || "", telNo = s => { const n = String(s || "").replace(/[^\d+]/g, ""); return n.replace(/\D/g, "").length >= 3 ? n : ""; };
const abOzet = () => [abil("plaka"), abil("lastik"), abil("sirket")].filter(Boolean).join(" · ") || (ABIL.some(x => abil(x[0])) ? "Kayıtlı" : "Plaka, lastik ölçüsü, sigorta ve yardım telefonu");
const aracbP = { ciz: () => {
  const dolu = ABIL.filter(x => abil(x[0])); if (S.abd || !dolu.length) return `${ust("Araç bilgileri")}<p class="not">Ruhsattan ve poliçeden bakıp yaz, istemediğini boş bırak. Yalnız bu cihazda durur.</p><form data-g="aracbil">${ABIL.map(x => alan("ab_" + x[0], x[1], abil(x[0]), `maxlength="${x[0] === "not" ? 200 : 40}" placeholder="${kac(x[2])}" ${/hasar|yardim/.test(x[0]) ? 'inputmode="tel"' : 'autocomplete="off"'}`)).join("")}<button class="ana genis">Kaydet</button></form>`;
  return `${ust("Araç bilgileri", yuv("abpay", "paylas", "Bilgileri paylaş"))}<div class="grp buyuk">${dolu.map(x => /hasar|yardim/.test(x[0]) && telNo(abil(x[0])) && telVar() ? satir("acara", "tel", abil(x[0]), x[1] + ", aramak için dokun", `data-v="${kac(telNo(abil(x[0])))}"`) : `<div class="sat abs"><span><small>${x[1]}</small><b>${kac(abil(x[0]))}</b></span></div>`).join("")}</div><button class="iki genis" data-a="abduz">${ik("kalem")}Düzelt</button><p class="not">Muayene, sigorta ve vergi günleri “Bakım ve belgeler” sayfasında.</p>`;
}, kapandi() { S.abd = false; } };
const EGZ = b => b.tur === "egzoz" || b.tur === "diger" && /egzoz/.test(sade(b.ad || ""));
/** Bakım sayfasının altı: yazılmamış belge günleri ve araç bilgileri. */
const bakEk = () => { const e = ["muayene", "sigorta", "mtv", "egzoz"].filter(k => !K.bak.some(b => b.tur === k || k === "egzoz" && EGZ(b))); return `${K.bak.length && e.length ? `<h2 class="bs">Günü yazılmamış</h2><div class="cip bekg">${e.map(k => `<button data-a="byenit" data-v="${k}">+ ${BTUR[k][0]}</button>`).join("")}</div>` : ""}<div class="grp">${satir("aracbil", "park", "Araç bilgileri", abOzet())}</div>`; };
/** Kaza ve yardım sayfasında kendi sigortası ve yol yardımı. */
const kendiTel = l => telVar() ? l.map(k => telNo(abil(k[0])) ? acSat("acara", "tel", k[1], kac([abil("sirket"), abil("police") ? "poliçe " + abil("police") : ""].filter(Boolean).join(", ") || abil(k[0])), telNo(abil(k[0]))) : "").join("") : "";

// ---- sık gidilen yol ---------------------------------------------------------------------------------------------------------
let ALS = { a: "" };
/** Yerin adı: kayıtlı yer, son gidilen, bilinen sokak adı, yoksa ilçe. */
function sikAd(c) { const y = K.yerler.find(y => y.lat != null && uzak(y.lat, y.lon, c.la, c.lo) < .5); if (y) return y.ad; const s = (K.son || []).find(x => x.lat != null && uzak(x.lat, x.lon, c.la, c.lo) < .3); if (s) return s.q; const a = yerAd(c.son.z); if (a) return a; const i = ilceYakin(c.la, c.lo); return i ? i.ad + " çevresi" : "Her zamanki yer"; }
const alGiz = c => (K.alGiz || []).some(g => uzak(g[0], g[1], c.la, c.lo) < .6);
/** Şimdi önerilecek yol ya da null; yer ve dakika değişmedikçe yeniden hesaplanmaz. */
function alisBul() {
  if (K.alis === false || RH.st || !YER || Date.now() - Math.max(YER.z || 0, HAR.yz || 0) > 9e5) return null; const a = [YER.lat.toFixed(2), YER.lon.toFixed(2), Math.floor(Date.now() / 3e5), YOL.length, (K.alGiz || []).length].join(); if (ALS.a !== a) { const c = aliskin(YOL, { la: YER.lat, lo: YER.lon }, Date.now(), uzak); ALS = { a, c: c && !alGiz(c) ? c : null }; } return ALS.c;
}
const alisH = () => { const c = alisBul(); return c ? `<div class="als"><button data-a="alisgit">${ik("yon")}<span><b>${kac(sikAd(c))}</b><small>Her zamanki yol, dokun başlasın</small></span></button>${yuv("alisgiz", "kapat", "Bunu önerme")}</div>` : ""; };
function alisYaz() { const e = $("#t_alis"); if (!e) return; const h = alisH(); if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } }
const sikBasla = c => { const y = K.yerler.find(y => y.lat != null && uzak(y.lat, y.lon, c.la, c.lo) < .5); hedefSec(y ? { ad: y.ad, lat: y.lat, lon: y.lon } : { ad: sikAd(c), lat: c.son.z[0], lon: c.son.z[1] }, { ses: true, hemen: true }); };
/** Yol tarifi sayfasında: çok gidilen yerler, tek dokunuşla başlar. Şu an bulunulan yer çıkmaz. */
function sikH() { const l = S.skl = sikYollar(YOL, Date.now(), uzak).filter(c => !YER || uzak(YER.lat, YER.lon, c.la, c.lo) > .7).slice(0, 4); return l.length ? `<h2 class="bs">Sık gittiğin yollar</h2><div class="grp buyuk">${l.map((c, i) => `<div class="sat sky"><span><b>${kac(sikAd(c))}</b><small>${c.n} kez, yaklaşık ${kmy(c.km)}</small></span><button class="skb" data-a="sikgit" data-v="${i}" aria-label="${kac(sikAd(c))} yoluna başla">${ik("yon")}Başla</button></div>`).join("")}</div>` : ""; }

// ---- ses ve düğmeler ---------------------------------------------------------------------------------------------------------
/** Tanırsa true. s: sadeleşmiş söz. */
function defKomut(s) {
  const sayfa = ad => { if (!D.acik) sayfaAc(ad); };   // sürerken sayfa haritayı örtmesin: yanıt yalnız sesle
  let m; if (m = /(bu ay|gecen ay)/.exec(s)) { if (/(masraf|harca|gider|odedi|yakit)/.test(s) && !/(kac|ne kadar) (kilometre|km|yol)|fiyat/.test(s)) { const l = aylikHesap(K.mas, Date.now(), 2), x = l[m[1] === "bu ay" ? 1 : 0]; de((m[1] === "bu ay" ? "Bu ay " : "Geçen ay ") + (x.n ? Math.round(x.top).toLocaleString("tr-TR") + " lira. " + GAD.filter(g => x[g[0]]).map(g => g[1] + " " + Math.round(x[g[0]]).toLocaleString("tr-TR")).join(", ") + "." : "yazılmış gider yok.")); sayfa("aylik"); return true; } }
  if (/^(aylik|ay ay) (ozet|gider|masraf)/.test(s)) { if (D.acik) { const x = aylikHesap(K.mas, Date.now(), 1)[0]; de(x && x.n ? "Bu ay " + Math.round(x.top).toLocaleString("tr-TR") + " lira. Ay ay görmek için durunca sor." : "Bu ay yazılmış gider yok."); } sayfa("aylik"); return true; }
  if (/^her zamanki (yol|yer)/.test(s)) { const c = alisBul(); if (c) sikBasla(c); else { sayfaAc("yon"); de("Bu saat için alıştığın bir yol bulamadım. Sık gittiğin yollar aşağıda."); } return true; }
  if (/^arac\S* bilgi/.test(s)) { if (D.acik) de("Araç bilgilerini durunca açarım. Lastik basıncı ya da plaka diye sorabilirsin."); sayfa("aracbil"); return true; }
  if (!/zaman|degis|bakim|bitiyor/.test(s) && (m = /(plaka|lastik\S* (?:olcu|hava|basinc)|motor yag|police)\S*.*(ne|kac|soyle|nedir)\S*(?: (?:kadar|olmali\S*|olacak|olsun|idi)){0,2}$/.exec(s))) { const k = /^plaka/.test(m[1]) ? "plaka" : /olcu/.test(m[1]) ? "lastik" : /^lastik/.test(m[1]) ? "hava" : /^motor/.test(m[1]) ? "yag" : "police", x = ABIL.find(q => q[0] === k); if (abil(k)) de(x[1] + ": " + abil(k)); else { de(x[1] + " kayıtlı değil"); sayfa("aracbil"); } return true; }
  return false;
}
const DEF_EYLEM = {
  aylikac: () => sayfaAc("aylik"), aylikay: d => { const x = (S.agl || [])[d.v]; if (x) aylikPen(x); }, aylikpay: () => yerel("paylas", aylikMetin(S.agl || [])),
  aracbil: () => { S.abd = false; sayfaAc("aracbil"); }, abduz: () => { S.abd = true; ciz(); }, abpay: () => yerel("paylas", ABIL.filter(x => x[0] !== "not" && abil(x[0])).map(x => x[1] + ": " + abil(x[0])).join("\n")),
  byenit: d => { S.bf = { tur: d.v, ad: "", t: "", km: "" }; bakForm(); },
  alisgit: () => { const c = alisBul(); if (c) sikBasla(c); }, sikgit: d => { const c = (S.skl || [])[d.v]; if (c) sikBasla(c); },
  alisgiz: () => { const c = alisBul(); if (!c) return; const e = (K.alGiz || []).slice(); K.alGiz = e.concat([[+c.la.toFixed(4), +c.lo.toFixed(4)]]).slice(-30); kay(); alisYaz(); serit("Bu yol artık önerilmez", "Geri al", () => { K.alGiz = e; kay(); alisYaz(); }); }
};
const DEF_GONDER = { aracbil: () => { const e = Object.assign({}, K.arac), n = {}; ABIL.forEach(x => { const v = deger("ab_" + x[0]).trim(); if (v) n[x[0]] = v; }); if (!Object.keys(n).length && !Object.keys(e).length) { serit("Bir bilgi yaz"); return; } K.arac = n; kay(); S.abd = false; ciz(); serit("Kaydedildi", Object.keys(e).length ? "Geri al" : undefined, Object.keys(e).length ? () => { K.arac = e; kay(); ciz(); } : undefined); } };
const DEF_DEGIS = { a_alis: x => { K.alis = x.checked; if (x.checked) K.alGiz = []; kay(); } };
/** Bozuk kayıt. */
function defOnar() { const a = nesMi(K.arac) ? K.arac : {}, n = {}; ABIL.forEach(x => { if (typeof a[x[0]] === "string" && a[x[0]].trim()) n[x[0]] = a[x[0]].slice(0, 200); }); K.arac = n; K.alGiz = (Array.isArray(K.alGiz) ? K.alGiz : []).filter(yerMi).slice(-30); }
