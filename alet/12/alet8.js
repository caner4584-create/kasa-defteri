"use strict";
/* Alet çantası — sekizinci çekmece (arayüz 9): alan ve hacim, orantı, elektrik gideri, sayı yazıyla; usta hesabına tuğla, perde, merdiven;
   her yıl yinelenen günler, adımlı ve hedefli sayaç, saklanan kura listeleri, not arama ve sabitleme, saklanan süreler, takvim karekodu.
   Yeni köprü yöntemi istemez. */
const IK8 = {
  sekil: "M3 3h8v8H3zm2 2v4h4V5zm12-2a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM7 13l-5.500 9h11zm0 3.850L8.930 20H5.070zM14 15h8v7h-8zm2 2v3h4v-3z",
  oran: "M5 4h6v6H5zm8 0h6v2h-6zm0 4h6v2h-6zM3 11.200h18v1.600H3zM5 14h6v6H5zm8 0h6v2h-6zm0 4h6v2h-6z",
  elektrik: "M11 21h-1l1-7H7.500c-.880 0-.330-.750-.310-.780C8.480 10.940 10.420 7.540 13.010 3h1l-1 7h3.510c.400 0 .620.190.400.660C12.970 17.550 11 21 11 21z",
  yaziyla: "M4 6h2v7H4zm4 0h5v2h-3v1h3v4H8v-2h3v-1H8zM3 16h18v2H3zm0 4h12v2H3zM15 6h5v7h-5v-2h3v-.700h-2V8.700h2V8h-3z"
};
const diz = v => Array.isArray(v) ? v : [], nes8 = v => v && typeof v === "object" && !Array.isArray(v) ? v : {}, yz8 = v => typeof v === "string" || typeof v === "number" ? String(v) : "";
const kartSat = (buyuk, alt, l) => `<div class="kart"><div class="dev" style="font-size:2.4rem;line-height:1.15" role="status">${buyuk}</div><div class="altyz">${alt}</div>${l.map(x => `<div class="brm"><span>${x[0]}</span><b>${x[1]}</b></div>`).join("")}</div>`;
const paylasD = a => `<button class="iki genis" data-a="${a}">${ik("paylas")}Paylaş</button>`;

// ---- alan ve hacim -------------------------------------------------------------------------------------------------------------------
/** h(v): v uzunlukları metredir. → {bas, alt, r} ya da {hata}. Alanlar m², hacimler m³. */
const alanYaz = m2 => m2 >= 1 ? sayi(m2, 2) + " m²" : sayi(m2 * 1e4, 1) + " cm²", uzYaz = m => m >= 1 ? sayi(m, 2) + " m" : sayi(m * 100, 1) + " cm", litreYaz = m3 => sayi(m3 * 1000, m3 < .1 ? 2 : 1) + " litre";
const SEKIL = {
  dik: { ad: "Dikdörtgen", al: [["a", "En"], ["b", "Boy"]], h: v => { const m = v.a * v.b; return { bas: alanYaz(m), alt: "alan", r: [["Çevre", uzYaz(2 * (v.a + v.b))], ["Köşeden köşeye", uzYaz(Math.hypot(v.a, v.b))]].concat(m >= 100 ? [["Dönüm", sayi(m / 1000, 3)]] : []) }; } },
  daire: { ad: "Daire", al: [["c", "Çap (bir uçtan öbür uca)"]], h: v => ({ bas: alanYaz(Math.PI * v.c * v.c / 4), alt: "alan", r: [["Çevre", uzYaz(Math.PI * v.c)], ["Yarıçap", uzYaz(v.c / 2)]] }) },
  ucgen: { ad: "Üçgen", al: [["a", "1. kenar"], ["b", "2. kenar"], ["c", "3. kenar"]], h: v => { const u = (v.a + v.b + v.c) / 2, k = u * (u - v.a) * (u - v.b) * (u - v.c); return k <= 1e-12 ? { hata: "Bu üç kenardan üçgen olmaz; bir kenar öteki ikisinin toplamından kısa olmalı." } : { bas: alanYaz(Math.sqrt(k)), alt: "alan", r: [["Çevre", uzYaz(2 * u)], ["1. kenara inen yükseklik", uzYaz(2 * Math.sqrt(k) / v.a)]] }; } },
  yamuk: { ad: "Yamuk", al: [["a", "Alt kenar"], ["b", "Üst kenar"], ["y", "Aradaki dik uzaklık"]], h: v => ({ bas: alanYaz((v.a + v.b) / 2 * v.y), alt: "alan", r: [["Orta genişlik", uzYaz((v.a + v.b) / 2)]] }) },
  kutu: { ad: "Koli, oda", al: [["a", "En"], ["b", "Boy"], ["y", "Yükseklik"]], h: v => { const m = v.a * v.b * v.y; return { bas: m >= 1 ? sayi(m, 3) + " m³" : litreYaz(m), alt: "hacim", r: [m >= 1 ? ["Litre", litreYaz(m)] : ["Metreküp", sayi(m, 4) + " m³"], ["Desi (hacim ÷ 3000)", sayi(m * 1e6 / 3000, 2)], ["Bütün yüzleri", alanYaz(2 * (v.a * v.b + v.a * v.y + v.b * v.y))]] }; }, not: "Desi, kargoda en × boy × yükseklik (cm) ÷ 3000 ile bulunur. Kargocu genelde yukarı yuvarlar; tartısı desiden ağırsa ağırlığı sayar." },
  depo: { ad: "Bidon, depo", al: [["c", "Çap"], ["y", "Yükseklik"], ["d", "İçindeki sıvının boyu (istersen)", 1]], h: v => { const t = Math.PI * v.c * v.c / 4, m = t * v.y; if (v.d > v.y + 1e-9) return { hata: "Sıvının boyu, deponun yüksekliğinden çok olamaz." }; return { bas: litreYaz(m), alt: "dolu hali", r: (v.d > 0 ? [["Şimdi içinde", litreYaz(t * v.d)], ["Doluluk", "%" + sayi(v.d / v.y * 100, 0)], ["Daha alır", litreYaz(m - t * v.d)]] : []).concat([["Metreküp", sayi(m, 4) + " m³"], ["Her 1 cm'si", litreYaz(t / 100)]]) }; }, not: "Dik duran yuvarlak depo içindir. İçten içe ölçersen daha doğru çıkar." }
};
function sekilHesap(k) { const t = SEKIL[k.s], b = k.u === "cm" ? .01 : 1, v = {}; for (const a of t.al) { const n = sayiOku((k.v || {})[a[0]]); if (n == null && !a[2]) return null; if (n != null && !(n > 0) && !(a[2] && n === 0)) return { hata: "Ölçüler sıfırdan büyük olmalı." }; v[a[0]] = (n || 0) * b; } return t.h(v); }
function sekilSonuc() { const r = sekilHesap(K.sekil); S.sekil = r && !r.hata ? r : null; return !r ? '<p class="not">Ölçüleri yazınca sonuç burada çıkar.</p>' : r.hata ? `<p class="not uyari" role="status">${r.hata}</p>` : kartSat(r.bas, r.alt, r.r) + paylasD("sekpaylas"); }
ALET.sekil = { ad: "Alan ve hacim", ciz: () => { const k = K.sekil, t = SEKIL[k.s]; return `${ust("Alan ve hacim")}${cipler("sektur", Object.keys(SEKIL).map(x => [x, SEKIL[x].ad]), k.s, true)}<div class="alan"><span>Ölçüleri nasıl yazacaksın</span>${bolme("sekbir", [["m", "Metre"], ["cm", "Santimetre"]], k.u)}</div><div class="ikili">${t.al.map(a => `<label class="alan"><span>${a[1]}</span><input id="sk_${a[0]}" data-g="sekil" data-k="${a[0]}" value="${kac(k.v[a[0]] || "")}" inputmode="decimal" autocomplete="off"></label>`).join("")}</div><div id="t_sek">${sekilSonuc()}</div>${t.not ? `<p class="not">${t.not}</p>` : ""}`; } };

