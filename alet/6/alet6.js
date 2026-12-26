"use strict";
/* Alet çantası — altıncı çekmece (arayüz 6): arkadayken de çalan zamanlayıcı (köprü 3), Mors, ekran sınaması, KDV, pil, ağ,
   iş günü ve hafta numarası. Köprü 2'de (1.1) alarm, pil ve ağ köprüsü yoktur: zamanlayıcı eskisi gibi çalışır, pil ve ağ tarayıcının bildiğiyle yetinir. */
const IK6 = {
  mors: "M3 7h2v2H3zm4 0h6v2H7zm8 0h2v2h-2zm4 0h2v2h-2zM3 15h6v2H3zm8 0h2v2h-2zm4 0h6v2h-6z",
  ekran: "M17 1H7a2 2 0 0 0-2 2v18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2zm0 18H7V5h10z",
  kdv: "M18 2H6a1 1 0 0 0-1 1v19l3-2 2 2 2-2 2 2 2-2 3 2V3a1 1 0 0 0-1-1zm-2 12H8v-2h8zm0-4H8V8h8z",
  pil: "M15.700 4H14V2h-4v2H8.300A1.300 1.300 0 0 0 7 5.300v15.400A1.300 1.300 0 0 0 8.300 22h7.400a1.300 1.300 0 0 0 1.300-1.300V5.300A1.300 1.300 0 0 0 15.700 4z",
  ag: "m1 9 2 2a12.700 12.700 0 0 1 18 0l2-2A15.600 15.600 0 0 0 1 9zm8 8 3 3 3-3a4.200 4.200 0 0 0-6 0zm-4-4 2 2a7 7 0 0 1 10 0l2-2a9.900 9.900 0 0 0-14 0z"
};

// ---- zamanlayıcı: uygulama arkadayken telefonun alarmı çalar -------------------------------------------------------------------------
const alarmVar = () => yerelVar("alarmKur");
let alarmIz = null;
/** Çalışan zamanlayıcıları telefonun alarmına yazar, ötekileri siler. Aynı durum ikinci kez yazılmaz. */
function alarmEsle() {
  if (!alarmVar()) return; const z = Date.now(), l = K.zam.filter(x => x.b && x.b > z), iz = l.map(x => x.id + ":" + x.b + ":" + x.ad).join("|"); if (iz === alarmIz) return; alarmIz = iz;
  S.alarmGec = false; for (const x of l) { const r = yerel("alarmKur", x.id, x.ad, x.b); if (r === 2) S.alarmGec = true; if (r === 0) S.alarmOlmadi = true; } yerel("alarmYalniz", l.map(x => x.id).join(","));
}
/** Zamanlayıcı ekranının altındaki açıklama: telefon ne yapabiliyorsa onu söyler. */
function zamNot() {
  if (!alarmVar()) return '<p class="not">Süre dolunca telefon öter ve titrer. Zamanlayıcı çalışırken ekran açık kalır. Telefonu kilitlersen ya da başka uygulamaya geçersen süre işler ama ses çıkmaz; geri dönünce haber verir. Arkadayken de çalması için uygulamanın yeni sürümünü kur (Ayarlar, Güncellemeye bak).</p>';
  const b = yerel("bildirimVar") !== false, k = yerel("alarmKesin") !== false;
  return `${b ? "" : '<div class="kart uyk"><b>Bildirim izni kapalı</b><p class="not">Başka uygulamaya geçersen ya da telefonu kilitlersen süre dolduğunu haber veremez.</p><button class="ana genis" data-a="zamizin">Bildirime izin ver</button></div>'}<p class="not">Süre dolunca telefon öter ve titrer. Başka uygulamaya geçsen de, telefonu kilitlesen de bildirimle ve alarm sesiyle haber verir; ses bir dakika çalar, bildirime dokununca susar.${k ? "" : " Bu telefonda tam vaktinde alarm kapalı olduğu için birkaç dakika gecikebilir."} Telefon sessizdeyken alarm sesi telefonun alarm ses düzeyiyle çalar.</p>`;
}
for (const a of ["zamhizli", "zambas", "zamsifir", "zamsil"]) { const e = EK4_EYLEM[a]; EK4_EYLEM[a] = (d, b, v) => { e(d, b, v); alarmEsle(); if (a !== "zamsil" && a !== "zamsifir") zamIzinSor(); }; }
{ const e = EK4_GONDER.g_zam; EK4_GONDER.g_zam = f => { e(f); alarmEsle(); zamIzinSor(); }; }
/** İlk zamanlayıcıda bildirim iznini bir kez sorar. */
function zamIzinSor() { if (!alarmVar() || S.zamSoruldu || yerel("bildirimVar") !== false || !K.zam.some(x => x.b)) return; S.zamSoruldu = true; izin("bildirim", () => { if (ustSayfa() && ustSayfa().ad === "zaman" && !S.pencere) ciz(); }); }

// ---- Mors ---------------------------------------------------------------------------------------------------------------------------------
const MORS = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
  "Ç": "-.-..", "Ğ": "--.-.", "Ö": "---.", "Ş": ".--..", "Ü": "..--", 0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "!": "-.-.--", "/": "-..-.", "-": "-....-", "(": "-.--.", ")": "-.--.-", "@": ".--.-.", "=": "-...-", "+": ".-.-.", ":": "---...", "'": ".----.", '"': ".-..-." };
