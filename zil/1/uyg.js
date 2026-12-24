"use strict";
/* Tatlı Zil — arayüz. Süreler milisaniye; dalga dizisi 10 ms'lik dilimler. */
const ARAYUZ = 1;
const ADIM = 10, EN_AZ = 500;
let P = null;                                            // açık ses {ad, sure, t:Uint8Array, bas, son, g0, g1, yer, gir, cik, guc}
const TUR = { zil: "Zil sesi", bildirim: "Bildirim sesi", alarm: "Alarm" };
const zaman = ms => { const s = ms / 1000, d = Math.floor(s / 60); return d + ":" + (s - d * 60 < 10 ? "0" : "") + (s - d * 60).toFixed(1).replace(".", ","); };
/** Kesip yuvarlamadan önce sınırlar. */
function sinirla() { P.bas = Math.max(0, Math.min(P.bas, P.sure - EN_AZ)); P.son = Math.max(P.bas + EN_AZ, Math.min(P.son, P.sure)); }
/** En coşkulu uz ms: dilim enerjilerinin kayan toplamı; başlangıç en yakın sessiz dilime çekilir. */
function coskulu(t, uz) {
  const n = Math.round(uz / ADIM); if (t.length <= n) return 0; let s = 0, en = 0, yer = 0; for (let i = 0; i < t.length; i++) { s += t[i] * t[i]; if (i >= n) s -= t[i - n] * t[i - n]; if (i >= n - 1 && s > en * 1.0001) { en = s; yer = i - n + 1; } }
  let a = yer, v = 999; for (let i = Math.max(0, yer - 60); i <= Math.min(t.length - n, yer + 60); i++) if (t[i] < v) { v = t[i]; a = i; } return a * ADIM;
}
/** Seçimin en yüksek yerini tam güce çıkaran çarpan (en çok 6 kat). */
function tamGuc() { let m = 1; for (let i = Math.floor(P.bas / ADIM); i < P.son / ADIM && i < P.t.length; i++) m = Math.max(m, P.t[i]); return Math.min(6, Math.max(1, 250 / m)); }
const ayarJ = () => JSON.stringify({ gir: P.gir, cik: P.cik, guc: P.guc });
function sesAc(v) {
  const b = atob(v.tepe), t = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) t[i] = b.charCodeAt(i); const uz = Math.min(30000, v.sure), bas = v.sure > 40000 ? coskulu(t, uz) : 0;
  P = { ad: v.ad, sure: v.sure, t, bas, son: bas + uz, yer: -1, gir: 0, cik: v.sure > 40000 ? 1 : 0, guc: 1 }; sinirla(); P.g0 = 0; P.g1 = v.sure; if (P.g1 > 60000) { P.g0 = Math.max(0, P.bas - 15000); P.g1 = Math.min(P.sure, P.g0 + 60000); }
  if (v.kisaldi) serit("Ses uzun, ilk 20 dakikası açıldı");
}
window.cozuluyor = y => { S.coz = y; if (S.pencere !== "coz") pencere("coz", `<h2>Ses açılıyor</h2><div class="ilr"><i id="t_ilr"></i></div><p class="not">Uzun şarkılarda biraz sürebilir.</p>`); const i = $("#t_ilr"); if (i) i.style.width = y + "%"; };
window.cozuldu = (v, hata) => { if (S.pencere === "coz") pencereKapat(); if (!v) { serit(hata || "Ses açılamadı"); if (ustSayfa() && ustSayfa().ad === "kayit") sayfaGeri(); return; } sesAc(v); S.sekme = "yap"; S.yol = []; sayfaAc("kes"); };
window.calan = ms => { if (!P) return; P.yer = ms; if (ms < 0) P.caliyor = false; if (ustSayfa() && ustSayfa().ad === "kes") { masaCiz(); if (ms < 0) dugmeYaz(); } };