// ---- orantı ----------------------------------------------------------------------------------------------------------------------------
/** a → b iken c → ? Doğru orantıda b·c/a, ters orantıda a·b/c. */
function oranHesap(k) { const a = sayiOku(k.a), b = sayiOku(k.b), c = sayiOku(k.c); if (a == null || b == null || c == null) return null; if (k.y === "t" ? !c : !a) return { hata: "Sıfıra bölünmez; bu sayı sıfır olamaz." }; return { s: k.y === "t" ? a * b / c : b * c / a, a, b, c }; }
function oranSonuc() {
  const k = K.oran, r = oranHesap(k); S.oran = ""; if (!r) return `<p class="not">${k.y === "t" ? "Örnek: 3 işçi 8 günde bitiriyorsa 4 işçi kaç günde bitirir?" : "Örnek: 3 kilosu 120 lira ise 5 kilosu kaç lira?"}</p>`; if (r.hata) return `<p class="not uyari" role="status">${r.hata}</p>`;
  S.oran = `${sayi(r.a, 4)} için ${sayi(r.b, 4)} ise ${sayi(r.c, 4)} için ${sayi(r.s, 4)}`; return kartSat(sayi(r.s, 4), S.oran, k.y === "t" ? [["Çarpımları hep", sayi(r.a * r.b, 4)]] : [["1 için", sayi(r.b / r.a, 4)]]) + paylasD("oranpaylas");
}
ALET.oran = { ad: "Orantı", ciz: () => { const k = K.oran, g = (x, ad) => `<label class="alan buyuk"><span>${ad}</span><input id="or_${x}" data-g="oran" data-k="${x}" value="${kac(k[x])}" inputmode="decimal" autocomplete="off"></label>`; return `${ust("Orantı")}${bolme("oranyon", [["d", "Artınca artar"], ["t", "Artınca azalır"]], k.y)}<div class="ikili">${g("a", "Bu kadarı")}${g("b", "bu kadar ise")}</div>${g("c", "Şu kadarı kaç eder?")}<div id="t_oran">${oranSonuc()}</div>`; } };