const MORS_TERS = {}; for (const h in MORS) MORS_TERS[MORS[h]] = h; MORS_TERS[".-..-"] = "İ";
/** Yazı → Mors. Harfler boşlukla, kelimeler " / " ile ayrılır. ı, i, I, İ hepsi iki nokta. Karşılığı olmayanlar atlanır ve "yok" listesinde döner. */
function morsYap(m) {
  const yok = [], k = String(m || "").toLocaleUpperCase("tr").replace(/İ/g, "I").replace(/[ÂÎÛ]/g, c => ({ "Â": "A", "Î": "I", "Û": "U" }[c])).trim().split(/\s+/).filter(Boolean).map(w => Array.from(w).map(h => { if (MORS[h]) return MORS[h]; if (!yok.includes(h)) yok.push(h); return ""; }).filter(Boolean).join(" ")).filter(Boolean);
  return { kod: k.join(" / "), yok };
}
/** Mors → yazı. Nokta için . · • *, çizgi için - – — _ kabul edilir; kelime arası / ya da üç boşluk. Tanınmayan harf "?" olur. */
function morsCoz(m) {
  const s = String(m || "").replace(/[·•*]/g, ".").replace(/[–—_]/g, "-").replace(/[|]/g, "/").replace(/\s{3,}/g, " / ").trim(); if (!s) return "";
  return s.split("/").map(w => w.trim().split(/\s+/).filter(Boolean).map(h => /^[.-]+$/.test(h) ? MORS_TERS[h] || "?" : "?").join("")).filter(Boolean).join(" ");
}
/** Çalma sırası: [açık mı, kaç birim]. Nokta 1, çizgi 3; işaret arası 1, harf arası 3, kelime arası 7 birim. */
function morsSira(kod) {
  const l = []; const ara = n => { if (l.length && !l[l.length - 1][0]) l[l.length - 1][1] = Math.max(l[l.length - 1][1], n); else if (l.length) l.push([false, n]); };
  for (const c of String(kod || "")) { if (c === "." || c === "-") { ara(1); l.push([true, c === "." ? 1 : 3]); } else if (c === " ") ara(3); else if (c === "/") ara(7); }
  if (l.length && !l[l.length - 1][0]) l.pop(); return l;
}
const MORS_HIZ = [["150", "Yavaş"], ["90", "Orta"], ["60", "Hızlı"]];
const morsMetin = () => { const d = K.mors.y === "coz"; return d ? morsCoz(S.mors || "") : morsYap(S.mors || "").kod; };
function morsDur() { clearTimeout(AL.mz); AL.mz = 0; if (AL.mk === "fener") yerel("fener", false); if (AL.mos) { try { AL.mos.stop(); } catch (x) {} AL.mos = null; } const k = AL.mk; AL.mk = ""; if (k) yerel("ekranAcik", false); return !!k; }
/** kip: ses | fener | titre. Fener ve titreşimde birim en az 220 ms: daha hızlısını flaş ve motor yetiştiremez. */
function morsCal(kip) {
  morsDur(); const kod = K.mors.y === "coz" ? String(S.mors || "").replace(/[·•*]/g, ".").replace(/[–—_]/g, "-") : morsYap(S.mors || "").kod, l = morsSira(kod); if (!l.length) { serit("Önce yazıyı yaz"); return; }
  const b = Math.max(kip === "ses" ? 40 : 220, Number(K.mors.h) || 90), top = l.reduce((a, x) => a + x[1], 0) * b; if (top > 180000) { serit("Yazı çok uzun; en çok üç dakikalık işaret çalınır. Kısalt."); return; }
  if (kip === "fener" && yerel("fener", false) === false) { serit(VAR.fener ? "Fener açılamadı. Kamera başka yerde açık olabilir" : "Bu telefonda flaş yok"); return; }
  AL.mk = kip; yerel("ekranAcik", true);
  if (kip === "ses") { try { sesB = sesB || new (window.AudioContext || window.webkitAudioContext)(); sesB.resume(); const o = sesB.createOscillator(), g = sesB.createGain(); o.frequency.value = 700; g.gain.value = 0; o.connect(g); g.connect(sesB.destination); let z = sesB.currentTime + .08; for (const x of l) { if (x[0]) { g.gain.setValueAtTime(0, z); g.gain.linearRampToValueAtTime(.35, z + .005); g.gain.setValueAtTime(.35, z + x[1] * b / 1000 - .005); g.gain.linearRampToValueAtTime(0, z + x[1] * b / 1000); } z += x[1] * b / 1000; } o.start(); o.stop(z + .05); AL.mos = o; } catch (x) { AL.mk = ""; serit("Ses açılamadı"); return; } AL.mz = setTimeout(() => { morsDur(); morsDugme(); }, top + 200); morsDugme(); return; }
  let i = 0; const ad = () => { if (!AL.mk) return; if (i >= l.length) { morsDur(); morsDugme(); return; } const x = l[i++]; if (kip === "fener") yerel("fener", x[0]); else if (x[0]) yerel("titre", Math.min(1000, x[1] * b)); AL.mz = setTimeout(ad, x[1] * b); }; ad(); morsDugme();
}
const morsDugme = () => { const e = $("#t_mdug"); if (e) e.innerHTML = morsDugmeler(); };
const morsDugmeler = () => AL.mk ? `<button class="ana genis" data-a="morsdur">${ik("stop")}Durdur</button>` : `<button class="ana" data-a="morscal" data-v="ses">${ik("cal")}Sesle çal</button>${VAR.fener ? '<button class="iki" data-a="morscal" data-v="fener">Fenerle</button>' : ""}<button class="iki" data-a="morscal" data-v="titre">Titreşimle</button>`;
function morsSonuc() {
  const coz = K.mors.y === "coz", m = String(S.mors || ""); if (!m.trim()) return `<p class="not">${coz ? "Noktaları ve çizgileri yaz; harflerin arasına boşluk, kelimelerin arasına / koy." : "Yazıyı yaz; Mors karşılığı burada çıkar."}</p>`;
  const r = coz ? { kod: morsCoz(m), yok: [] } : morsYap(m); return `<button class="kart morsk" data-a="kopya" data-v="${kac(r.kod)}" aria-label="Kopyala"><b id="t_mkod" class="${coz ? "" : "kod"}">${kac(r.kod) || "–"}</b></button>${r.yok.length ? `<p class="not uyari">Mors karşılığı olmayanlar atlandı: ${kac(r.yok.join(" "))}</p>` : ""}${coz && r.kod.includes("?") ? '<p class="not uyari">Soru işareti olan yerlerdeki işaret tanınmadı.</p>' : ""}`;
}
ALET.mors = { ad: "Mors",
  ciz: () => `${ust("Mors")}${bolme("morsyon", [["yap", "Yazıdan Mors'a"], ["coz", "Mors'tan yazıya"]], K.mors.y)}<label class="alan"><span>${K.mors.y === "coz" ? "Mors (nokta ve çizgi)" : "Yazı"}</span><textarea id="f_mors" maxlength="400" placeholder="${K.mors.y === "coz" ? "... --- ..." : "İMDAT"}" autocapitalize="characters">${kac(S.mors || "")}</textarea></label><div id="t_mors">${morsSonuc()}</div>
    <div class="alan"><span>Hız</span>${bolme("morshiz", MORS_HIZ, K.mors.h)}</div><div class="tus" id="t_mdug">${morsDugmeler()}</div><p class="not">Sonucu kopyalamak için üstüne dokun. İmdat işareti SOS'tur: üç kısa, üç uzun, üç kısa (... --- ...). Yanıp sönen ışığı kimsenin gözüne ve araç kullananlara doğru tutma.</p>
    <h2 class="bs">Mors alfabesi</h2><div class="kart morsa">${Object.keys(MORS).filter(h => /[A-ZÇĞÖŞÜ0-9]/.test(h)).map(h => `<span><b>${h}</b><i>${MORS[h]}</i></span>`).join("")}</div>`,
  acildi() { AL = { mk: "" }; }, kapandi() { morsDur(); } };

