"use strict";
/* Bakım ve belgeler: muayene, sigorta, kasko, vergi, yağ bakımı. K.bak: [{id, tur, ad, t: "YYYY-AA-GG" son gün, km: hedef kilometre}]. */
const BTUR = { muayene: ["Muayene", 24], sigorta: ["Trafik sigortası", 12], kasko: ["Kasko", 12], mtv: ["MTV", 6], egzoz: ["Egzoz ölçümü", 0], yag: ["Yağ bakımı", 12, 10000], lastik: ["Lastik değişimi", 6], diger: ["Başka", 12] };
const bakAd = b => b.tur === "diger" || !BTUR[b.tur] ? b.ad || "Hatırlatma" : BTUR[b.tur][0], bakSayi = n => Math.round(n).toLocaleString("tr-TR");
/** Kalan gün ve kilometre. k: "gecti", "yakin" (30 gün ya da 1.000 km içinde) ya da "iyi". bugun: "YYYY-AA-GG", km: şimdiki sayaç (bilinmiyorsa 0). */
function bakDurum(b, bugun, km) {
  const p = s => { const x = s.split("-").map(Number); return Date.UTC(x[0], x[1] - 1, x[2]); }, gun = b.t ? Math.round((p(b.t) - p(bugun)) / 864e5) : null, kal = b.km > 0 && km > 0 ? b.km - km : null, m = [];
  if (gun != null) m.push(gun < 0 ? -gun + " gün geçti" : gun === 0 ? "bugün son gün" : gun === 1 ? "yarın son gün" : gun + " gün kaldı"); if (kal != null) m.push(kal <= 0 ? bakSayi(-kal) + " km geçti" : bakSayi(kal) + " km kaldı");
  const gecti = gun != null && gun < 0 || kal != null && kal <= 0; return { k: gecti ? "gecti" : gun != null && gun <= 30 || kal != null && kal <= 1000 ? "yakin" : "iyi", gun, kal, metin: m.join(" · ") };
}
/** Gün metnine ay ekler; ayın sonu taşarsa o ayın son günü. */
function ayEkle(t, ay) { const x = t.split("-").map(Number), d = new Date(Date.UTC(x[0], x[1] - 1 + ay, 1)), son = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(), p = n => String(n).padStart(2, "0"); return d.getUTCFullYear() + "-" + p(d.getUTCMonth() + 1) + "-" + p(Math.min(x[2], son)); }
if (typeof module !== "undefined") module.exports = { bakDurum, ayEkle };