// ---- elektrik gideri ------------------------------------------------------------------------------------------------------------------
const ELK_HAZIR = [["9", "Ampul 9"], ["100", "Televizyon 100"], ["1000", "Klima 1000"], ["1500", "Fırın 1500"], ["2000", "Isıtıcı 2000"], ["2200", "Ütü 2200"]];
/** {w vat, s günde saat, g ayda gün, n adet, f kWh fiyatı} → {gun, ay, yil} kWh ve varsa lira. */
function elkHesap(k) {
  const w = sayiOku(k.w), s = sayiOku(k.s), g = sayiOku(k.g), n = sayiOku(k.n), f = sayiOku(k.f); if (!(w > 0) || !(s > 0)) return null; if (s > 24) return { hata: "Günde 24 saatten çok olamaz." }; if (!(g > 0) || g > 31) return { hata: "Ayda kaç gün çalıştığını 1 ile 31 arasında yaz." }; if (!(n >= 1) || n % 1) return { hata: "Kaç tane olduğunu tam sayı yaz." }; if (f != null && f < 0) return { hata: "Fiyat eksi olamaz." };
  const gun = w / 1000 * s * n; return { gun, ay: gun * g, yil: gun * g * 12, f: f > 0 ? f : null };
}
function elkSonuc() {
  const r = elkHesap(K.elk); S.elk = ""; if (!r) return '<p class="not">Cihazın gücünü (etiketinde “W” yazar) ve günde kaç saat çalıştığını yaz.</p>'; if (r.hata) return `<p class="not uyari" role="status">${r.hata}</p>`;
  const kw = x => sayi(x, 2) + " kWh", sat = [["Günde", kw(r.gun) + (r.f ? " · " + para(r.gun * r.f) : "")], ["Ayda", kw(r.ay) + (r.f ? " · " + para(r.ay * r.f) : "")], ["Yılda", kw(r.yil) + (r.f ? " · " + para(r.yil * r.f) : "")]]; S.elk = "Elektrik gideri (yaklaşık)\n" + sat.map(x => x[0] + ": " + x[1]).join("\n");
  return kartSat(r.f ? para(r.ay * r.f) : kw(r.ay), "ayda", sat) + (r.f ? "" : '<p class="not">Kaç lira tuttuğunu görmek için faturandaki 1 kWh fiyatını yaz.</p>') + paylasD("elkpaylas");
}
ALET.elektrik = { ad: "Elektrik gideri", ciz: () => { const k = K.elk, g = (x, ad) => `<label class="alan"><span>${ad}</span><input id="el_${x}" data-g="elk" data-k="${x}" value="${kac(k[x])}" inputmode="decimal" autocomplete="off"></label>`; return `${ust("Elektrik gideri")}<label class="alan buyuk"><span>Cihazın gücü (vat, W)</span><input id="el_w" data-g="elk" data-k="w" value="${kac(k.w)}" inputmode="decimal" autocomplete="off"></label>${cipler("elkhazir", ELK_HAZIR, k.w, true)}<div class="ikili">${g("s", "Günde kaç saat")}${g("g", "Ayda kaç gün")}${g("n", "Kaç tane")}${g("f", "1 kWh kaç lira")}</div><div id="t_elk">${elkSonuc()}</div><p class="not">Hazır değerler kabaca örnektir, doğrusu cihazın etiketindedir. 1 kWh fiyatını faturandaki toplamı harcanan kWh'ye bölerek bul; vergiler de girmiş olur. Buzdolabı, klima, fırın durup çalıştığı için gerçekte daha az yakar.</p>`; } };