// ---- ekran sınaması -----------------------------------------------------------------------------------------------------------------------
const EKRAN_RENK = [["#ffffff", "Beyaz"], ["#000000", "Siyah"], ["#ff0000", "Kırmızı"], ["#00ff00", "Yeşil"], ["#0000ff", "Mavi"], ["#808080", "Gri"]];
/** Piksel ve nokta sıklığından ekran bilgisi; dpi bilinmiyorsa köşegen boş kalır. */
function ekranBilgi(w, h, oran, dpi) { const pw = Math.round(w * oran), ph = Math.round(h * oran), kose = dpi > 0 ? Math.sqrt(pw * pw + ph * ph) / dpi : 0; return { pw, ph, kose, oran }; }
function ekranKapat() { if (S.beyaz) S.beyaz(); }
function ekranOrt(sinif, ic) { const b = document.createElement("div"); b.className = "ortu " + sinif; b.innerHTML = ic; document.body.appendChild(b); yerel("ekranAcik", true); yerel("tamEkran", true); S.beyaz = () => { b.remove(); S.beyaz = null; yerel("parlaklik", -1); yerel("ekranAcik", false); yerel("tamEkran", false); if (ustSayfa() && ustSayfa().ad === "ekran" && !S.pencere) ciz(); }; return b; }
function ekranRenkBasla() { let i = 0; const b = ekranOrt("renkt", '<button aria-label="Sonraki renk"></button>'), d = b.firstChild, boya = () => { d.style.background = EKRAN_RENK[i][0]; }; boya(); yerel("parlaklik", 100); d.onclick = v => { v.stopPropagation(); i++; if (i >= EKRAN_RENK.length) { ekranKapat(); serit("Renklerde leke, çizgi ya da farklı renkte nokta gördüysen ekranda ölü nokta olabilir."); } else boya(); }; serit("Her dokunuşta renk değişir. Lekeye, çizgiye, farklı renkte noktaya bak."); }
const DOK_SUT = 6, DOK_SAT = 11;
function ekranDokunBasla() {
  const n = DOK_SUT * DOK_SAT, b = ekranOrt("dokt", `<div class="dokiz">${Array.from({ length: n }, (x, i) => `<i data-n="${i}"></i>`).join("")}</div><div class="dokor"><b id="t_dok">0 / ${n}</b><small>Parmağını bütün karelerin üstünden geçir</small><button class="ana" data-a="ekrankapat">Bitir</button></div>`), iz = b.firstChild; let say = 0;
  const isle = v => { for (const t of v.touches || [v]) { const r = iz.getBoundingClientRect(), sx = Math.floor((t.clientX - r.left) / r.width * DOK_SUT), sy = Math.floor((t.clientY - r.top) / r.height * DOK_SAT), e = sx >= 0 && sx < DOK_SUT && sy >= 0 && sy < DOK_SAT ? iz.children[sy * DOK_SUT + sx] : null; if (e && !e.classList.contains("ok")) { e.classList.add("ok"); say++; S.dokSay = say; const y = $("#t_dok"); if (y) y.textContent = say === n ? "Hepsi çalışıyor" : say + " / " + n; if (say === n) yerel("titre", 60); } } };
  S.dokSay = 0; b.addEventListener("touchstart", isle, { passive: true }); b.addEventListener("touchmove", isle, { passive: true }); b.addEventListener("mousemove", v => { if (v.buttons) isle(v); }); b.addEventListener("mousedown", isle);
}
function ekranOlc() { let n = 0, ilk = 0; const a = AL, ad = z => { if (AL !== a) return; if (!ilk) ilk = z; n++; if (z - ilk < 1000) { requestAnimationFrame(ad); return; } const hz = (n - 1) * 1000 / (z - ilk), e = $("#t_ehz"); a.hz = [60, 90, 120, 144, 165].reduce((p, q) => Math.abs(q - hz) < Math.abs(p - hz) ? q : p); if (e) e.textContent = Math.abs(a.hz - hz) < 8 ? a.hz + " Hz" : Math.round(hz) + " Hz"; }; requestAnimationFrame(ad); }
ALET.ekran = { ad: "Ekran sınaması",
  ciz: () => { const e = cozJ(yerel("ekran"), null), o = window.devicePixelRatio || 1, i = ekranBilgi(screen.width, screen.height, o, e ? (e.x + e.y) / 2 : 0), sat = (a, d, id) => `<div class="brm"><span>${a}</span><b ${id ? `id="${id}"` : ""}>${d}</b></div>`;
    return `${ust("Ekran sınaması")}<div class="kart">${sat("Çözünürlük", i.pw + " × " + i.ph + " nokta")}${i.kose ? sat("Köşegen", sayi(i.kose, 1) + " inç (" + sayi(i.kose * 2.54, 1) + " cm)") : ""}${e ? sat("Nokta sıklığı", Math.round((e.x + e.y) / 2) + " dpi") : ""}${sat("Tazeleme hızı", AL.hz ? AL.hz + " Hz" : "Ölçülüyor", "t_ehz")}${sat("Renk derinliği", (screen.colorDepth || 24) + " bit")}</div>
    <button class="ana genis" data-a="ekranrenk">Ölü nokta ve leke: renkleri göster</button><button class="iki genis" data-a="ekrandokun">Dokunma sınaması</button><p class="not">Renk sınamasında ekran sırayla beyaz, siyah, kırmızı, yeşil, mavi ve gri olur; her dokunuşta değişir. Dokunma sınamasında parmağının geçtiği kareler yeşile döner; yeşile dönmeyen yer dokunmayı algılamıyordur. İkinci el telefon alırken işe yarar. Çıkmak için geri tuşuna bas.</p>`; },
  acildi() { AL = {}; ekranOlc(); }, kapandi() { ekranKapat(); } };

