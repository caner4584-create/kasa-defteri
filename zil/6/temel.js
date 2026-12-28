"use strict";
/* Tatlı uygulamalarının ortak arayüz temeli: kayıt, sayfalar, pencereler, ayarlar, yedek, güncelleme.
   Uygulama uyg.js'te Tatli.baslat({...}) çağırır; Android işleri window.Yerel (KopruTemel + Kopru) üzerinden. */
const Y = window.Yerel || {}, KOPRU = typeof Y.kopruSurum === "function" ? Y.kopruSurum() : 1;
const $ = (s, k) => (k || document).querySelector(s), $$ = (s, k) => Array.from((k || document).querySelectorAll(s));
const kac = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const yerel = (ad, ...a) => { try { return typeof Y[ad] === "function" ? Y[ad](...a) : undefined; } catch (x) { return undefined; } };
const yerelVar = ad => typeof Y[ad] === "function";
const cozJ = (m, y) => { try { const v = JSON.parse(m); return v == null ? y : v; } catch (x) { return y; } };
const GUN = 86400000, SAAT = 3600000;
const IK = {
  geri: "M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z", kapat: "M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z", arti: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z", eksi: "M5 11h14v2H5z", ok: "M9.3 6 8 7.4 12.6 12 8 16.6 9.3 18l6-6z",
  tamam: "M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z", ara: "M15.5 14h-.8l-.3-.3a6.5 6.5 0 1 0-.7.7l.3.3v.8l5 5 1.5-1.5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z", daha: "M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z", ayar: "M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.3 7.3 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.3 7.3 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.3 7.3 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7.3 7.3 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z",
  paylas: "M18 16a3 3 0 0 0-2 .8l-7.1-4.2a3.3 3.3 0 0 0 0-1.4L16 7.1a3 3 0 1 0-1-2.1l.1.7L8 9.8a3 3 0 1 0 0 4.4l7.1 4.2-.1.6a3 3 0 1 0 3-3z", kopya: "M16 1H4a2 2 0 0 0-2 2v14h2V3h12zm3 4H8a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11z", cop: "M6 19c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V7H6zM19 4h-3.500l-1-1h-5l-1 1H5v2h14z", kalem: "M3 17.2V21h3.800L17.800 9.900l-3.700-3.700zM20.700 7a1 1 0 0 0 0-1.400l-2.300-2.300a1 1 0 0 0-1.400 0l-1.800 1.800 3.700 3.700z",
  mik: "M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5.3-3c0 3-2.5 5.100-5.300 5.100S6.700 14 6.700 11H5c0 3.400 2.700 6.200 6 6.700V21h2v-3.300c3.300-.5 6-3.300 6-6.700z", cal: "M8 5v14l11-7z", dur: "M6 5h4v14H6zm8 0h4v14h-4z", stop: "M6 6h12v12H6z", yildiz: "M12 17.300 18.200 21l-1.600-7L22 9.200l-7.200-.6L12 2 9.200 8.600 2 9.200 7.500 14l-1.700 7z", yildizbos: "m22 9.200-7.200-.6L12 2 9.200 8.600 2 9.200 7.500 14l-1.700 7 6.200-3.700 6.200 3.700-1.600-7zM12 15.400l-3.800 2.300 1-4.300-3.300-2.900 4.400-.4L12 6.100l1.700 4 4.400.4-3.300 2.900 1 4.300z",
  konum: "M12 2a7 7 0 0 0-7 7c0 5.200 7 13 7 13s7-7.800 7-13a7 7 0 0 0-7-7zm0 9.500a2.500 2.500 0 1 1 0-5 2.500 2.500 0 0 1 0 5z", yazici: "M19 8H5a3 3 0 0 0-3 3v6h4v4h12v-4h4v-6a3 3 0 0 0-3-3zm-3 11H8v-5h8zM18 3H6v4h12z", bilgi: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2zm0-8h-2V7h2z", yenile: "M17.600 6.400A8 8 0 1 0 19.700 14h-2.100a6 6 0 1 1-1.400-6.200L13 11h7V4z", indir: "M19 9h-4V3H9v6H5l7 7zM5 18v2h14v-2z", kalp: "m12 21.400-1.500-1.300C5.400 15.400 2 12.300 2 8.500A5.400 5.400 0 0 1 7.500 3c1.700 0 3.400.8 4.500 2.100A6 6 0 0 1 16.500 3 5.400 5.400 0 0 1 22 8.500c0 3.800-3.400 6.900-8.500 11.500z"
};
const ik = ad => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IK[ad] || ""}"/></svg>`;
const kucuk = s => String(s || "").toLocaleLowerCase("tr");
const TRH = { ı: "i", ğ: "g", ü: "u", ş: "s", ö: "o", ç: "c", â: "a", î: "i", û: "u" };
const sade = s => kucuk(s).replace(/[ığüşöçâîû]/g, c => TRH[c]).replace(/i̇/g, "i").trim();
/** "1.250,50" · "1250.5" · "12,5" · "1,250.50" → sayı; okunmuyorsa ya da ayraçlar karışıksa null (yanlış tutar okumaktansa). */
function sayiOku(s) {
  s = String(s == null ? "" : s).replace(/[\s₺%]/g, ""); if (!s) return null;
  if (/^-?\d{1,3}(,\d{3})+\.\d*$/.test(s)) s = s.replace(/,/g, "");
  else if (s.includes(",")) { if (s.includes(".") && !/^-?\d{1,3}(\.\d{3})+,\d*$/.test(s)) return null; s = s.replace(/\./g, "").replace(",", "."); }
  else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : null;
}
const sayi = (n, k) => { const e = k == null ? 2 : k; return Number(n).toLocaleString("tr-TR", { minimumFractionDigits: 0, maximumFractionDigits: e }); };
/** Kuruşa yuvarlar; 5,025 gibi tam yarım kuruşlar kayan nokta yüzünden aşağı düşmesin. */
const kurus = n => Math.sign(n) * Math.round(Math.abs(n) * 100 + 1e-6) || 0;
const para = n => (kurus(n) / 100).toLocaleString("tr-TR", { minimumFractionDigits: Math.abs(kurus(n)) % 100 ? 2 : 0, maximumFractionDigits: 2 }) + " ₺";
const tarihYaz = (z, uzun) => new Date(z).toLocaleDateString("tr-TR", uzun ? { day: "numeric", month: "long", year: "numeric" } : { day: "numeric", month: "short" });
const saatYaz = z => new Date(z).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