// ---- dalga masası ---------------------------------------------------------------------------------------------
let MT = null;
function masaCiz() {
  const el = $("#t_masa"); if (!el || !P) return; if (!MT || MT.el !== el) { const o = Math.min(3, window.devicePixelRatio || 1), r = el.getBoundingClientRect(); el.width = r.width * o; el.height = r.height * o; const c = el.getContext("2d"); c.setTransform(o, 0, 0, o, 0, 0); MT = { el, c, w: r.width, h: r.height }; }
  const { c, w, h } = MT, ar = P.g1 - P.g0, x = ms => (ms - P.g0) / ar * w, ust = 34, alt = h - 30, or = (ust + alt) / 2, yuk = (alt - ust) / 2 - 4; c.clearRect(0, 0, w, h);
  const xb = x(P.bas), xs = x(P.son); c.fillStyle = "rgba(255,122,89,.16)"; c.fillRect(xb, ust, xs - xb, alt - ust); c.font = "12px Roboto,sans-serif"; c.fillStyle = "#9CA0D6"; c.textAlign = "center";
  const ad = [100, 200, 500, 1000, 2000, 5000, 10000, 15000, 30000, 60000, 120000, 300000].find(a => a / ar * w > 58) || 600000; for (let t = Math.ceil(P.g0 / ad) * ad; t <= P.g1; t += ad) { const q = x(t); c.fillRect(q, alt, 1, 6); if (q > 18 && q < w - 18) c.fillText(ad < 1000 ? zaman(t) : Math.floor(t / 60000) + ":" + String(Math.round(t / 1000) % 60).padStart(2, "0"), q, h - 10); }
  const cb = 4, n = Math.floor(w / cb); for (let i = 0; i < n; i++) { const a = P.g0 + i * cb / w * ar, b = a + cb / w * ar, i0 = Math.floor(a / ADIM), i1 = Math.max(i0 + 1, Math.floor(b / ADIM)); let m = 0; for (let k = i0; k < i1 && k < P.t.length; k++) m = Math.max(m, P.t[k]); const ic = b > P.bas && a < P.son; let g = 1; if (ic) { g = P.guc; const u = (a - P.bas) / 1000, z = (P.son - a) / 1000; if (P.gir && u < P.gir) g *= Math.max(0, u / P.gir); if (P.cik && z < P.cik) g *= Math.max(0, z / P.cik); } const y = Math.max(1.5, Math.min(1, m / 255 * g) * yuk); c.fillStyle = ic ? "#FF7A59" : "#5D63B8"; c.fillRect(i * cb, or - y, cb - 1.5, y * 2); }
  c.fillStyle = "#fff"; for (const [q, u] of [[xb, true], [xs, false]]) { if (q < -20 || q > w + 20) continue; c.fillRect(q - 1.25, ust - 8, 2.5, alt - ust + 8); c.beginPath(); const ty = u ? ust - 14 : alt + 2; c.arc(q, ty, 13, 0, 7); c.fill(); c.fillStyle = "#1B1E4F"; c.beginPath(); if (u) { c.moveTo(q - 3, ty - 5); c.lineTo(q + 5, ty); c.lineTo(q - 3, ty + 5); } else { c.moveTo(q + 3, ty - 5); c.lineTo(q - 5, ty); c.lineTo(q + 3, ty + 5); } c.fill(); c.fillStyle = "#fff"; }
  if (P.yer >= 0) { const q = x(P.yer); c.fillStyle = "#FFE38A"; c.fillRect(q - 1, ust, 2, alt - ust); }
}
function sureYaz() { const y = (i, v) => { const x = $(i); if (x) x.textContent = v; }; y("#t_bas", zaman(P.bas)); y("#t_son", zaman(P.son)); y("#t_uz", sayi((P.son - P.bas) / 1000, 1) + " sn"); }
function dugmeYaz() { const o = $(".oyn"); if (o) { o.innerHTML = ik(P.caliyor ? "stop" : "cal"); o.setAttribute("aria-label", P.caliyor ? "Durdur" : "Dinle"); } }
function secimDegis() { sinirla(); if (P.caliyor) dinle(true); sureYaz(); masaCiz(); }
function dinle(yeniden, nereden) { P.caliyor = true; yerel("cal", P.bas, P.son, nereden == null ? P.bas : nereden, ayarJ()); dugmeYaz(); }
function durdur() { if (P) { P.caliyor = false; P.yer = -1; } yerel("dur"); dugmeYaz(); masaCiz(); }
/** Görünen pencereyi seçime göre yaklaştırır. */
function yakin(k, orta) { const o = orta == null ? (P.bas + P.son) / 2 : orta, ar = Math.max(2000, Math.min(P.sure, (P.g1 - P.g0) * k)), f = orta == null ? .5 : (o - P.g0) / (P.g1 - P.g0); P.g0 = Math.max(0, Math.min(P.sure - ar, o - ar * f)); P.g1 = P.g0 + ar; masaCiz(); }
function masaKur() {
  const el = $("#t_masa"), pt = new Map(); let tut = "", x0 = 0, g0 = 0, oynadi = false, ara = 0; const ms = v => P.g0 + (v.clientX - el.getBoundingClientRect().left) / MT.w * (P.g1 - P.g0), px = m => (m - P.g0) / (P.g1 - P.g0) * MT.w;
  const uzak = () => { const l = Array.from(pt.values()); return Math.max(30, Math.abs(l[0] - l[1])); };
  el.onpointerdown = v => {
    try { el.setPointerCapture(v.pointerId); } catch (x) {} pt.set(v.pointerId, v.clientX); if (pt.size === 2) { tut = "iki"; ara = uzak(); return; } if (pt.size > 2) return;
    const r = el.getBoundingClientRect(), x = v.clientX - r.left, y = v.clientY - r.top, db = Math.abs(x - px(P.bas)), ds = Math.abs(x - px(P.son)); oynadi = false; x0 = v.clientX; g0 = P.g0;
    tut = Math.min(db, ds) < 30 ? (Math.abs(db - ds) < 8 ? (y < r.height / 2 ? "bas" : "son") : db < ds ? "bas" : "son") : "kay";
  };
  el.onpointermove = v => {
    if (!pt.has(v.pointerId)) return; pt.set(v.pointerId, v.clientX);
    if (tut === "iki" && pt.size === 2) { const u = uzak(), l = Array.from(pt.values()), m = P.g0 + ((l[0] + l[1]) / 2 - el.getBoundingClientRect().left) / MT.w * (P.g1 - P.g0); yakin(ara / u, m); ara = u; oynadi = true; return; }
    if (Math.abs(v.clientX - x0) > 6) oynadi = true; if (!oynadi) return;
    if (tut === "bas") P.bas = Math.max(0, Math.min(ms(v), P.son - EN_AZ)); else if (tut === "son") P.son = Math.min(P.sure, Math.max(ms(v), P.bas + EN_AZ)); else if (tut === "kay") { const ar = P.g1 - P.g0; P.g0 = Math.max(0, Math.min(P.sure - ar, g0 - (v.clientX - x0) / MT.w * ar)); P.g1 = P.g0 + ar; }
    sureYaz(); masaCiz();
  };
  el.onpointerup = el.onpointercancel = v => { const t = tut; pt.delete(v.pointerId); if (pt.size) return; tut = ""; if ((t === "bas" || t === "son") && oynadi) { if (P.caliyor) dinle(true); } else if (t === "kay" && !oynadi && v.type === "pointerup") { const m = ms(v); if (m >= P.bas && m < P.son) dinle(false, m); } };
}
const kesS = { tam: true,
  ciz: () => `${ust(P ? P.ad : "Zil")}<div class="masa"><canvas id="t_masa" aria-label="Ses dalgası"></canvas></div>
  <div class="zs"><div><small>Başlangıç</small><span class="sy"><button class="yu" data-a="ince" data-k="bas" data-v="-100" aria-label="Biraz önce">${ik("eksi")}</button><b id="t_bas"></b><button class="yu" data-a="ince" data-k="bas" data-v="100" aria-label="Biraz sonra">${ik("arti")}</button></span></div><div><small>Bitiş</small><span class="sy"><button class="yu" data-a="ince" data-k="son" data-v="-100" aria-label="Biraz önce">${ik("eksi")}</button><b id="t_son"></b><button class="yu" data-a="ince" data-k="son" data-v="100" aria-label="Biraz sonra">${ik("arti")}</button></span></div></div>
  <div class="oynat"><button class="yak" data-a="yakin" data-v="1.7" aria-label="Uzaklaş">${ik("uzaklas")}</button><button class="oyn" data-a="oynat"></button><button class="yak" data-a="yakin" data-v="0.6" aria-label="Yaklaş">${ik("yaklas")}</button></div>
  <div class="altz"><p style="text-align:center"><b id="t_uz"></b></p>${cipler("uzun", [["cosku", "En coşkulu yer"], [10, "10 sn"], [20, "20 sn"], [30, "30 sn"], ["hep", "Tamamı"]], "", true)}</div>
  <div class="altd"><div class="cift" style="margin-top:0"><button class="iki" data-a="efekt">Ses ayarı</button><button class="ana" data-a="kaydetac">Zil yap</button></div></div>`,
  acildi() { MT = null; sureYaz(); dugmeYaz(); masaCiz(); masaKur(); }, yenilendi() { this.acildi(); }, kapandi() { if (P) durdur(); } };