// ---- KDV ----------------------------------------------------------------------------------------------------------------------------------
/** {h: KDV hariç, k: KDV, d: KDV dahil}, kuruşa yuvarlanmış; KDV iki yuvarlanmış tutarın farkıdır. Geçersizse null. */
function kdvHesap(t, o, dahil) { if (t == null || o == null || !isFinite(t) || !isFinite(o) || t < 0 || o < 0 || o > 1000) return null; const h = kurus(dahil ? t / (1 + o / 100) : t) / 100, d = kurus(dahil ? t : t * (1 + o / 100)) / 100; return { h, d, k: kurus(d - h) / 100 }; }
const kdvOran = () => K.kdv.o === "ozel" ? sayiOku(K.kdv.oz) : Number(K.kdv.o);
function kdvSonuc() {
  const t = sayiOku(K.kdv.t), o = kdvOran(), r = kdvHesap(t, o, K.kdv.y === "dahil"); S.kdvm = ""; if (String(K.kdv.t).trim() && t == null) return '<p class="not uyari">Tutar sayı olmalı. 1.250,50 gibi yaz.</p>'; if (K.kdv.o === "ozel" && String(K.kdv.oz).trim() && (o == null || o < 0 || o > 1000)) return '<p class="not uyari">Oranı sayı olarak yaz: 8 ya da 18 gibi.</p>'; if (!r || !String(K.kdv.t).trim()) return '<p class="not">Tutarı yaz; KDV\'si, KDV\'siz ve KDV\'li hali birlikte çıkar.</p>';
  const l = [["KDV hariç", para(r.h)], ["KDV (%" + sayi(o, 2) + ")", para(r.k)], ["KDV dahil", para(r.d)]]; S.kdvm = l.map(x => x[0] + ": " + x[1]).join("\n");
  return `<div class="grp">${l.map((x, i) => `<button class="brm ${i === (K.kdv.y === "dahil" ? 0 : 2) ? "one" : ""}" data-a="kopya" data-v="${kac(x[1].replace(" ₺", ""))}"><span>${x[0]}</span><b>${x[1]}</b></button>`).join("")}</div>${/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(String(K.kdv.t).trim()) ? `<p class="not">“${kac(String(K.kdv.t).trim())}” ${t} diye okundu. Küsuratı virgülle yaz.</p>` : ""}<button class="iki genis" data-a="kdvpaylas">${ik("paylas")}Paylaş</button><p class="not">Sonucu kopyalamak için dokun.</p>`;
}
ALET.kdv = { ad: "KDV hesabı", ciz: () => `${ust("KDV hesabı")}<label class="alan buyuk"><span>Tutar (₺)</span><input id="f_kdvt" inputmode="decimal" value="${kac(K.kdv.t)}" autocomplete="off"></label><div class="alan"><span>Yazdığım tutar</span>${bolme("kdvyon", [["haric", "KDV hariç"], ["dahil", "KDV dahil"]], K.kdv.y)}</div><div class="alan"><span>KDV oranı</span>${bolme("kdvoran", [["1", "%1"], ["10", "%10"], ["20", "%20"], ["ozel", "Başka"]], K.kdv.o)}</div>${K.kdv.o === "ozel" ? `<label class="alan"><span>Oran (%)</span><input id="f_kdvo" inputmode="decimal" value="${kac(K.kdv.oz)}" autocomplete="off"></label>` : ""}<div id="t_kdv">${kdvSonuc()}</div>` };