const S = { sekme: "", yol: [], pencere: "", kay: {}, acik: null, yeniArayuz: false };
let K = {}, U = null, kaydetZ = 0, seritZ = 0;
function kaydet() { clearTimeout(kaydetZ); kaydetZ = setTimeout(yazSimdi, 250); }
function yazSimdi() { clearTimeout(kaydetZ); kaydetZ = 0; if (yerel("yaz", JSON.stringify(K)) === false) serit("Kaydedilemedi. Telefonda yer kalmamış olabilir."); }
/** Kayıt varsayılanla aynı biçimde mi: bozuk yedek ya da dosya uygulamayı açılmaz yapmasın diye yanlış türdeki alanlar varsayılana döner, listelerdeki boş girdiler atılır. */
const duzNesne = x => !!x && typeof x === "object" && !Array.isArray(x);
function bicimle(d, v, n) {
  if (d == null || v === undefined) return v === undefined ? d : v;
  if (Array.isArray(d)) return Array.isArray(v) ? v.filter(x => x != null) : d.slice();
  if (duzNesne(d)) { if (!duzNesne(v)) return Object.assign({}, d); if (n > 3) return v; const y = Object.assign({}, v); for (const a in d) if (a in v) y[a] = bicimle(d[a], v[a], n + 1); return y; }
  return v === null || typeof v === typeof d ? v : d;
}
function birlestir(v, k) { if (!duzNesne(k)) k = {}; const y = Object.assign({}, v, bicimle(v, k, 0)); y.ayar = Object.assign({}, v.ayar, duzNesne(y.ayar) ? y.ayar : null); for (const a in v) if (Array.isArray(v[a]) && !Array.isArray(y[a])) y[a] = []; return y; }