/** Sayaç tahmini: yakıt ya da masraf kaydındaki son kilometre ve ondan sonraki yollar. Kayıt yoksa 0. */
const tahKm = () => { const s = K.mas.filter(x => x.km > 0).sort((a, b) => b.z - a.z || b.km - a.km)[0]; return s ? Math.round(s.km + YOL.filter(y => y.b > s.z).reduce((t, y) => t + y.km, 0)) : 0; };
const bakSira = () => { const g = gunMetni(Date.now()), km = tahKm(), o = { gecti: 0, yakin: 1, iyi: 2 }; return K.bak.map(b => ({ b, d: bakDurum(b, g, km) })).sort((x, y) => o[x.d.k] - o[y.d.k] || (x.d.gun == null ? 9e9 : x.d.gun) - (y.d.gun == null ? 9e9 : y.d.gun)); };
const bakGun = t => { const x = t.split("-").map(Number); return tarihYaz(new Date(x[0], x[1] - 1, x[2]).getTime(), true); };
const bakOzet = () => { const l = bakSira(); if (!l.length) return "Muayene, sigorta ve bakım günlerini yaz, yaklaşınca haber vereyim"; const a = l.filter(x => x.d.k !== "iyi"); return a.length ? bakAd(a[0].b) + ": " + a[0].d.metin + (a.length > 1 ? ", " + (a.length - 1) + " tane daha" : "") : "Sıradaki: " + bakAd(l[0].b) + (l[0].d.metin ? ", " + l[0].d.metin : ""); };
function bakimS() {
  const l = bakSira(), km = tahKm(); S.bl = l.map(x => x.b);
  return `${ust("Bakım ve belgeler", yuv("byeni", "arti", "Ekle"))}${l.length ? `<div class="grp">${l.map((x, i) => `<button class="sat" data-a="bac" data-v="${i}"><span><b>${kac(bakAd(x.b))}</b><small class="${x.d.k === "iyi" ? "" : x.d.k === "gecti" ? "uyari" : "yakin"}">${kac([x.b.t ? bakGun(x.b.t) : "", x.b.km ? bakSayi(x.b.km) + " km" : ""].filter(Boolean).join(" · ") + (x.d.metin ? " → " + x.d.metin : ""))}</small></span>${ik("ok").replace("<svg", '<svg class="ok"')}</button>`).join("")}</div><p class="not">${km ? "Sayaç yaklaşık " + bakSayi(km) + " km: son yakıt ya da masraf kaydındaki kilometreden ve sonraki yollardan hesaplanır." : "Kilometreye göre hatırlatma için yakıt alırken sayacı da yaz."} Son 30 gün ya da 1.000 km kalınca uygulamayı açtığında haber veririm.</p>` : bos("anahtar", "Günü kaçmasın", "Muayene, sigorta, kasko, vergi ve yağ bakımının son gününü yaz. Yaklaşınca uygulamayı açtığında haber veririm.", '<button class="ana" data-a="byeni">İlkini ekle</button>')}${bakEk()}`;
}
function bakForm() {
  const f = S.bf, t = BTUR[f.tur];
  pencere("bakim", `<h2>${f.id ? "Düzelt" : "Hatırlatma ekle"}</h2>${cipler("btur", Object.keys(BTUR).map(k => [k, BTUR[k][0]]), f.tur, true)}${f.tur === "diger" ? alan("b_ad", "Adı", f.ad, 'placeholder="Zincir, akü, cam filmi" maxlength="40"') : ""}${alan("b_t", f.tur === "yag" || f.tur === "lastik" ? "En geç şu gün" : "Son gün", f.t, 'type="date"')}${t[2] || f.tur === "lastik" || f.tur === "diger" ? alan("b_km", "Şu kilometrede (istersen)", f.km, 'inputmode="numeric" placeholder="' + (tahKm() ? bakSayi(tahKm() + (t[2] || 10000)) : "135.000") + '"') : ""}<button class="ana genis" data-a="bkay">Kaydet</button>${f.id ? '<div class="cift"><button class="iki" data-a="byapildi">Yapıldı, yenisini kur</button><button class="iki uyari" data-a="bsil">Sil</button></div>' : ""}`);
}
const bakOku = () => { const f = S.bf, v = id => { const e = $("#" + id); return e ? e.value : null; }; for (const [k, id] of [["ad", "b_ad"], ["t", "b_t"], ["km", "b_km"]]) if (v(id) != null) f[k] = v(id); };
/** Günde bir kez, yaklaşan ya da geçen varsa söyler. */
function bakUyar() { const g = gunMetni(Date.now()), a = bakSira().filter(x => x.d.k !== "iyi"); if (!a.length || K.bakGun === g || D.acik || S.pencere) return; K.bakGun = g; kaydet(); serit(bakOzet(), "Aç", () => sayfaAc("bakim")); }
/** "Muayene ne zaman?" */
function bakSoyle(s) { const m = /(muayene|sigorta|kasko|mtv|vergi|egzoz|yag|lastik|bakim)/.exec(s); if (!m || !/(ne zaman|kac gun|kaldi|bitiyor|doluyor)/.test(s)) return false; const k = { vergi: "mtv", bakim: "yag" }[m[1]] || m[1], x = bakSira().find(q => q.b.tur === k || k === "egzoz" && EGZ(q.b)); if (x) de(bakAd(x.b) + ": " + (x.b.t ? bakGun(x.b.t) + ", " : "") + x.d.metin); else { de(BTUR[k][0] + " kayıtlı değil"); sayfaAc("bakim"); } return true; }
const BAK_EYLEM = {
  bakac: () => sayfaAc("bakim"), byeni: () => { const v = Object.keys(BTUR).find(k => k === "diger" || !K.bak.some(b => b.tur === k)); S.bf = { tur: v, ad: "", t: "", km: "" }; bakForm(); }, btur: d => { bakOku(); S.bf.tur = d.v; bakForm(); },
  bac: d => { const b = S.bl[d.v]; S.bf = { id: b.id, tur: b.tur, ad: b.ad || "", t: b.t || "", km: b.km ? String(b.km) : "" }; bakForm(); },
  bkay: () => {
    bakOku(); const f = S.bf, km = Math.round(sayiOku(String(f.km || "").replace(/[.\s]/g, "")) || 0), ad = (f.ad || "").trim(); if (f.tur === "diger" && !ad) { serit("Bir ad yaz"); return; } if (!/^\d{4}-\d\d-\d\d$/.test(f.t || "") && !(km > 0)) { serit(BTUR[f.tur][2] || f.tur === "lastik" || f.tur === "diger" ? "Son günü ya da kilometreyi yaz" : "Son günü seç"); return; }
    const x = { id: f.id || Date.now().toString(36), tur: f.tur, t: /^\d{4}-\d\d-\d\d$/.test(f.t || "") ? f.t : "", km: km > 0 ? km : 0 }; if (f.tur === "diger") x.ad = ad; K.bak = K.bak.filter(b => b.id !== x.id && (f.tur === "diger" || b.tur !== f.tur)).concat(x); K.bakGun = ""; kay(); pencereKapat(); ciz(); const d = bakDurum(x, gunMetni(Date.now()), tahKm()); serit(d.metin ? bakAd(x) + ": " + d.metin : "Kaydedildi");
  },
  byapildi: () => { bakOku(); const f = S.bf, t = BTUR[f.tur], g = gunMetni(Date.now()), km = tahKm(); if (f.t) f.t = t[1] ? ayEkle(f.t > g ? f.t : g, t[1]) : ""; if (f.km) f.km = String((km || Math.round(sayiOku(String(f.km).replace(/[.\s]/g, "")) || 0)) + (t[2] || 10000)); bakForm(); serit(t[1] ? "Yeni günü kontrol et, sonra kaydet" : "Yeni belgedeki son günü seç, sonra kaydet"); },
  bsil: () => { const e = K.bak; K.bak = K.bak.filter(b => b.id !== S.bf.id); kay(); pencereKapat(); ciz(); serit("Silindi", "Geri al", () => { K.bak = e; kay(); ciz(); }); },
  sinirsec: () => pencere("sinir", `<h2>Hız uyarısı</h2><p class="not">Bu hızı geçince sesle uyarırım.</p>${cipler("sinirkoy", [[0, "Kapalı"]].concat([50, 70, 82, 90, 100, 110, 120, 130, 140].map(x => [x, String(x)])), K.sinir)}`), sinirkoy: d => { K.sinir = Number(d.v); kay(); pencereKapat(); ciz(); hizYaz(); serit(K.sinir ? K.sinir + " km/sa geçilince uyarırım" : "Hız uyarısı kapalı"); }
};