// ---- pil -------------------------------------------------------------------------------------------------------------------------------------
const PIL_DURUM = { 2: "Şarj oluyor", 3: "Şarjda değil", 4: "Şarjda değil", 5: "Doldu" }, PIL_KAYNAK = { 1: "Prizden", 2: "USB'den (bilgisayar)", 4: "Kablosuz", 8: "Yuvadan" }, PIL_SAGLIK = { 2: "İyi", 3: "Aşırı ısınmış", 4: "Bitmiş", 5: "Voltajı yüksek", 6: "Arızalı", 7: "Çok soğuk" };
/** Köprünün ya da tarayıcının verdiği pil bilgisi → {yuzde, durum, sat: [[ad, değer]]}. */
function pilOku(p) {
  if (!p || typeof p.yuzde !== "number" || p.yuzde < 0) return null; const sat = [], sarj = p.durum === 2 || p.durum === 5;
  if (p.kaynak && PIL_KAYNAK[p.kaynak]) sat.push(["Şarj kaynağı", PIL_KAYNAK[p.kaynak]]); if (typeof p.isi === "number" && p.isi > -100) sat.push(["Pil sıcaklığı", sayi(p.isi, 1) + " °C" + (p.isi >= 45 ? " · sıcak" : "")]); if (p.volt > 0) sat.push(["Voltaj", sayi(p.volt, 2) + " V"]);
  if (typeof p.akim === "number" && p.akim) { const ma = Math.abs(p.akim) > 20000 ? p.akim / 1000 : p.akim; sat.push([sarj ? "Şarj akımı" : "Çekilen akım", sayi(Math.abs(ma), 0) + " mA"]); }
  if (typeof p.dolu === "number" && p.dolu > 0) { const mah = p.dolu / 1000; sat.push(["Pilde kalan", sayi(mah, 0) + " mAh"]); if (p.yuzde >= 5) sat.push(["Tahmini tam kapasite", sayi(Math.round(mah / p.yuzde * 100 / 10) * 10, 0) + " mAh"]); }
  if (PIL_SAGLIK[p.saglik]) sat.push(["Pilin durumu", PIL_SAGLIK[p.saglik]]); if (p.tur) sat.push(["Pil türü", String(p.tur)]); if (p.kalan > 0 && isFinite(p.kalan)) sat.push([sarj ? "Dolmasına" : "Bitmesine", sureYazi(Math.round(p.kalan / 60) * 60000)]);
  return { yuzde: Math.round(p.yuzde), durum: PIL_DURUM[p.durum] || (p.kaynak ? "Takılı" : "Şarjda değil"), sarj, sat };
}
function pilYaz(p) { const r = pilOku(p), e = $("#t_pil"); if (!e) return; e.innerHTML = r ? `<div class="kart"><div class="dev">${r.yuzde}<small>%</small></div><div class="gosterge ${r.yuzde <= 15 && !r.sarj ? "cok" : ""}"><i style="width:${r.yuzde}%"></i></div><div class="altyz" role="status">${r.durum}</div></div>${r.sat.length ? `<div class="kart">${r.sat.map(x => `<div class="brm"><span>${x[0]}</span><b>${kac(x[1])}</b></div>`).join("")}</div>` : ""}` : '<div class="kart"><div class="altyz uyari">Bu telefon pil bilgisini vermiyor.</div></div>'; }
function pilBak() {
  const a = AL; clearTimeout(a.z); if (yerelVar("pil")) { pilYaz(cozJ(yerel("pil"), null)); a.z = setTimeout(pilBak, 5000); return; }
  if (!navigator.getBattery) { pilYaz(null); return; } navigator.getBattery().then(b => { if (AL !== a) return; pilYaz({ yuzde: b.level * 100, durum: b.charging ? (b.level >= 1 ? 5 : 2) : 3, kalan: b.charging ? b.chargingTime : b.dischargingTime }); a.z = setTimeout(pilBak, 5000); }).catch(() => { if (AL === a) pilYaz(null); });
}
ALET.pil = { ad: "Pil bilgisi", ciz: () => `${ust("Pil bilgisi")}<div id="t_pil"><div class="kart"><div class="altyz">Okunuyor</div></div></div><button class="iki genis" data-a="pilayar">Telefonun pil ayarlarını aç</button><p class="not">Bilgiler telefonun kendi ölçümüdür, beş saniyede bir yenilenir. Sıcaklık 45 dereceyi geçerse telefonu şarjdan çekip serin bir yere koy. Tahmini kapasite kabadır; pil tam doluyken daha doğru çıkar.</p>`,
  acildi() { AL = {}; pilBak(); }, kapandi() { clearTimeout(AL.z); }, onde() { pilBak(); } };