// ---- pencere ve şerit -----------------------------------------------------------------------------------------
function pencere(ad, h, sonra) { S.pencere = ad; S.psonra = sonra || null; $("#serit").hidden = true; const p = $("#perde"); p.hidden = false; p.innerHTML = `<div class="pencere" role="dialog" aria-modal="true">${h}</div>`; }
function pencereKapat(v) { if (!S.pencere) return; const f = S.psonra; S.pencere = ""; S.psonra = null; $("#perde").hidden = true; $("#perde").innerHTML = ""; if (f) f(v); }
function serit(m, dug, is) { const s = $("#serit"); s.innerHTML = `<span>${kac(m)}</span>${dug ? `<button>${kac(dug)}</button>` : ""}`; s.hidden = false; const d = $("button", s); if (d) d.onclick = v => { v.stopPropagation(); s.hidden = true; is(); }; clearTimeout(seritZ); seritZ = setTimeout(() => { s.hidden = true; }, dug ? 6000 : 3200); }
/** Onay penceresi: sor("Silinsin mi?", "Sil", () => …). */
function sor(baslik, evet, is, not) { S.onay = is; pencere("onay", `<h2>${kac(baslik)}</h2>${not ? `<p class="not">${kac(not)}</p>` : ""}<div class="cift"><button class="iki" data-a="kapat">Vazgeç</button><button class="ana" data-a="onayla">${kac(evet)}</button></div>`); }

// ---- parçalar ----------------------------------------------------------------------------------------------------
const ust = (ad, sag) => `<div class="ust">${S.yol.length ? `<button class="yu" data-a="geri" aria-label="Geri">${ik("geri")}</button>` : ""}<h1>${kac(ad)}</h1>${sag || ""}</div>`;
const yuv = (a, i, ad, ek) => `<button class="yu" data-a="${a}" aria-label="${kac(ad)}" ${ek || ""}>${ik(i)}</button>`;
const satir = (a, i, ad, alt, ek) => `<button class="sat" data-a="${a}" ${ek || ""}>${i ? ik(i) : ""}<span><b>${kac(ad)}</b>${alt ? `<small>${kac(alt)}</small>` : ""}</span>${ik("ok").replace("<svg", '<svg class="ok"')}</button>`;
const anahtar = (id, ad, alt, acik) => `<label class="sat"><span><b>${kac(ad)}</b>${alt ? `<small>${kac(alt)}</small>` : ""}</span><input type="checkbox" id="${id}" ${acik ? "checked" : ""}></label>`;
const secim = (id, ad, alt, l, v) => `<label class="sat"><span><b>${kac(ad)}</b>${alt ? `<small>${kac(alt)}</small>` : ""}</span><select id="${id}">${l.map(x => `<option value="${kac(x[0])}" ${String(x[0]) === String(v) ? "selected" : ""}>${kac(x[1])}</option>`).join("")}</select></label>`;
const alan = (id, ad, v, ek) => `<label class="alan"><span>${kac(ad)}</span><input id="${id}" value="${kac(v)}" autocomplete="off" ${ek || ""}></label>`;
const cipler = (a, l, v, kay) => `<div class="cip ${kay ? "kay" : ""}">${l.map(x => `<button data-a="${a}" data-v="${kac(x[0])}" class="${String(x[0]) === String(v) ? "sec" : ""}" aria-pressed="${String(x[0]) === String(v)}">${kac(x[1])}</button>`).join("")}</div>`;
const bolme = (a, l, v) => `<div class="bol">${l.map(x => `<button data-a="${a}" data-v="${kac(x[0])}" class="${String(x[0]) === String(v) ? "sec" : ""}" aria-pressed="${String(x[0]) === String(v)}">${kac(x[1])}</button>`).join("")}</div>`;
const bos = (i, b, p, dug) => `<div class="bos">${i ? ik(i) : ""}<b>${kac(b)}</b><p>${kac(p || "")}</p>${dug || ""}</div>`;
const deger = id => { const x = document.getElementById(id); return x ? x.type === "checkbox" ? x.checked : x.value : ""; };