// ---- sayı yazıyla, Roma rakamı -----------------------------------------------------------------------------------------------------------
const SBIR = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"], SON8 = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"], SGRUP = ["", "bin", "milyon", "milyar", "trilyon"];
/** Sıfır ya da artı tam sayı (en çok 999 trilyon) → ["bin", "iki", "yüz"]. */
function sayiSoz(n) {
  if (n === 0) return ["sıfır"]; const y = []; let g = 0;
  while (n > 0) { const u = n % 1000, l = []; if (u) { const yuz = Math.floor(u / 100), on = Math.floor(u / 10) % 10, bir = u % 10; if (yuz > 1) l.push(SBIR[yuz]); if (yuz) l.push("yüz"); if (on) l.push(SON8[on]); if (bir && !(g === 1 && u === 1)) l.push(SBIR[bir]); if (g) l.push(SGRUP[g]); y.unshift(...l); } n = Math.floor(n / 1000); g++; }
  return y;
}
/** Tutar yazısı: {ayri, bitisik, buyuk, sade}. Kuruşa yuvarlanır. */
function tutarYazi(t) { const k = Math.round(t * 100 + 1e-6), l = Math.floor(k / 100), r = k % 100, a = sayiSoz(l), c = r ? sayiSoz(r) : null, b = a.join("") + " TL" + (c ? " " + c.join("") + " Kr" : ""); return { ayri: a.join(" ") + " lira" + (c ? " " + c.join(" ") + " kuruş" : ""), bitisik: "Yalnız " + b, buyuk: buyukTr("yalnız " + a.join("") + " türk lirası" + (c ? " " + c.join("") + " kuruş" : "")), sade: t % 1 ? "" : a.join(" ") }; }
const ROMA = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
function romaYap(n) { if (!(n >= 1 && n <= 3999) || n % 1) return ""; let s = ""; for (const r of ROMA) while (n >= r[0]) { s += r[1]; n -= r[0]; } return s; }
/** "XIV" → 14; geçersizse 0. */
function romaCoz(m) { const s = String(m).toUpperCase().replace(/İ/g, "I").trim(); let n = 0, i = 0; for (const r of ROMA) while (s.substr(i, r[1].length) === r[1]) { n += r[0]; i += r[1].length; } return s && i === s.length && romaYap(n) === s ? n : 0; }
function yaziylaSonuc() {
  const m = String(S.yzy || "").trim(); if (!m) return '<p class="not">1.250,50 gibi bir tutar, düz bir sayı ya da XIV gibi Roma rakamı yaz.</p>'; const l = [], rm = /^[ivxlcdmİı]+$/i.test(m) ? romaCoz(m.replace(/ı/g, "i")) : 0, n = rm || sayiOku(m);
  if (n == null || n < 0 || n >= 1e13) return `<p class="not uyari" role="status">${n >= 1e13 ? "Bu kadar büyük sayıyı yazamıyorum." : "Bunu okuyamadım. 1.250,50 gibi yaz."}</p>`; const t = tutarYazi(n);
  if (rm) l.push(["Sayı", sayi(rm, 0)]); if (t.sade) l.push(["Sayı olarak", t.sade]); if (!rm) l.push(["Çek ve senet için", t.bitisik], ["Büyük harfle", t.buyuk], ["Tutar olarak", t.ayri]); if (!rm && romaYap(n)) l.push(["Roma rakamı", romaYap(n)]);
  return `<div class="grp yzl">${l.map(x => `<button class="brm" data-a="kopya" data-v="${kac(x[1])}"><span>${x[0]}</span><b>${kac(x[1])}</b></button>`).join("")}</div><p class="not">Kopyalamak için dokun. Çek ve senette tutarı rakamla da yaz; ikisi farklıysa yazıyla olan geçer.</p>`;
}
ALET.yaziyla = { ad: "Sayı yazıyla", ciz: () => `${ust("Sayı yazıyla")}<label class="alan buyuk"><span>Sayı ya da tutar</span><input id="f_yzy" value="${kac(S.yzy || "")}" autocomplete="off" autocapitalize="characters" placeholder="1.250,50"></label><div id="t_yzy">${yaziylaSonuc()}</div>` };

// ---- usta hesabı: tuğla, perde, merdiven ----------------------------------------------------------------------------------------------------
Object.assign(USTA, {
  tugla: { ad: "Tuğla, bims", al: [["en", "Duvarın eni (m)"], ["yuk", "Duvarın yüksekliği (m)"], ["bos", "Kapı ve pencereler (m²)"], ["tb", "Tuğlanın boyu (cm)"], ["ty", "Tuğlanın yüksekliği (cm)"], ["derz", "Derz (cm)"], ["fire", "Fire (%)"], ["f", "Tanesi kaç lira (istersen)"]],
    h(v) { if (!(v.en > 0 && v.yuk > 0 && v.tb > 0 && v.ty > 0)) return null; const a = v.en * v.yuk - v.bos; if (a <= 0) return { hata: "Kapı ve pencereler duvardan büyük olamaz" }; const m = 1e4 / ((v.tb + v.derz) * (v.ty + v.derz)), n = Math.ceil(a * m * (1 + v.fire / 100) - 1e-9), r = [["Örülecek duvar", sayi(a, 2) + " m²"], ["1 m²'ye", sayi(m, 1) + " tane"], ["Firesiz", sayi(Math.ceil(a * m - 1e-9), 0) + " tane"]]; if (v.f > 0) r.push(["Tutarı", para(n * v.f)]); return { bas: sayi(n, 0) + " tane", r }; } },
  perde: { ad: "Perde kumaşı", al: [["en", "Kornişin eni (m)"], ["boy", "Perdenin boyu (m)"], ["pile", "Pile (2, 2,5, 3 kat)"], ["pay", "Etek ve baş payı (cm)"], ["ke", "Kumaşın eni (cm)"], ["f", "Metresi kaç lira (istersen)"]],
    h(v) { if (!(v.en > 0 && v.boy > 0 && v.pile > 0 && v.ke > 0)) return null; if (v.pile < 1) return { hata: "Pile en az 1 kat olmalı" }; const b = v.boy + v.pay / 100, g = v.en * v.pile, yan = v.ke / 100 >= b - 1e-9, s = Math.ceil(g / (v.ke / 100) - 1e-9), m = yan ? g : s * b, r = [["Pileyle genişlik", sayi(g, 2) + " m"], ["Payla boy", sayi(b, 2) + " m"], ["Kesim", yan ? "Kumaş yan kullanılır, eki olmaz" : s + " parça, yan yana dikilir"]]; if (v.f > 0) r.push(["Kumaş tutarı", para(m * v.f)]); return { bas: sayi(m, 2) + " m kumaş", r }; } },
  merdiven: { ad: "Merdiven", al: [["h", "Çıkılacak yükseklik (cm)"], ["ri", "İstenen basamak yüksekliği (cm)"]],
    h(v) { if (!(v.h > 0 && v.ri > 0)) return null; const n = Math.max(1, Math.round(v.h / v.ri)), r = v.h / n, d = 63 - 2 * r; if (r > 25 || d < 15) return { hata: "Bu basamak çok dik olur; 15 ile 18 cm arası rahattır" }; return { bas: n + " basamak", r: [["Her basamağın yüksekliği", sayi(r, 2) + " cm"], ["Basamağın derinliği", sayi(d, 1) + " cm"], ["Yerde kapladığı boy", sayi((n - 1) * d / 100, 2) + " m"], ["Eğimi", sayi(Math.atan(r / d) * DER, 1) + "°"]].concat(r > 18.5 ? [["Uyarı", "Yüksek basamak, yorar"]] : []) }; } }
});
Object.assign(USTA_ILK, { tugla: { tb: "19", ty: "19", derz: "1", fire: "5", bos: "" }, perde: { pile: "2,5", pay: "20", ke: "300" }, merdiven: { ri: "17" } });

