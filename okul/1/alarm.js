"use strict";
/* Kartal Alarmı ve akşam hatırlatması. Vakitleri Android kurar; burada ayarı ve kapatma sorusu var. */
const alarmYazi = () => { const z = Number(yerel("alarmSonraki") || 0); if (!K.alarm.acik) return "Kapalı"; if (!z) return K.alarm.gun.length ? "Kurulamadı" : "En az bir gün seç"; const g = gunYaz(new Date(z)); return "Sıradaki: " + gunAdi(g) + " " + saatYaz(z); };
const alarmKur = () => { yerel("alarmYaz", JSON.stringify(K.alarm)); };
/** Haftanın her günü için o günün dersleri ve özel eşyası */
function aksamKur() {
  const yazi = GUNAD.map((x, i) => { const l = K.ders["g" + i] || []; if (!l.length) return ""; const e = []; l.forEach(d => (K.canta.derse[d] || DCANTA[d] || []).forEach(z => { if (!/kitabı|defteri/i.test(z) && !e.includes(z)) e.push(z); })); return "Yarın " + x + ": " + Array.from(new Set(l)).join(", ") + (e.length ? ". Unutma: " + e.join(", ") + "." : "."); });
  yerel("aksamYaz", JSON.stringify({ acik: K.anne.aksam && programVar(), saat: K.anne.aksaat, yazi, atla: K.alarm.atla }));
}
const SES = [["", "Telefonun alarmı"], ["kayit", "Ailemin sesi"], ["sarki", "Seçtiğim şarkı"]];
SAYFA.alarm = {
  ciz: () => { const a = K.alarm; return ust("Kartal Alarmı") + `<div class="grp">${anahtar("al_acik", "Okul sabahı uyandır", alarmYazi(), a.acik)}<label class="sat"><span><b>Saat</b></span><input type="time" id="al_saat" class="saatg" value="${kac(a.saat)}"></label></div><h2 class="bs">Günler</h2><div class="cip">${GK.map((x, i) => `<button data-a="algun" data-v="${i}" class="${a.gun.includes(i) ? "sec" : ""}" aria-pressed="${a.gun.includes(i)}">${x}</button>`).join("")}</div><h2 class="bs">Uyandıran ses</h2><div class="grp">${SES.map(x => `<button class="sat" data-a="alses" data-v="${x[0]}"><span><b>${x[1]}</b><small>${x[0] === "kayit" ? yerel("sesVar", "kayit") ? "Kayıt hazır" : "Dokun ve kaydet: “Günaydın, hadi kalk!”" : x[0] === "sarki" ? yerel("sesVar", "sarki") ? "Şarkı hazır" : "Telefondan bir şarkı seç" : "Her zaman çalışır"}</small></span>${a.ses === x[0] ? ik("tamam") : ""}</button>`).join("")}</div>${a.ses === "kayit" ? `<div class="cift"><button class="iki" data-a="alkay">${S.kayit ? "Bitir" : "Yeniden kaydet"}</button><button class="iki" data-a="aldinle" data-v="kayit">Dinle</button></div>` : a.ses === "sarki" ? `<div class="cift"><button class="iki" data-a="alsarki">Başka şarkı</button><button class="iki" data-a="aldinle" data-v="sarki">Dinle</button></div>` : ""}<button class="iki genis" data-a="aldene">Şimdi dene</button>${yerel("alarmKesin") === false ? `<button class="gun" data-a="alkesin">Tam vaktinde çalması için izin ver</button>` : ""}${yerel("izinVar", "bildirim") === false ? `<button class="gun" data-a="albil">Ekranda görünmesi için bildirim izni ver</button>` : ""}<p class="not">Ses yavaş yavaş yükselir, en çok beş dakika çalar. Resmî tatillerde ve Anne Baba Köşesi'ne yazılan tatillerde çalmaz. Telefon kapalıysa çalmaz.</p>`; },
  kapandi: () => { if (S.kayit) { S.kayit = false; yerel("kaydetBitir"); } yerel("sesDur"); }
};
// ---- çalıyor ----
function calSoru() { const a = 2 + rast(4), b = 2 + rast(8), s = [a * b], l = [a * b + a, a * b - a, a * b + 1, a * (b + 2)]; kar(l).forEach(x => { if (s.length < 4 && x > 0 && !s.includes(x)) s.push(x); }); return { a, b, s: kar(s), y: 0 }; }
SAYFA.caliyor = { tam: true, geri: () => true, ciz: () => { const q = S.cal || (S.cal = calSoru()), h = new Date(); return `<div class="orta">${kahBuyuk(150)}<h1 style="font-size:3.2rem">${iki(h.getHours())}:${iki(h.getMinutes())}</h1><p style="font-size:1.3rem;font-weight:700">Günaydın${K.profil.ad ? ", " + kac(K.profil.ad) : ""}!</p><p class="soru">${q.a} × ${q.b} = ?</p><div class="secn" style="width:100%;max-width:440px">${q.s.map(x => `<button data-a="calyanit" data-v="${x}">${x}</button>`).join("")}</div><button class="bag tek" data-a="calsus">Büyük: sustur</button></div>`; } };
function caliyorAc() { if (S.pencere) pencereKapat(); if (S.yol.some(y => y.ad === "caliyor")) return; S.cal = null; S.sekme = "bugun"; S.yol = []; sayfaAc("caliyor"); kilitBak(); }
const calBit = () => { yerel("alarmSus"); S.cal = null; S.yol = []; S.sekme = "bugun"; ciz(); kilitBak(); };
window.alarmCaldi = () => caliyorAc(); window.alarmSustu = () => { if (S.yol.some(y => y.ad === "caliyor")) { S.cal = null; S.yol = []; ciz(); kilitBak(); } };
window.kayitBasladi = v => { S.kayit = !!v; if (!v) serit("Mikrofon açılamadı"); ciz(); }; window.kayitBitti = () => { S.kayit = false; if (S.yol.length) ciz(); serit("Kaydedildi"); };
window.sarkiGeldi = v => { if (v) K.alarm.ses = "sarki"; serit(v ? "Şarkı hazır" : "Şarkı açılamadı. En çok 30 MB olabilir."); alarmDegisti(); };
window.sesBasladi = v => { if (!v) serit("Ses bulunamadı"); };
const alarmDegisti = () => { kaydet(); alarmKur(); if (S.yol.length && ustSayfa().ad === "alarm") ciz(); };
Object.assign(EYLEM, {
  algun: d => { const g = K.alarm.gun, n = Number(d.v), i = g.indexOf(n); if (i < 0) g.push(n); else g.splice(i, 1); alarmDegisti(); }, alses: d => { K.alarm.ses = d.v; alarmDegisti(); if (d.v && !yerel("sesVar", d.v)) EYLEM[d.v === "kayit" ? "alkay" : "alsarki"](); },
  alkay: () => { if (S.kayit) yerel("kaydetBitir"); else izin("mikrofon", v => { if (v) yerel("kaydet"); }); }, alsarki: () => yerel("sarkiSec"), aldinle: d => yerel("sesCal", d.v), aldene: () => { yerel("alarmDene"); }, alkesin: () => yerel("ayarAc", "uygulama"), albil: () => izin("bildirim", () => ciz()),
  calyanit: d => { const q = S.cal; if (Number(d.v) === q.a * q.b) { yildizVer(1, "alarm"); calBit(); serit("Harika! Uyandın, 1 yıldız senin."); } else { S.cal = calSoru(); ciz(); serit(q.a + " × " + q.b + " = " + q.a * q.b + ". Bir daha dene!"); } }, calsus: () => calBit()
});
Object.assign(DEGIS, { al_acik: x => { K.alarm.acik = x.checked; if (x.checked) izin("bildirim", () => alarmDegisti()); alarmDegisti(); }, al_saat: x => { if (x.value) K.alarm.saat = x.value; alarmDegisti(); } });