const KAYAN = { gir: ["Yavaş başlasın", 0, 5, .5, v => v ? sayi(v, 1) + " sn" : "Kapalı"], cik: ["Yavaş bitsin", 0, 5, .5, v => v ? sayi(v, 1) + " sn" : "Kapalı"], guc: ["Ses gücü", .5, 6, .1, v => "%" + Math.round(v * 100)] };
const efektH = () => `<h2>Ses ayarı</h2><div class="ayr">${Object.keys(KAYAN).map(k => { const a = KAYAN[k]; return `<label class="alan"><span class="bs">${a[0]}<b id="t_${k}">${a[4](P[k])}</b></span><input class="kayd" type="range" data-g="kayan" data-d="kayanb" data-k="${k}" id="f_${k}" min="${a[1]}" max="${a[2]}" step="${a[3]}" value="${P[k]}"></label>`; }).join("")}</div><button class="iki genis" data-a="engur">En yüksek sese ayarla</button><button class="ana genis" data-a="kapat">Tamam</button>`;
function yapH() { return `<h2>Zili kaydet</h2>${bolme("tursec", [["zil", "Zil"], ["bildirim", "Bildirim"], ["alarm", "Alarm"]], S.tur)}<form id="g_yaz">${alan("f_zad", "Adı", S.zad)}<button class="ana genis" id="t_yazd">Kaydet</button></form>`; }
window.yazildi = v => {
  if (!v) { if (S.pencere === "yaz") { const d = $("#t_yazd"); d.disabled = false; d.textContent = "Kaydet"; } serit("Zil yazılamadı. Telefonda yer kalmamış olabilir"); return; }
  S.son = v; pencere("oldu", `<h2>${kac(v.ad)} hazır</h2><p class="not">Şimdi ne yapalım?</p>${secenekler(v)}<button class="bag tek" data-a="bitti">Bitti</button>`);
};
const secenekler = v => `<div class="grp">${satir("varsay", v.tur === "alarm" ? "calar" : v.tur === "bildirim" ? "bildir" : "zil", v.tur === "zil" ? "Telefonun zili yap" : v.tur === "bildirim" ? "Bildirim sesi yap" : "Alarm sesi yap", v.tur === "zil" ? "Bütün aramalarda bu çalar" : "")}${v.tur === "zil" ? satir("kisiye", "kisi", "Bir kişiye ata", "Yalnız o arayınca çalar") : ""}${satir("zpaylas", "paylas", "Paylaş", "WhatsApp'tan gönder")}</div>`;
function varsay() {
  const v = S.son; if (!v) return; if (!yerel("ayarIzni")) { S.varBek = true; pencere("izin", `<h2>Bir kez izin gerekiyor</h2><p class="not">Açılan ekranda “Sistem ayarlarını değiştirmeye izin ver”i aç ve buraya geri dön. Zil kendiliğinden ayarlanır.</p><button class="ana genis" data-a="izinver">İzin ekranını aç</button><button class="bag tek" data-a="kapat">Vazgeç</button>`, () => { }); return; }
  S.varBek = false; const o = yerel("varsayilan", v.uri, v.tur); pencereKapat(); serit(o ? { zil: "Telefonun zili oldu", bildirim: "Bildirim sesi oldu", alarm: "Alarm sesi oldu" }[v.tur] : "Ayarlanamadı. Telefonun ses ayarlarından “" + v.ad + "” adını seçebilirsin"); if (S.sekme === "zil") ciz();
}
window.ondeGeldi = () => { if (S.varBek && yerel("ayarIzni")) varsay(); };
window.arkaGitti = () => { if (P && P.caliyor) durdur(); S.zc = ""; };
window.kisiOldu = ad => { serit(ad ? ad + " arayınca bu çalacak" : "Kişiye atanamadı"); if (ad) pencereKapat(); };
window.zilBitti = () => { S.zc = ""; if (S.sekme === "zil" && !S.yol.length) ciz(); };
function zillerS() {
  const l = cozJ(yerel("zillerim"), []), vr = {}; for (const t in TUR) vr[t] = String(yerel("simdiki", t) || ""); S.zl = l;
  return `${ust("Zillerim")}${l.length ? Object.keys(TUR).map(t => { const m = l.filter(x => x.tur === t); return m.length ? `<h2 class="bs">${{ zil: "Zil sesleri", bildirim: "Bildirim sesleri", alarm: "Alarmlar" }[t]}</h2><div class="grp">${m.map(x => { const kul = vr[t].split("?")[0].endsWith("/" + x.uri.split("/").pop()); return `<div class="hz"><button class="pl" data-a="zcal" data-v="${kac(x.uri)}" aria-label="${S.zc === x.uri ? "Durdur" : "Çal"}">${ik(S.zc === x.uri ? "stop" : "cal")}</button><button class="og" data-a="zmenu" data-v="${kac(x.uri)}"><b>${kac(x.ad)}</b><small>${kul ? "Şu an kullanılıyor · " : ""}${sayi(x.sure / 1000, 1)} sn · ${tarihYaz(x.z)}</small></button></div>`; }).join("")}</div>` : ""; }).join("") : bos("zil", "Henüz zil yok", "Telefonundaki bir şarkıyı aç, beğendiğin yeri kes.", '<button class="ana" data-a="sekme" data-v="yap">Zil yap</button>')}`;
}
const kayitS = { ciz: () => `${ust("Kendi sesin")}<div class="kyd"><div class="hal" id="t_kh">0:00</div><p class="not" id="t_kn">${S.kyt ? "Kaydediliyor" : "Hazır olunca başla"}</p><button class="ana" data-a="kayitdug">${S.kyt ? "Bitir" : "Kaydı başlat"}</button></div>`, kapandi() { clearInterval(S.kz); if (S.kyt) { S.kyt = 0; yerel("kayitBitir"); } } };