// ---- her yıl yinelenen günler ----------------------------------------------------------------------------------------------------------------
/** Yinelenen günün bugün ya da sonraki ilk gelişi; yinelenmeyende günün kendisi. 29 Şubat, artık olmayan yılda 28 Şubat sayılır. */
function gunSirada(x, bug) { const n = tarNo(x.t); if (!x.y) return n; if (bug == null) bug = tarBugun(); if (n >= bug) return n; let k = Math.max(1, new Date(bug * 864e5).getUTCFullYear() - new Date(n * 864e5).getUTCFullYear()); if (ayEkle(n, 12 * k) < bug) k++; return ayEkle(n, 12 * k); }
const yilDonum = (x, s) => { if (!x.y) return ""; const k = new Date(s * 864e5).getUTCFullYear() - new Date(tarNo(x.t) * 864e5).getUTCFullYear(); return " · her yıl" + (k > 0 ? " · " + k + ". yıl" : ""); };

// ---- sayaç: adım ve hedef ----------------------------------------------------------------------------------------------------------------------
const syAdim = x => x.a > 1 ? x.a : 1;
const syHedef = x => (syAdim(x) > 1 ? "her dokunuşta " + sayi(x.a, 0) : "") + (x.h ? (syAdim(x) > 1 ? " · " : "") + (x.n >= x.h ? "hedef tamam (" + sayi(x.h, 0) + ")" : "hedefe " + sayi(x.h - x.n, 0) + " kaldı") : "");
/** Adımı ve hedefi yazar; varsayılan değerler kayda girmez ki eski sürüm de okusun. */
function syEk(s, k) { const a = Math.floor(Number(nes8(k).a)), h = Math.floor(Number(nes8(k).h)); if (a > 1 && a <= 1e6) s.a = a; else delete s.a; if (h > 0 && h <= 1e9) s.h = h; else delete s.h; return s; }

// ---- kura listeleri ---------------------------------------------------------------------------------------------------------------------------
const kuraListeler = () => `<div class="grp">${anahtar("f_kdus", "Çıkan listeden düşsün", "Aynı kişi ikinci kez çıkmaz", !!K.kura.dus)}</div>${diz(K.kura.l).length ? `<h2 class="bs">Saklanan listeler</h2><div class="grp">${K.kura.l.map((x, i) => `<div class="hz"><button data-a="kural" data-i="${i}"><b>${kac(x.ad)}</b><small>${kac(x.m.split("\n").join(", "))}</small></button><button class="yu" data-a="kuralsil" data-i="${i}" aria-label="Sil: ${kac(x.ad)}">${ik("cop")}</button></div>`).join("")}</div>` : ""}<button class="bag" data-a="kurasakla">Bu listeyi sakla</button>`;

// ---- notlar: arama, sabitleme, sesle yazma ---------------------------------------------------------------------------------------------------------
function notListe() { const q = sade(S.nara || ""), l = K.notlar.filter(x => !q || sade(x.m).includes(q)).sort((a, b) => !!b.s - !!a.s || b.z - a.z); return l.length ? `<div class="grp">${l.map(x => `<div class="hz"><button data-a="notac" data-v="${kac(x.id)}"><b>${x.s ? '<span class="nsb" aria-label="Üste sabit">★</span> ' : ""}${kac(notBas(x.m))}</b><small>${tarihYaz(x.z)} ${saatYaz(x.z)} · ${sayi(Array.from(x.m).length, 0)} harf</small></button><button class="yu" data-a="notkop" data-v="${kac(x.id)}" aria-label="Kopyala">${ik("kopya")}</button></div>`).join("")}</div>` : '<p class="not" role="status">Notlarda bu söz yok.</p>'; }
{ const e = window.sesGeldi; window.sesGeldi = l => { const id = S.notses; if (!id) { if (e) e(l); return; } S.notses = ""; if (l === null) { serit("Bu telefonda sesle yazma yok"); return; } const m = l && l[0], x = notBul(id); if (!m || !x) return; x.m = ((x.m.trim() ? x.m.replace(/\s+$/, "") + " " : "") + m).slice(0, NOT_EN); x.z = Date.now(); kaydet(); const t = $("#f_not"); if (t && S.notid === id) { t.value = x.m; $("#t_nots").textContent = notAlt(x.m); } }; }