// ---- ağ --------------------------------------------------------------------------------------------------------------------------------------
const AG_TUR = { wifi: "Wi-Fi", hucre: "Mobil veri", kablo: "Kablolu ağ", bluetooth: "Bluetooth", baska: "Başka bir ağ", yok: "Bağlantı yok" };
const hizYaz = k => k >= 1000 ? sayi(k / 1000, k >= 10000 ? 0 : 1) + " Mbit/sn" : sayi(k, 0) + " kbit/sn";
/** Köprünün ağ bilgisi → {bas, alt, iyi, sat}. */
function agOku(a) {
  if (!a || !a.tur) return null; if (a.tur === "yok") return { bas: "Bağlantı yok", alt: a.ucak ? "Uçak modu açık" : "Wi-Fi ya da mobil veri açık değil", iyi: false, sat: [] };
  const sat = [["İnternet", a.internet ? "Var" : "Yok (ağa bağlı ama internet gelmiyor)"]]; if (a.vpn) sat.push(["VPN", "Açık"]); sat.push(["Kotalı bağlantı", a.olculu ? "Evet, veri paketinden yer" : "Hayır"]); if (a.gezici) sat.push(["Yurt dışı kullanımı (roaming)", "Açık"]);
  if (a.asagi > 0) sat.push(["Tahmini indirme hızı", hizYaz(a.asagi)]); if (a.yukari > 0) sat.push(["Tahmini gönderme hızı", hizYaz(a.yukari)]);
  for (const x of (a.ip || []).slice(0, 4)) sat.push([x.includes(":") ? "IP adresi (IPv6)" : "IP adresi", x]); if ((a.dns || []).length) sat.push(["DNS sunucusu", a.dns.slice(0, 3).join(", ")]);
  return { bas: AG_TUR[a.tur] || AG_TUR.baska, alt: a.internet ? "İnternete bağlı" : "İnternet yok", iyi: !!a.internet, sat };
}
function agTarayici() { const c = navigator.connection || {}, t = { wifi: "wifi", cellular: "hucre", ethernet: "kablo", bluetooth: "bluetooth", none: "yok" }[c.type]; if (!navigator.onLine) return { tur: "yok" }; return { tur: t || "baska", internet: true, olculu: !!c.saveData || c.type === "cellular", asagi: c.downlink ? Math.round(c.downlink * 1000) : 0, ip: [], dns: [], basit: true }; }
function agBak() {
  const a = AL; clearTimeout(a.z); const v = yerelVar("ag") ? cozJ(yerel("ag"), null) : agTarayici(), r = agOku(v), e = $("#t_ag"); if (!e) return;
  e.innerHTML = r ? `<div class="kart"><div class="dev agb">${r.bas}</div><div class="altyz ${r.iyi ? "" : "uyari"}" role="status">${r.alt}</div></div>${r.sat.length ? `<div class="kart">${r.sat.map(x => `<button class="brm" data-a="kopya" data-v="${kac(x[1])}"><span>${x[0]}</span><b>${kac(x[1])}</b></button>`).join("")}</div>` : ""}${v && v.basit ? '<p class="not">Ayrıntılı bilgi (IP adresi, DNS, VPN) uygulamanın yeni sürümünde gelir.</p>' : ""}` : '<div class="kart"><div class="altyz uyari">Ağ bilgisi okunamadı.</div></div>';
  a.z = setTimeout(agBak, 3000);
}
ALET.ag = { ad: "Ağ bilgisi", ciz: () => `${ust("Ağ bilgisi")}<div id="t_ag"><div class="kart"><div class="altyz">Okunuyor</div></div></div><div class="cift"><button class="iki" data-a="agayar" data-v="wifi">Wi-Fi ayarları</button><button class="iki" data-a="agayar" data-v="ag">Ağ ayarları</button></div><p class="not">Bilgiler telefonun kendi ağ ayarlarından okunur, üç saniyede bir yenilenir; hiçbir yere gönderilmez. IP adresi telefonun ağ içindeki adresidir. Hız, telefonun bağlantı için yaptığı kaba tahmindir; gerçek hız ölçümü değildir. Kopyalamak için satıra dokun.</p>`,
  acildi() { AL = {}; agBak(); }, kapandi() { clearTimeout(AL.z); }, onde() { agBak(); } };