Tatli.baslat({
  id: "zil", ad: "Tatlı Zil", varsayilan: {},
  ikon: { zil: "M12 22a2 2 0 0 0 2-2h-4c0 1.100.9 2 2 2zm6-6v-5c0-3.100-1.600-5.600-4.500-6.300V4a1.500 1.500 0 0 0-3 0v.7C7.600 5.400 6 7.900 6 11v5l-2 2v1h16v-1z", bildir: "M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zM6 9h12v2H6zm8 5H6v-2h8zm4-6H6V6h12z", calar: "m22 5.700-4.600-3.900-1.300 1.500 4.600 3.900zM7.900 3.400 6.600 1.900 2 5.700l1.300 1.500zM12.500 8H11v6l4.700 2.900.8-1.200-4-2.400zM12 4a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 16a7 7 0 1 1 0-14 7 7 0 0 1 0 14z", kisi: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-2.700 0-8 1.300-8 4v2h16v-2c0-2.700-5.300-4-8-4z", muzik: "M12 3v10.600A4 4 0 1 0 14 17V7h4V3z", makas: "M9.600 7.600A4 4 0 1 0 7.600 9.600L10 12l-2.400 2.400a4 4 0 1 0 2 2L12 14l7 7h3v-1zM6 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0 12a2 2 0 1 1 0-4 2 2 0 0 1 0 4zM19 3l-6 6 2 2 7-7V3z", yaklas: "M15.500 14h-.8l-.3-.3a6.500 6.500 0 1 0-.7.7l.3.3v.8l5 5 1.500-1.500zm-6 0a4.500 4.500 0 1 1 0-9 4.500 4.500 0 0 1 0 9zM12 10h-2v2H9v-2H7V9h2V7h1v2h2z", uzaklas: "M15.500 14h-.8l-.3-.3a6.500 6.500 0 1 0-.7.7l.3.3v.8l5 5 1.500-1.500zm-6 0a4.500 4.500 0 1 1 0-9 4.500 4.500 0 0 1 0 9zM7 9h5v1H7z" },
  sekmeler: [
    { id: "yap", ad: "Zil yap", ikon: "makas", ciz: () => `${ust("Tatlı Zil")}${guncelKart()}<div class="kap"><div class="dalga" aria-hidden="true">${[14, 26, 40, 22, 34, 66, 84, 58, 96, 72, 88, 50, 30, 42, 20, 34, 16].map((h, i) => `<i class="${i > 4 && i < 12 ? "s" : ""}" style="height:${h}%"></i>`).join("")}</div><h2>Şarkının en güzel yerini zil yap</h2><p>Telefonundaki bir şarkıyı ya da videoyu seç.</p><button class="ana" data-a="sec">${ik("muzik")}Ses ya da video seç</button><button class="iki" data-a="kayitac">${ik("mik")}Kendi sesimi kaydet</button></div>${P ? `<div class="grp">${satir("devam", "makas", "Kaldığın yer", P.ad)}</div>` : ""}<p class="not">WhatsApp'tan gelen bir sesi ya da galerideki bir videoyu “Paylaş” deyip Tatlı Zil'i seçerek de açabilirsin. Spotify ve YouTube Müzik'ten indirilen şarkılar kilitlidir, açılmaz.</p>` },
    { id: "zil", ad: "Zillerim", ikon: "zil", ciz: zillerS }, { id: "ayar", ad: "Ayarlar", ikon: "ayar", ciz: () => ust("Ayarlar") + guncelKart() + temelAyarlar() }],
  sayfalar: { kes: kesS, kayit: kayitS }, mesgul: () => !!S.yol.length,
  eylem: {
    sec: () => yerel("sec"), devam: () => sayfaAc("kes"), kayitac: () => { S.kyt = 0; sayfaAc("kayit"); },
    kayitdug: () => { if (S.kyt) { S.kyt = 0; clearInterval(S.kz); yerel("kayitBitir"); window.cozuluyor(0); return; } izin("mikrofon", v => { if (!v) return; if (yerel("kayitBasla") === false) { serit("Kayıt başlamadı. Mikrofon başka yerde açık olabilir"); return; } S.kyt = Date.now(); ciz(); S.kz = setInterval(() => { const h = $("#t_kh"); if (!h) return; const s = Math.floor((Date.now() - S.kyt) / 1000); h.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); h.style.borderColor = `rgba(255,122,89,${Math.min(1, .15 + 1.6 * (yerel("kayitGuc") || 0))})`; }, 120); }); },
    oynat: () => { if (P.caliyor) durdur(); else dinle(); }, ince: d => { P[d.k] += Number(d.v); if (d.k === "bas") P.bas = Math.min(P.bas, P.son - EN_AZ); secimDegis(); }, yakin: d => yakin(Number(d.v)),
    uzun: d => { if (d.v === "hep") { P.bas = 0; P.son = P.sure; } else if (d.v === "cosku") { const uz = Math.min(P.sure, Math.max(5000, Math.min(40000, P.son - P.bas))); P.bas = coskulu(P.t, uz); P.son = P.bas + uz; } else P.son = P.bas + Number(d.v) * 1000; if (P.son > P.sure) { P.bas = Math.max(0, P.bas - (P.son - P.sure)); P.son = P.sure; } const ar = Math.min(P.sure, Math.max(P.g1 - P.g0, (P.son - P.bas) * 1.3)); if (P.bas < P.g0 || P.son > P.g1) { P.g0 = Math.max(0, Math.min(P.sure - ar, P.bas - (ar - P.son + P.bas) / 2)); P.g1 = P.g0 + ar; } secimDegis(); },
    efekt: () => pencere("efekt", efektH(), () => { masaCiz(); }), engur: () => { P.guc = Math.round(tamGuc() * 10) / 10; $("#f_guc").value = P.guc; $("#t_guc").textContent = KAYAN.guc[4](P.guc); masaCiz(); if (P.caliyor) dinle(true); else dinle(); },
    kaydetac: () => { durdur(); S.tur = S.tur || "zil"; S.zad = S.zad && S.zadIc === P.ad ? S.zad : P.ad.slice(0, 40); S.zadIc = P.ad; pencere("yaz", yapH()); }, tursec: d => { S.tur = d.v; S.zad = deger("f_zad"); pencere("yaz", yapH()); },
    varsay, izinver: () => { if (yerel("ayarAc", "yaz") === false) serit("Ayar ekranı açılamadı"); }, kisiye: () => yerel("kisiye", S.son.uri), zpaylas: () => yerel("zilPaylas", S.son.uri), bitti: () => { pencereKapat(); S.yol = []; S.sekme = "zil"; ciz(); },
    zcal: d => { if (S.zc === d.v) { S.zc = ""; yerel("dur"); } else { S.zc = d.v; yerel("zilCal", d.v); } ciz(); }, zmenu: d => { S.son = S.zl.find(x => x.uri === d.v); pencere("zmenu", `<h2>${kac(S.son.ad)}</h2>${secenekler(S.son)}<button class="bag tek uyari" data-a="zsil">Sil</button>`); },
    zsil: () => { const v = S.son; sor("“" + v.ad + "” silinsin mi?", "Sil", () => { yerel("dur"); S.zc = ""; serit(yerel("zilSil", v.uri) ? "Silindi" : "Silinemedi"); ciz(); }, "Kullanılıyorsa telefon kendi ziline döner. Geri alınamaz."); }
  },
  girdi: { kayan: x => { const k = x.dataset.k; P[k] = Number(x.value); $("#t_" + k).textContent = KAYAN[k][4](P[k]); masaCiz(); } }, degis: { kayanb: () => { if (P.caliyor) dinle(true); } },
  gonder: { g_yaz: () => { const ad = deger("f_zad").trim(); if (!ad) { serit("Bir ad yaz"); return; } S.zad = ad; const d = $("#t_yazd"); d.disabled = true; d.textContent = "Yazılıyor…"; yerel("zilYaz", ad, S.tur, P.bas, P.son, ayarJ()); } },
  niyet: n => { if (n === "dosya" && !P) window.cozuluyor(0); }
});