// ---- sayfalar --------------------------------------------------------------------------------------------------------
const ustSayfa = () => S.yol[S.yol.length - 1] || null;
const anahtarY = () => S.sekme + "/" + S.yol.map(y => y.ad).join("/");
const sayfaTanimi = () => { const y = ustSayfa(); return y ? U.sayfalar[y.ad] : U.sekmeler.find(s => s.id === S.sekme); };
/** Ekranı yeniden çizer; aynı sayfadaysa kaydırma yeri ve odak korunur. */
function ciz() {
  const t = sayfaTanimi(), y = ustSayfa(), el = $("#ekran"), ad = anahtarY(), ayni = S.cizili === ad;
  if (!ayni && S.cizili != null && !S.seritKal) $("#serit").hidden = true; S.seritKal = false;
  if (!ayni && S.acik && S.acik.kapandi) try { S.acik.kapandi(); } catch (x) {}
  if (S.cizili != null) S.kay[S.cizili] = el.scrollTop;
  const o = document.activeElement, oid = ayni && o && el.contains(o) && o.id ? o.id : "", os = oid && o.selectionStart, od = oid && "value" in o ? o.value : null;
  el.className = t.tam ? "tamsayfa" : "";
  el.innerHTML = t.ciz(y ? y.p : null);
  S.cizili = ad; el.scrollTop = S.kay[ad] || 0;
  if (oid) { const n = document.getElementById(oid); if (n) { if (od != null && n.type !== "checkbox" && n.tagName === "INPUT") n.value = od; n.focus(); try { if (os != null) n.setSelectionRange(os, os); } catch (x) {} } }
  if (!ayni) { S.acik = t; if (t.acildi) t.acildi(y ? y.p : null); } else if (t.yenilendi) t.yenilendi(y ? y.p : null);
  altCiz();
}
function altCiz() { const a = $("#alt"); a.innerHTML = U.sekmeler.length > 1 && !(ustSayfa() && U.sayfalar[ustSayfa().ad].tam) ? U.sekmeler.map(s => `<button data-a="sekme" data-v="${s.id}" class="${s.id === S.sekme ? "sec" : ""}" ${s.id === S.sekme ? 'aria-current="page"' : ""}>${ik(s.ikon)}${kac(s.ad)}</button>`).join("") : ""; }
function sayfaAc(ad, p) { S.yol.push({ ad, p: p || {} }); delete S.kay[anahtarY()]; ciz(); }
function sayfaGeri() { delete S.kay[anahtarY()]; S.yol.pop(); ciz(); }
function sekmeAc(id) { if (S.sekme === id && !S.yol.length) { $("#ekran").scrollTop = 0; return; } S.sekme = id; S.yol = []; ciz(); }
window.geri = () => { if (S.pencere) { pencereKapat(); return true; } const t = sayfaTanimi(); if (t.geri && t.geri()) return true; if (S.yol.length) { sayfaGeri(); return true; } if (S.sekme !== U.sekmeler[0].id) { sekmeAc(U.sekmeler[0].id); return true; } return false; };