// ---- tarih: iş günü, hafta numarası ---------------------------------------------------------------------------------------------------
/** ISO hafta numarası: hafta pazartesi başlar, yılın ilk haftası içinde 4 Ocak olan haftadır. → {y, h} */
function haftaNo(n) { const pzt = n - (new Date(n * 864e5).getUTCDay() + 6) % 7, per = pzt + 3, y = new Date(per * 864e5).getUTCFullYear(), d4 = Date.UTC(y, 0, 4) / 864e5, ilk = d4 - (new Date(d4 * 864e5).getUTCDay() + 6) % 7; return { y, h: 1 + Math.round((pzt - ilk) / 7) }; }
const yilGunu = n => n - Date.UTC(new Date(n * 864e5).getUTCFullYear(), 0, 1) / 864e5 + 1;
/** Her yıl aynı güne gelen resmî tatiller (ay-gün). Dinî bayramlar her yıl değiştiği için burada yoktur. */
const RESMI = { "01-01": "Yılbaşı", "04-23": "23 Nisan", "05-01": "1 Mayıs", "05-19": "19 Mayıs", "07-15": "15 Temmuz", "08-30": "30 Ağustos", "10-29": "29 Ekim" };
const resmiMi = n => RESMI[tarMetin(n).slice(5)] || "";
const isGunuMu = (n, ct, rt) => { const g = new Date(n * 864e5).getUTCDay(); return g !== 0 && (g !== 6 || ct) && !(rt && resmiMi(n)); };
/** a gününden sonraki (k eksi ise önceki) k'inci iş günü. a'nın kendisi sayılmaz. */
function isGunuEkle(a, k, ct, rt) { let n = a, kal = Math.abs(k); const y = k < 0 ? -1 : 1; while (kal > 0) { n += y; if (isGunuMu(n, ct, rt)) kal--; } return n; }
/** a'dan sonraki, b dahil iş günleri (tatil ve cumartesi seçimine göre). */
function isGunuSay(a, b, ct, rt) { if (a > b) [a, b] = [b, a]; let s = 0; for (let n = a + 1; n <= b; n++) if (isGunuMu(n, ct, rt)) s++; return s; }
function isSonuc() {
  const t = K.tarih, a = t.t ? tarNo(t.t) : tarBugun(), k = sayiOku(t.in), ct = !!t.ct, rt = t.rt !== false; S.tar = ""; if (a == null) return '<p class="not">Günü seç.</p>';
  const h = haftaNo(a), bilgi = `<div class="kart"><div class="brm"><span>Hafta numarası</span><b>${h.h}. hafta${h.y !== new Date(a * 864e5).getUTCFullYear() ? " (" + h.y + ")" : ""}</b></div><div class="brm"><span>Yılın kaçıncı günü</span><b>${yilGunu(a)}. gün</b></div><div class="brm"><span>Günü</span><b>${tarGun(a)}${resmiMi(a) ? " · " + resmiMi(a) : ""}</b></div></div>`;
  if (String(t.in == null ? "" : t.in).trim() === "") return bilgi + '<p class="not">Kaç iş günü sonrasını (eksi yazarsan öncesini) bulmak için sayıyı yaz.</p>'; if (k == null || k % 1 || Math.abs(k) > 5000) return bilgi + '<p class="not uyari">İş günü sayısı tam sayı olmalı (en çok 5000).</p>';
  const r = isGunuEkle(a, k, ct, rt), tak = Math.abs(r - a); S.tar = `${tarUzun(a)} ${k < 0 ? "eksi" : "artı"} ${sayi(Math.abs(k), 0)} iş günü: ${tarUzun(r)} ${tarGun(r)}`;
  return `<div class="kart"><div class="dev" style="font-size:2rem;line-height:1.2">${tarUzun(r)}</div><div class="altyz">${tarGun(r)} · takvimde ${sayi(tak, 0)} gün ${k < 0 ? "önce" : "sonra"}</div></div>${bilgi}<p class="not">Başlangıç günü sayılmaz. Pazar${ct ? "" : " ve cumartesi"} iş günü değildir.${rt ? " Yılbaşı, 23 Nisan, 1 Mayıs, 19 Mayıs, 15 Temmuz, 30 Ağustos ve 29 Ekim atlanır;" : " Resmî tatiller atlanmaz;"} Ramazan ve Kurban bayramı günleri her yıl değiştiği için atlanmaz, onları kendin ekle.</p>`;
}
const isForm = () => { const t = K.tarih; return `${tarAlan("t", "Hangi günden")}<label class="alan"><span>Kaç iş günü (geriye gitmek için eksi)</span><input id="tr_in" data-g="tarih" data-k="in" inputmode="text" value="${kac(t.in == null ? "" : t.in)}" autocomplete="off"></label><div class="grp">${anahtar("f_tct", "Cumartesi de iş günü", "", !!t.ct)}${anahtar("f_trt", "Resmî tatilleri atla", "Dinî bayramlar hariç", t.rt !== false)}</div>`; };