// ---- zamanlayıcı: saklanan süreler ----------------------------------------------------------------------------------------------------------------------
const zamHazir = () => K.hazir.length ? `<div class="bas"><h2>Sakladığın süreler</h2><button class="bag" data-a="hazduz">Düzenle</button></div><div class="cip">${K.hazir.map((x, i) => `<button data-a="zamhazir" data-i="${i}">${kac(x.ad)} · ${sureYazi(x.s)}</button>`).join("")}</div>` : "";
function zamSakla(ad, s) { K.hazir = K.hazir.filter(x => !(x.ad === ad && x.s === s)).concat({ ad, s }).slice(-20); }
function hazPenceresi() { pencere("haz", `<h2>Sakladığın süreler</h2><div class="grp">${K.hazir.map((x, i) => `<div class="hz"><span class="fsad"><b>${kac(x.ad)}</b><small>${sureYazi(x.s)}</small></span><button class="yu" data-a="hazsil" data-i="${i}" aria-label="Sil: ${kac(x.ad)}">${ik("cop")}</button></div>`).join("")}</div><button class="ana genis" data-a="kapat">Tamam</button>`, () => { if (ustSayfa() && ustSayfa().ad === "zaman") ciz(); }); }

// ---- dünya saati: istediğin saati sor --------------------------------------------------------------------------------------------------------------------
/** Sorulan saatin bugünkü anı; boşsa 0. */
function saatSor(simdi) { const e = /^(\d\d):(\d\d)$/.exec(S.ssor || ""); if (!e) return 0; const d = new Date(simdi || Date.now()); d.setHours(+e[1], +e[2], 0, 0); return d.getTime(); }
const saatSorAlan = () => `<label class="alan"><span>Burada saat kaçken? (boşsa şimdi)</span><input type="time" id="f_ssor" value="${kac(S.ssor || "")}"></label>`;