// ---- ayarlar ----------------------------------------------------------------------------------------------------------
const gece = window.matchMedia("(prefers-color-scheme: dark)");
const koyuMu = () => U.tema ? U.tema === "koyu" : K.ayar.tema === "koyu" || (K.ayar.tema !== "acik" && gece.matches);
function tema() { const d = document.documentElement; d.dataset.tema = koyuMu() ? "koyu" : "acik"; d.style.fontSize = 16 * (K.ayar.yazi || 1) + "px"; const c = getComputedStyle(d).getPropertyValue("--zemin").trim(); if (/^#[0-9a-f]{6}$/i.test(c)) yerel("renk", parseInt(c.slice(1), 16), !koyuMu()); }
const guncelKart = () => { const a = yerel("apkBekleyen"); return a ? '<button class="gun" data-a="apkkur">Yeni sürüm hazır · kurmak için dokun</button>' : S.yeniArayuz ? '<button class="gun" data-a="yukle">Güncelleme indi · yenilemek için dokun</button>' : ""; };
function temelAyarlar() {
  return `${U.tema ? "" : `<h2 class="bs">Görünüm</h2><div class="grp">${secim("a_tema", "Renk", "", [["oto", "Telefona uy"], ["acik", "Açık"], ["koyu", "Koyu"]], K.ayar.tema)}${secim("a_yazi", "Yazı boyu", "", [[1, "Normal"], [1.12, "Büyük"], [1.25, "Çok büyük"]], K.ayar.yazi)}</div>`}
  ${U.yedek ? `<h2 class="bs">Yedek</h2><div class="grp">${satir("yedekal", "indir", "Yedek al", "İndirilenler klasörüne yazılır, hiçbir yere gönderilmez")}${satir("yedekyukle", "yenile", "Yedekten geri yükle", "Şimdiki kayıtların yerine geçer")}${anahtar("a_yedek", "Haftada bir kendiliğinden yedekle", "", K.ayar.yedek !== false)}</div>` : ""}
  <h2 class="bs">Güncelleme</h2><div class="grp">${yerel("kurmaIzni") === 0 ? satir("kurizin", "tamam", "Sormadan güncellensin", "Açılan ekranda bu uygulamaya izin ver. Yalnız bir kez gerekir") : ""}${satir("bak", "yenile", "Güncellemeye bak", "Güncellemeler kendiliğinden iner")}</div>
  <p class="dip">${kac(U.ad)} ${kac(yerel("surum") || "")} · arayüz ${ARAYUZ}<br>Reklam yok, üyelik yok.</p>`;
}
const EYLEM = {
  geri: () => window.geri(), kapat: () => pencereKapat(), onayla: () => { const f = S.onay; S.onay = null; pencereKapat(); if (f) f(); }, sekme: d => sekmeAc(d.v), sayfa: d => sayfaAc(d.v, cozJ(d.p, {})),
  apkkur: () => { if (yerel("apkKur") === false) serit("Kurulum açılamadı"); else serit("Kuruluyor. Uygulama kapanırsa yeniden aç."); }, yukle: () => arayuzGec(), kurizin: () => { if (yerel("kurmaIzniIste") !== true) serit("Ayar ekranı açılamadı"); },
  bak: () => { yerel("guncellemeBak"); serit("Güncellemeye bakılıyor…"); setTimeout(() => { if (S.yeniArayuz) return; const d = yerel("guncellemeDurumu"); serit(d === "Güncel." ? "Uygulaman güncel" : d || "Bakılamadı"); if (!S.pencere && !yaziyor()) ciz(); }, 4000); },
  yedekal: () => { yazSimdi(); serit(yerel("yedekle", yedekMetni(), false) ? "Yedek İndirilenler klasörüne yazıldı" : "Yedek yazılamadı"); },
  yedekyukle: () => { yerel("dosyaSec"); }
};
const yedekMetni = () => JSON.stringify({ uygulama: U.id, yedek: 1, z: Date.now(), kayit: K, ek: U.yedekEk ? U.yedekEk() : undefined });
window.dosyaGeldi = m => {
  if (U.dosyaGeldi && U.dosyaGeldi(m)) return;
  const v = cozJ(m, null); if (!v || v.uygulama !== U.id || !v.kayit || typeof v.kayit !== "object" || Array.isArray(v.kayit)) { serit("Bu dosya " + U.ad + " yedeği değil"); return; }
  sor("Yedek geri yüklensin mi?", "Geri yükle", () => {
    const eski = K, eskiYol = S.yol;
    try { K = birlestir(U.varsayilan, v.kayit); K.arayuz = ARAYUZ; if (U.yedekGeldi) U.yedekGeldi(v.ek); tema(); S.yol = []; ciz(); }
    catch (h) { K = eski; S.yol = eskiYol; try { tema(); ciz(); } catch (h2) {} serit("Yedek bozuk, geri yüklenmedi. Kayıtların olduğu gibi duruyor."); return; }
    yazSimdi(); serit("Yedek geri yüklendi"); }, (v.z ? tarihYaz(v.z, true) + " tarihli yedek. " : "") + "Şimdiki kayıtların yerine geçer.");
};
const DEGIS = {
  a_tema: x => { K.ayar.tema = x.value; tema(); kaydet(); }, a_yazi: x => { K.ayar.yazi = Number(x.value); tema(); kaydet(); }, a_yedek: x => { K.ayar.yedek = x.checked; kaydet(); }
};
const GIRDI = {}, GONDER = {};
const yaziyor = () => { const o = document.activeElement; return !!o && (o.tagName === "INPUT" && o.type !== "checkbox" || o.tagName === "TEXTAREA"); };
function arayuzGec() { yazSimdi(); yerel("yenidenYukle"); }
const bostaMi = () => !S.pencere && !yaziyor() && !(U.mesgul && U.mesgul());
window.guncellemeHazir = () => { S.yeniArayuz = true; if (document.hidden && bostaMi()) { arayuzGec(); return; } if (bostaMi() && !S.yol.length) ciz(); };
window.apkHazir = () => { if (bostaMi() && !S.yol.length) ciz(); };
/** İzin iste; sonuç geldiğinde is(verildi). Bir daha sorulmuyorsa telefon ayarına yollar. */
const IZN = {};
function izin(ad, is) { if (yerel("izinVar", ad)) { is(true); return; } IZN[ad] = is; if (!yerelVar("izinIste")) is(false); else yerel("izinIste", ad); }
window.izinGeldi = (ad, v, kalici) => { const f = IZN[ad]; delete IZN[ad]; if (!v && kalici) serit("İzin kapalı", "Ayarı aç", () => yerel("ayarAc", "uygulama")); if (f) f(v); };

document.addEventListener("click", v => {
  if (v.target.id === "perde") { pencereKapat(); return; }
  const b = v.target.closest("[data-a]"); if (!b || b.disabled) return; const f = EYLEM[b.dataset.a]; if (f) f(b.dataset, b, v);
});
document.addEventListener("submit", v => { v.preventDefault(); const f = GONDER[v.target.id] || GONDER[v.target.dataset.g]; if (f) f(v.target); });
document.addEventListener("input", v => { const f = GIRDI[v.target.id] || GIRDI[v.target.dataset.g]; if (f) f(v.target); });
document.addEventListener("change", v => { const f = DEGIS[v.target.id] || DEGIS[v.target.dataset.d]; if (f) f(v.target); });
document.addEventListener("visibilitychange", () => { if (!document.hidden) return; if (kaydetZ) yazSimdi(); if (S.yeniArayuz && bostaMi() && !S.yol.length) arayuzGec(); });
gece.addEventListener("change", () => tema());

const Tatli = {
  baslat(u) {
    U = u; U.varsayilan = Object.assign({ arayuz: 0 }, u.varsayilan, { ayar: Object.assign({ tema: "oto", yazi: 1, yedek: true }, u.varsayilan && u.varsayilan.ayar) });
    Object.assign(EYLEM, u.eylem); Object.assign(DEGIS, u.degis); Object.assign(GIRDI, u.girdi); Object.assign(GONDER, u.gonder); Object.assign(IK, u.ikon);
    K = birlestir(U.varsayilan, cozJ(yerel("oku"), null)); S.sekme = U.sekmeler[0].id;
    if (U.basla) U.basla(); tema(); ciz();
    if (K.arayuz !== ARAYUZ) { const e = K.arayuz; K.arayuz = ARAYUZ; kaydet(); const l = []; if (e) for (let i = e + 1; i <= ARAYUZ; i++) l.push(...((U.yenilik || {})[i] || [])); if (l.length) pencere("yenilik", `<h2>Yenilikler</h2>${l.map(x => `<p class="not"><b>${kac(x[0])}</b><br>${kac(x[1])}</p>`).join("")}<button class="ana genis" data-a="kapat">Tamam</button>`); }
    if (U.yedek && K.ayar.yedek !== false && yerelVar("yedekle") && Date.now() - Number(yerel("otoYedekZaman") || 0) > 7 * GUN && U.yedek()) setTimeout(() => yerel("yedekle", yedekMetni(), true), 4000);
    if (U.niyet) { window.niyetGeldi = () => { const n = yerel("niyetAl"); if (n) U.niyet(n); }; window.niyetGeldi(); }
  }
};