// ---- kayıt, yardım, eylemler -------------------------------------------------------------------------------------------------------------
Object.assign(ALET_EK, { mors: "mors alfabesi sos imdat isaret nokta cizgi", ekran: "ekran test olu piksel dokunmatik cozunurluk hz tazeleme ikinci el", kdv: "vergi dahil haric matrah fatura", pil: "batarya sarj sicaklik voltaj kapasite", ag: "internet wifi ip adresi dns vpn baglanti mobil veri", tarih: "gun takvim yas kac gun is gunu hafta numarasi mesai tatil", zaman: "geri sayim alarm mutfak cay sure bildirim" });
const YARDIM6 = {
  mors: "Yazıyı yaz, Mors karşılığını gör; sesle, fenerle ya da titreşimle çaldır. “Mors'tan yazıya” ile nokta ve çizgileri harfe çevir. Türkçe harflerin (Ç, Ğ, Ö, Ş, Ü) karşılığı vardır; ı ve i ikisi de iki noktadır.",
  ekran: "Renk sınaması ölü noktayı ve lekeyi, dokunma sınaması ekranın algılamayan yerini bulur. Üstteki bilgiler telefonun bildirdiği değerlerdir; tazeleme hızı bir saniyede ölçülür.",
  kdv: "Tutarı yaz, KDV dahil mi hariç mi olduğunu ve oranı seç. KDV'siz tutar, KDV ve KDV'li tutar birlikte çıkar. 1.250,50 gibi yazabilirsin; nokta binlik, virgül kuruş ayırır.",
  pil: "Pilin doluluğunu, sıcaklığını, voltajını ve şarj kaynağını gösterir. Değerler telefonun kendi ölçümüdür.",
  ag: "Telefonun Wi-Fi'ye mi mobil veriye mi bağlı olduğunu, internetin gelip gelmediğini, IP adresini ve DNS sunucusunu gösterir. İnternet yokken neyin eksik olduğunu anlamaya yarar.",
  zaman: "Hazır sürelerden birine dokun ya da sağ üstteki artıyla adını ve süresini kendin yaz. Aynı anda birkaç zamanlayıcı çalışır. Süre dolunca öter; yeni sürümde uygulama arkadayken ya da telefon kilitliyken de bildirimle ve alarm sesiyle haber verir.",
  tarih: "“Arası” iki tarih arasında kaç gün olduğunu, “Ekle” bir tarihten şu kadar gün sonrasını bulur. “İş günü” hafta sonlarını ve resmî tatilleri atlayarak sayar, günün hafta numarasını da gösterir. “Geri sayım”a önemli günleri yaz, kaç gün kaldığını göstersin."
};
Object.assign(YARDIM, YARDIM6);
ALET.zaman.onde = () => { if (!S.pencere && !yaziyor()) ciz(); };
for (const a of ["mors", "ekran", "kdv", "pil", "ag"]) { const t = ALET[a], c = t.ciz; t.ciz = p => { const h = c.call(t, p), d = yuv("yardim", "bilgi", "Nasıl kullanılır"), i = h.indexOf("</h1>"); return i < 0 ? h : h.slice(0, i + 5) + d + h.slice(i + 5); }; }
const EK6_EYLEM = {
  zamizin: () => izin("bildirim", v => { if (yerel("bildirimVar") === false) { if (yerel("ayarAc", "bildirim") !== true) serit("Telefonun ayarlarından bu uygulamanın bildirimlerini aç"); return; } if (!S.pencere) ciz(); if (v) serit("Tamam, süre dolunca bildirim gelecek"); }),
  morsyon: d => { if (K.mors.y === d.v) return; morsDur(); const e = morsMetin(); K.mors.y = d.v; S.mors = e; kaydet(); ciz(); },
  morshiz: d => { K.mors.h = d.v; kaydet(); const c = morsDur(); ciz(); if (c) serit("Durduruldu; yeni hızla yeniden çal"); }, morscal: d => morsCal(d.v), morsdur: () => { morsDur(); morsDugme(); },
  ekranrenk: () => ekranRenkBasla(), ekrandokun: () => ekranDokunBasla(), ekrankapat: () => { const s = S.dokSay || 0, n = DOK_SUT * DOK_SAT; ekranKapat(); serit(s >= n ? "Ekranın her yeri dokunmayı algılıyor" : s ? `${n} karenin ${s} tanesine dokunuldu. Yeşile dönmeyen yer varsa orası algılamıyor olabilir.` : "Hiçbir kareye dokunulmadı"); },
  kdvyon: d => { K.kdv.y = d.v; kaydet(); ciz(); }, kdvoran: d => { K.kdv.o = d.v; kaydet(); ciz(); if (d.v === "ozel" && $("#f_kdvo")) $("#f_kdvo").focus(); }, kdvpaylas: () => { if (S.kdvm) yerel("paylas", S.kdvm); },
  pilayar: () => { if (yerel("ayarAc", "pil") !== true) serit("Ayar ekranı açılamadı"); }, agayar: d => { if (yerel("ayarAc", d.v) !== true) serit("Ayar ekranı açılamadı"); }
};
const EK6_GIRDI = { f_mors: x => { S.mors = x.value; if (AL.mk) { morsDur(); morsDugme(); } $("#t_mors").innerHTML = morsSonuc(); }, f_kdvt: x => { K.kdv.t = x.value; kaydet(); $("#t_kdv").innerHTML = kdvSonuc(); }, f_kdvo: x => { K.kdv.oz = x.value; kaydet(); $("#t_kdv").innerHTML = kdvSonuc(); } };
const EK6_DEGIS = { f_tct: x => { K.tarih.ct = x.checked; kaydet(); $("#t_tar").innerHTML = tarSonuc(); }, f_trt: x => { K.tarih.rt = x.checked; kaydet(); $("#t_tar").innerHTML = tarSonuc(); } };
/** Arayüz 6'nın eklediği kayıt alanları bozuksa düzeltir. */
function ek6Duzelt() {
  const o = v => v && typeof v === "object" && !Array.isArray(v) ? v : {}, yz = v => typeof v === "string" || typeof v === "number" ? String(v) : "";
  const m = o(K.mors); K.mors = { y: m.y === "coz" ? "coz" : "yap", h: MORS_HIZ.some(x => x[0] === String(m.h)) ? String(m.h) : "90" };
  const k = o(K.kdv); K.kdv = { t: yz(k.t), o: ["1", "10", "20", "ozel"].includes(String(k.o)) ? String(k.o) : "20", oz: yz(k.oz), y: k.y === "dahil" ? "dahil" : "haric" };
  if (K.tarih && typeof K.tarih === "object") { K.tarih.in = yz(K.tarih.in); K.tarih.ct = !!K.tarih.ct; K.tarih.rt = K.tarih.rt !== false; }
  K.zam = (Array.isArray(K.zam) ? K.zam : []).filter(x => x && typeof x === "object" && typeof x.s === "number" && x.s > 0).map((x, i) => ({ id: yz(x.id) || "z" + i, ad: yz(x.ad).slice(0, 30) || "Zamanlayıcı", s: x.s, b: typeof x.b === "number" && x.b > 0 ? x.b : 0, k: typeof x.k === "number" && x.k >= 0 ? Math.min(x.k, x.s) : x.s, d: !!x.d }));
}