// ---- yazı araçları ------------------------------------------------------------------------------------------------------------------------------------------
/** Yazıdaki sayılar ve toplamı; tarih, saat ve telefon gibi bitişik yazılanlar sayılmaz. */
function yaziTopla(m) { const l = (String(m || "").replace(/(?:\+90|\b0)\s?5\d\d[\s-]?\d{3}[\s-]?\d\d[\s-]?\d\d/g, " ").match(/(^|[\s(=₺+]|(?<!\d):)[-−]?\d[\d.,]*(?=$|[\s)₺;%+]|[a-zA-ZçğıöşüÇĞİÖŞÜ'’])/g) || []).map(x => sayiOku(x.replace(/^[\s(=:₺+]/, "").replace("−", "-").replace(/[.,]$/, ""))).filter(x => x != null); return { l, t: Math.round(l.reduce((a, x) => a + x, 0) * 1e6) / 1e6 }; }
/** Büyük küçük harfe bakmadan (Türkçe) değiştirir: {m, n}. */
function yaziDegistir(m, ara, yeni) { if (!ara) return { m, n: 0 }; const k = kucukTr(m), a = kucukTr(ara); if (k.length !== m.length) { const p = m.split(ara); return { m: p.join(yeni), n: p.length - 1 }; } let s = "", i = 0, n = 0, j; while ((j = k.indexOf(a, i)) >= 0) { s += m.slice(i, j) + yeni; i = j + a.length; n++; } return { m: s + m.slice(i), n }; }

// ---- takvim olayı karekodu --------------------------------------------------------------------------------------------------------------------------------------
const icK = s => String(s).replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n");
function olayMetin(v) { const n = tarNo(v.g); if (!String(v.b || "").trim() || n == null) return ""; const g = m => tarMetin(m).replace(/-/g, ""), e = /^(\d\d):(\d\d)$/.exec(v.s || ""), l = ["BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT", "SUMMARY:" + icK(v.b.trim())]; if (e) { const b = (+e[1] + 1) % 24; l.push(`DTSTART:${g(n)}T${e[1]}${e[2]}00`, `DTEND:${g(n + (+e[1] === 23 ? 1 : 0))}T${String(b).padStart(2, "0")}${e[2]}00`); } else l.push("DTSTART;VALUE=DATE:" + g(n), "DTEND;VALUE=DATE:" + g(n + 1)); if (v.y) l.push("LOCATION:" + icK(v.y)); return l.concat("END:VEVENT", "END:VCALENDAR").join("\n"); }
function olayCoz(m, kac2) { const al = k => { const r = m.match(new RegExp("^" + k + "[^:\\r\\n]*:(.*)$", "im")); return r ? kac2(r[1].trim()).replace(/\\n/gi, " ") : ""; }, d = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)\d\d(Z?))?/.exec(al("DTSTART")); let z = ""; if (d) { const n = tarNo(`${d[1]}-${d[2]}-${d[3]}`); if (d[6]) { const u = Date.UTC(+d[1], d[2] - 1, +d[3], +d[4], +d[5]); z = tarihYaz(u, true) + " " + saatYaz(u); } else if (n != null) z = tarUzun(n) + ", " + tarGun(n) + (d[4] ? " " + d[4] + ":" + d[5] : ""); } const s = [al("SUMMARY") || "Olay", z, al("LOCATION")].filter(Boolean); return { ad: "Takvim olayı", sat: s, kop: s.join("\n") }; }

// ---- liste, yardım -----------------------------------------------------------------------------------------------------------------------------------------------------
{ const h = GRUP.find(x => x[0] === "hesap")[2]; h.splice(h.indexOf("kdv") + 1, 0, "oran"); h.splice(h.indexOf("usta") + 1, 0, "sekil", "elektrik"); h.push("yaziyla"); }
Object.assign(ALET_EK, { sekil: "metrekare daire cap ucgen silindir varil bidon tank depo litre desi kargo koli metrekup cevre", oran: "oranti ucte uclu kural dogru ters kac eder", elektrik: "watt vat kwh kilovat fatura cihaz klima isitici tuketim", yaziyla: "cek senet rakam yazi roma tutar makbuz", usta: "fayans boya parke beton sap duvar kagidi tugla bims briket perde tul kumas merdiven basamak" });
ALET_EK.tarih += " dogum gunu yil donumu"; ALET_EK.sayac += " koli hedef duzine";
const YARDIM8 = {
  sekil: "Üstten şekli seç, ölçüleri metre ya da santimetre olarak yaz. Odanın metrekaresini, kolinin desisini, bidonun kaç litre aldığını bulur.",
  oran: "Bildiğin iki sayıyı üste, sormak istediğini alta yaz. “Artınca artar”: 3 kilosu 120 lira ise 5 kilosu. “Artınca azalır”: 3 işçi 8 günde bitiriyorsa 4 işçi.",
  elektrik: "Cihazın etiketindeki vat (W) değerini ve günde kaç saat çalıştığını yaz. Faturandaki 1 kWh fiyatını da yazarsan ayda kaç lira tuttuğunu gösterir. Yaklaşıktır.",
  yaziyla: "Tutarı yaz; çek ve senede yazılacak yazılı hali çıkar, dokununca kopyalanır. Tam sayıların Roma rakamını, XIV gibi yazılan Roma rakamının da kaç olduğunu gösterir."
};
Object.assign(YARDIM, YARDIM8);
for (const a in YARDIM8) { const t = ALET[a], c = t.ciz; t.ciz = p => { const h = c.call(t, p), i = h.indexOf("</h1>") + 5; return h.slice(0, i) + yuv("yardim", "bilgi", "Nasıl kullanılır") + h.slice(i); }; }

const EK8_EYLEM = {
  sektur: d => { if (!SEKIL[d.v]) return; K.sekil.s = d.v; kaydet(); ciz(); }, sekbir: d => { K.sekil.u = d.v; kaydet(); ciz(); }, sekpaylas: () => { const r = S.sekil, t = SEKIL[K.sekil.s]; if (r) yerel("paylas", `${t.ad} (${t.al.filter(a => K.sekil.v[a[0]]).map(a => a[1].replace(/ \(.*/, "") + " " + K.sekil.v[a[0]] + " " + K.sekil.u).join(", ")})\n${r.alt}: ${r.bas}\n` + r.r.map(x => x[0] + ": " + x[1]).join("\n")); },
  oranyon: d => { K.oran.y = d.v; kaydet(); ciz(); }, oranpaylas: () => { if (S.oran) yerel("paylas", S.oran); }, elkhazir: d => { K.elk.w = d.v; kaydet(); ciz(); $("#el_w").value = d.v; }, elkpaylas: () => { if (S.elk) yerel("paylas", S.elk); },
  kural: d => { const x = K.kura.l[d.i], e = K.kura.ad; if (!x) return; K.kura.ad = x.m; kaydet(); ciz(); $("#f_kad").value = x.m; if (e.trim() && e.trim() !== x.m) serit("“" + x.ad + "” geldi", "Geri al", () => { K.kura.ad = e; kaydet(); ciz(); }); },
  kuralsil: d => { const e = K.kura.l.slice(); K.kura.l.splice(d.i, 1); kaydet(); ciz(); serit("Liste silindi", "Geri al", () => { K.kura.l = e; kaydet(); ciz(); }); },
  kurasakla: () => { if (kuraAd().length < 2) { serit("Önce isimleri yaz"); return; } if (diz(K.kura.l).length >= 30) { serit("En çok 30 liste saklanır. Birini sil."); return; } pencere("kural", `<h2>Listenin adı</h2><form id="g_kural">${alan("f_kladi", "Ad", "", 'maxlength="40" placeholder="Halı saha"')}<button class="ana genis">Sakla</button></form>`); $("#f_kladi").focus(); },
  notsabit: () => { const x = notBul(S.notid); if (!x) return; x.s = !x.s; kaydet(); ciz(); serit(x.s ? "Not üste sabitlendi" : "Üstten indirildi"); }, notses: () => { S.notses = S.notid; yerel("sesAra", "Notunu söyle"); },
  zamart: d => { const x = K.zam.find(q => q.id === d.v); if (!x || !x.b) return; if (zamKalan(x) > 24 * 3600000) { serit("En çok 24 saat"); return; } x.b += 60000; x.s = Math.min(864e5, Math.max(x.s, zamKalan(x))); kaydet(); alarmEsle(); ciz(); },
  zamhazir: d => { const h = K.hazir[d.i]; if (!h) return; bipHazir(); const x = zamYeni(h.ad, h.s); x.b = Date.now() + x.s; K.zam.push(x); kaydet(); zamKur(); alarmEsle(); zamIzinSor(); ciz(); }, hazduz: hazPenceresi, hazsil: d => { K.hazir.splice(d.i, 1); kaydet(); if (K.hazir.length) hazPenceresi(); else pencereKapat(); },
  yztop: () => { const r = yaziTopla(S.yz); if (!r.l.length) { serit("Yazıda sayı yok"); return; } pencere("yztop", `<h2>${sayi(r.t, 4)}</h2><p class="not">${r.l.length} sayının toplamı: ${kac(r.l.slice(0, 40).map(x => sayi(x, 4)).join(" + "))}${r.l.length > 40 ? " …" : ""}</p><button class="ana genis" data-a="kopya" data-v="${sayi(r.t, 4)}">Kopyala</button><button class="iki genis" data-a="kapat">Kapat</button>`); },
  yzbul: () => { if (!S.yz) { serit("Önce bir yazı yaz"); return; } pencere("yzbul", `<h2>Bul ve değiştir</h2><form id="g_yzbul">${alan("f_yzb1", "Bu yazıyı bul", "")}${alan("f_yzb2", "Yerine bunu yaz (silmek için boş bırak)", "")}<button class="ana genis">Hepsini değiştir</button></form>`); $("#f_yzb1").focus(); }
};
const EK8_GIRDI = {
  sekil: x => { K.sekil.v[x.dataset.k] = x.value; kaydet(); $("#t_sek").innerHTML = sekilSonuc(); }, oran: x => { K.oran[x.dataset.k] = x.value; kaydet(); $("#t_oran").innerHTML = oranSonuc(); }, elk: x => { K.elk[x.dataset.k] = x.value; kaydet(); $("#t_elk").innerHTML = elkSonuc(); },
  f_yzy: x => { S.yzy = x.value; $("#t_yzy").innerHTML = yaziylaSonuc(); }, f_nara: x => { S.nara = x.value; $("#t_notl").innerHTML = notListe(); }, f_ssor: x => { S.ssor = x.value; const l = $("#t_sl"); if (l) l.innerHTML = saatListe(); }
};
const EK8_DEGIS = { f_kdus: x => { K.kura.dus = x.checked; kaydet(); } };
const EK8_GONDER = {
  g_kural: () => { const ad = deger("f_kladi").trim(); if (!ad) { serit("Bir ad yaz"); return; } const m = kuraAd().join("\n"), i = (K.kura.l = diz(K.kura.l)).findIndex(x => sade(x.ad) === sade(ad)); if (i >= 0) K.kura.l[i] = { ad, m }; else K.kura.l.push({ ad, m }); kaydet(); pencereKapat(); ciz(); serit("Liste saklandı"); },
  g_yzbul: () => { const a = deger("f_yzb1"), r = yaziDegistir(S.yz || "", a, deger("f_yzb2")); if (!a) { serit("Bulunacak yazıyı yaz"); return; } if (!r.n) { serit("Bu söz yazıda yok"); return; } pencereKapat(); const e = yaziKoy(r.m); serit(r.n + " yerde değişti", "Geri al", () => yaziKoy(e)); }
};
{ const t = ALET.notlar, k = t.kapandi; t.kapandi = () => { if (k) k.call(t); if (!ustSayfa() || ustSayfa().ad !== "notduzen") S.nara = ""; }; const s = ALET.saat, sk = s.kapandi; s.kapandi = () => { sk.call(s); S.ssor = ""; }; }
/** Yana kayan düğmelerde seçili olan ekran dışında kalmasın. */
function cipGor() { $$("#ekran .cip.kay, #ekran .cip").forEach(c => { const x = c.querySelector(".sec"); if (x && c.scrollWidth > c.clientWidth + 4) c.scrollLeft = Math.max(0, x.offsetLeft - c.offsetLeft - (c.clientWidth - x.offsetWidth) / 2); }); }
for (const a of ["sekil", "usta", "elektrik"]) { const t = ALET[a], x = t.acildi, y = t.yenilendi; t.acildi = p => { if (x) x.call(t, p); cipGor(); }; t.yenilendi = p => { if (y) y.call(t, p); cipGor(); }; }
/** Arayüz 9'un eklediği kayıt alanları bozuksa düzeltir. */
function ek8Duzelt() {
  const s = nes8(K.sekil), v = {}; for (const a in nes8(s.v)) v[a] = yz8(s.v[a]); K.sekil = { s: SEKIL[s.s] ? s.s : "dik", u: s.u === "cm" ? "cm" : "m", v };
  const o = nes8(K.oran); K.oran = { y: o.y === "t" ? "t" : "d", a: yz8(o.a), b: yz8(o.b), c: yz8(o.c) }; const e = nes8(K.elk); K.elk = { w: yz8(e.w), s: yz8(e.s), g: yz8(e.g) || "30", n: yz8(e.n) || "1", f: yz8(e.f) };
  K.hazir = diz(K.hazir).filter(x => x && typeof x === "object" && x.s >= 1000 && x.s <= 864e5).slice(0, 20).map(x => ({ ad: yz8(x.ad).slice(0, 40) || "Süre", s: Number(x.s) }));
}
