"use strict";
/* Alet çantası — dördüncü çekmece (arayüz 4): alet listesinde arama, sık kullanılan ve son açılan; açıölçer, hız ve yükseklik, ışık ölçer,
   renk bulucu, zamanlayıcı, yüzde, hesap bölüş, şifre, yazı araçları, dünya saati; barkod. ALET (aletler.js) nesnesine eklenir. */

// ---- alet listesi ----------------------------------------------------------------------------------------------------------------
const ALET_EK = { cetvel: "uzunluk olc santim inc", terazi: "egim duz raf", boy: "mesafe yukseklik metre", pusula: "kible yon kuzey", buyutec: "mercek yakinlastir oku", fener: "isik lamba el feneri sos", gurultu: "ses desibel db", birim: "cevir donustur kilo metre litre sicaklik donum", usta: "fayans boya parke beton sap duvar kagidi", metal: "civi dedektor demir", krono: "sure tur kosu", kura: "zar yazi tura cekilis rastgele", sayac: "say tik adet", tarih: "gun takvim yas kac gun", iban: "banka hesap", metronom: "ritim tempo muzik", tabela: "led yazi ekran", aci: "egim derece sakul aci gonye rampa", hizgps: "kilometre rakim konum gps surat hiz", isik: "luks lux aydinlik", renk: "boya ton hex kod", zaman: "geri sayim alarm mutfak cay sure", yuzde: "indirim zam oran yuzde", bolus: "bahsis hesap adisyon kisi basi", sifre: "parola pin", yazi: "metin harf kelime say buyuk kucuk", saat: "saat farki ulke sehir almanya" };
const aletVar = a => CEKMECE.some(c => c[0] === a);
/** Alet takımları: [kimlik, ad, aletler]. Listede bu sırayla durur. */
const GRUP = [["olcum", "Ölçüm", ["cetvel", "terazi", "aci", "pusula", "metal", "gurultu", "isik", "titresim", "hizgps"]], ["kamera", "Kamera ve ışık", ["fener", "buyutec", "ayna", "boy", "renk", "mors"]], ["hesap", "Hesap", ["birim", "yuzde", "kdv", "bolus", "usta", "mutfak", "beden", "iban", "kura", "sayac"]], ["zaman", "Zaman", ["krono", "zaman", "tarih", "saat", "metronom"]], ["yazi", "Yazı", ["notlar", "yazi", "sifre", "tabela"]], ["telefon", "Telefon", ["pil", "ag", "ekran"]]];
const aletBul = a => CEKMECE.find(c => c[0] === a);
const cekCiz = c => { const fv = K.fav.includes(c[0]); return `<div class="cek ${c[0] === "fener" && yerel("fenerAcik") ? "yan" : ""}" data-v="${c[0]}"><button class="cekb" data-a="aletac" data-v="${c[0]}"><span class="et">${ik(c[0])}<span><b>${c[1]}</b><small>${c[2]}</small></span></span></button><button class="yld ${fv ? "sec" : ""}" data-a="favori" data-v="${c[0]}" aria-pressed="${fv}" aria-label="${fv ? "Sık kullanılanlardan çıkar" : "Sık kullanılanlara ekle"}: ${c[1]}">${ik(fv ? "yildiz" : "yildizbos")}</button></div>`; };
const dolap = l => `<div class="dolap">${l.map(cekCiz).join("")}</div>`;
/** Arama varsa tek liste; yoksa önce yıldızlılar (kendi sıralarıyla), sonra takım takım. Bir alet ekranda yalnız bir kez durur. */
function aletListe() {
  const q = sade(S.aara || ""), f = K.fav.map(aletBul).filter(Boolean), g = S.agrup || "", kalan = GRUP.reduce((l, x) => l.concat(x[2]), []), dis = CEKMECE.filter(c => !kalan.includes(c[0])).map(c => c[0]);
  if (q) { const l = f.concat(CEKMECE.filter(c => !K.fav.includes(c[0]))).filter(c => sade(c[1] + " " + c[2] + " " + (ALET_EK[c[0]] || "")).includes(q)); return l.length ? dolap(l) : '<p class="not" role="status">Böyle bir alet yok. Başka bir sözcükle ara.</p>'; }
  const takim = GRUP.map((x, i) => [x[0], x[1], x[2].concat(i === GRUP.length - 1 ? dis : []).map(aletBul).filter(Boolean)]);
  if (g) { const t = takim.find(x => x[0] === g); return t ? dolap(t[2]) : ""; }
  return (f.length ? `<div class="bas"><h2>Sık kullandıkların</h2>${f.length > 1 ? '<button class="bag" data-a="favsira">Sırala</button>' : ""}</div>${dolap(f)}` : "") + takim.map(t => { const l = t[2].filter(c => !K.fav.includes(c[0])); return l.length ? `<h2 class="bs">${t[1]}</h2>${dolap(l)}` : ""; }).join("");
}
function aletlerS() {
  const son = K.sonAlet.map(aletBul).filter(Boolean);
  return `${ust("Alet çantası")}${guncelKart()}<label class="ara">${ik("ara")}<input id="f_aara" type="search" value="${kac(S.aara || "")}" placeholder="Alet ara: pusula, yüzde, not…" autocomplete="off" aria-label="Alet ara"></label>${son.length ? `<div class="cip kay sonl" aria-label="Son açtıkların">${son.map(c => `<button data-a="aletac" data-v="${c[0]}">${ik(c[0])}${c[1]}</button>`).join("")}</div>` : ""}<div id="t_agr" ${sade(S.aara || "") ? "hidden" : ""}>${cipler("agrup", [["", "Hepsi"]].concat(GRUP.map(x => [x[0], x[1]])), S.agrup || "", true)}</div><div id="t_dolap">${aletListe()}</div><p class="not">Yıldıza dokunduğun alet en üste çıkar. Her aletin sağ üstündeki bilgi düğmesi nasıl kullanılacağını anlatır.</p>`;
}
function favSiraPenceresi() { pencere("favsira", `<h2>Sık kullandıklarını sırala</h2><div class="grp">${K.fav.map(aletBul).filter(Boolean).map((c, i, l) => `<div class="hz"><span class="fsad"><b>${c[1]}</b></span><button class="yu" data-a="favkay" data-v="${c[0]}" data-y="-1" aria-label="Yukarı al: ${c[1]}" ${i ? "" : "disabled"}>${ik("yukari")}</button><button class="yu" data-a="favkay" data-v="${c[0]}" data-y="1" aria-label="Aşağı al: ${c[1]}" ${i < l.length - 1 ? "" : "disabled"}>${ik("asagi")}</button></div>`).join("")}</div><button class="ana genis" data-a="kapat">Tamam</button>`, () => { if (S.sekme === "alet" && !S.yol.length) ciz(); }); }
/** Algılayıcıdan 3 saniyede hiç okuma gelmezse açıkça söyler; yanlış bir sıfır göstermektense. */
function algiNobet(sec) { const a = AL; clearTimeout(a.nobet); a.geldi = false; a.nobet = setTimeout(() => { const e = $(sec); if (AL === a && !a.geldi && e) { e.textContent = "Algılayıcıdan okuma gelmiyor. Telefonu kılıfından çıkarıp yeniden dene."; e.className = "altyz uyari"; } }, 3000); }
{ const e = window.algi; window.algi = (ne, a, b, c) => { AL.geldi = true; e(ne, a, b, c); }; }
{ const e = window.yerGeldi; window.yerGeldi = y => { e(y); const t = sayfaTanimi(); if (t && t.yer) t.yer(y); }; }

// ---- açıölçer: telefonun eğiminden ya da ekranda iki kolla -------------------------------------------------------------------------
const aciKip = () => VAR.ivme ? S.acikip || "alg" : "ekr";
/** İvmeden açı: yatık telefonda yüzeyin eğimi, dik telefonda uzun kenarın yatayla açısı (0–90). */
function aciHesap(x, y, z) { const g = Math.sqrt(x * x + y * y + z * z) || 1, yat = Math.abs(z) / g > .75; if (yat) return { a: Math.acos(Math.min(1, Math.abs(z) / g)) * DER, yat }; let h = Math.abs(Math.atan2(x, y) * DER); if (h > 90) h = 180 - h; return { a: 90 - h, yat }; }
const egimYazi = (a, dik) => a > 89.5 ? "Dimdik" : a < .05 ? "Düz" : dik && a > 45 ? `Düşeyden ${sayi(90 - a, 1)}° yatık · 1 metrede ${sayi(Math.tan((90 - a) / DER) * 100, 1)} cm kaçık` : `Eğim %${sayi(Math.tan(a / DER) * 100, 1)} · 1 metrede ${sayi(Math.tan(a / DER) * 100, 1)} cm`;
ALET.aci = { ad: "Açıölçer", tam: true,
  ciz: () => { const m = aciKip(); return `${ust("Açıölçer")}${VAR.ivme ? bolme("acikip", [["alg", "Telefonu yasla"], ["ekr", "Ekranda ölç"]], m) : '<p class="not">Telefonda eğim algılayıcısı yok. Ölçeceğin şeyi ekrana koy, kolları kenarlarına getir.</p>'}<div class="sahne"><canvas id="t_acc" aria-label="Açıölçer"></canvas></div><div class="dev" id="t_acd" role="status">–</div><div class="altyz" id="t_aca">${m === "alg" ? "Bekleniyor" : "İki kolu sürükle"}</div><div class="tus">${m === "alg" ? `<button class="ana" data-a="acitut" id="t_act">${AL.tut ? "Devam et" : "Tut"}</button>` : '<button class="iki" data-a="acidik">Gönye (90°)</button>'}</div>`; },
  acildi() { AL = { p: [25, 70] }; yerel("ekranAcik", true); this.kur(); }, yenilendi() { AL.t = null; this.kur(); }, kapandi() { clearTimeout(AL.nobet); yerel("algi", ""); yerel("ekranAcik", false); },
  kur() {
    const m = aciKip(), el = $("#t_acc"); if (!el) return; AL.t = tuval(el); yerel("algi", m === "alg" ? "ivme" : "");
    if (m === "alg") { el.onpointerdown = null; if (AL.v) aciCiz(AL.sn.a, AL.sn.yat); else { aciCiz(0, true, true); algiNobet("#t_aca"); } return; }
    clearTimeout(AL.nobet); const { w, h } = AL.t, cx = w / 2, cy = h - 34, R = Math.max(40, Math.min(w / 2 - 26, h - 70)); let tut = -1; el.style.touchAction = "none";
    const ac = v => { const r = el.getBoundingClientRect(); return Math.max(0, Math.min(180, Math.atan2(cy - (v.clientY - r.top), v.clientX - r.left - cx) * DER)); };
    el.onpointerdown = v => { const a = ac(v); tut = Math.abs(a - AL.p[0]) <= Math.abs(a - AL.p[1]) ? 0 : 1; AL.p[tut] = a; ekrCiz(cx, cy, R); try { el.setPointerCapture(v.pointerId); } catch (x) {} };
    el.onpointermove = v => { if (tut < 0) return; AL.p[tut] = ac(v); ekrCiz(cx, cy, R); }; el.onpointerup = el.onpointercancel = () => { tut = -1; }; ekrCiz(cx, cy, R);
  },
  algi(ne, x, y, z) { if (ne !== "ivme" || aciKip() !== "alg" || AL.tut || !$("#t_acc")) return; if (!AL.t) AL.t = tuval($("#t_acc")); AL.v = [x, y, z]; AL.sn = aciHesap(x, y, z); aciCiz(AL.sn.a, AL.sn.yat); } };
function kadran(c, cx, cy, R) {
  c.strokeStyle = renkO("--celik"); c.lineWidth = 5; c.fillStyle = renkO("--kart"); c.beginPath(); c.arc(cx, cy, R, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.textAlign = "center"; c.textBaseline = "middle"; c.font = "500 12px Roboto,sans-serif";
  for (let d = 0; d <= 180; d += 5) { const r = d / DER, u = d % 30 === 0 ? 16 : d % 10 === 0 ? 11 : 6; c.strokeStyle = d % 30 ? renkO("--soluk") : renkO("--yazi"); c.lineWidth = d % 30 ? 1 : 1.8; c.beginPath(); c.moveTo(cx + Math.cos(r) * (R - 4), cy - Math.sin(r) * (R - 4)); c.lineTo(cx + Math.cos(r) * (R - 4 - u), cy - Math.sin(r) * (R - 4 - u)); c.stroke(); if (d % 30 === 0 && R > 110) { c.fillStyle = renkO("--soluk"); c.fillText(d > 90 ? 180 - d : d, cx + Math.cos(r) * (R - 32), cy - Math.sin(r) * (R - 32)); } }
}
function aciCiz(a, yat, bos) {
  const { c, w, h } = AL.t, cx = w / 2, cy = h - 34, R = Math.max(40, Math.min(w / 2 - 26, h - 70)), r = a / DER; c.clearRect(0, 0, w, h); kadran(c, cx, cy, R);
  if (!bos) { c.strokeStyle = renkO("--ana"); c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(r) * (R - 12), cy - Math.sin(r) * (R - 12)); c.stroke(); c.fillStyle = renkO("--ana"); c.globalAlpha = .14; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R * .45, -r, 0); c.closePath(); c.fill(); c.globalAlpha = 1; } c.fillStyle = renkO("--yazi"); c.beginPath(); c.arc(cx, cy, 6, 0, 7); c.fill();
  if (bos) return; $("#t_acd").textContent = sayi(a, 1) + "°"; const e = $("#t_aca"); e.className = "altyz"; e.textContent = (yat ? "Yüzeyin eğimi" : "Uzun kenarın yatayla açısı") + " · " + egimYazi(a, !yat);
}
function ekrCiz(cx, cy, R) {
  const { c, w, h } = AL.t, f = Math.abs(AL.p[0] - AL.p[1]); c.clearRect(0, 0, w, h); kadran(c, cx, cy, R); c.fillStyle = renkO("--ana"); c.globalAlpha = .14; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R * .5, -Math.max(AL.p[0], AL.p[1]) / DER, -Math.min(AL.p[0], AL.p[1]) / DER); c.closePath(); c.fill(); c.globalAlpha = 1;
  for (const a of AL.p) { const r = a / DER, x = cx + Math.cos(r) * R, y = cy - Math.sin(r) * R; c.strokeStyle = renkO("--ana"); c.lineWidth = 3; c.beginPath(); c.moveTo(cx, cy); c.lineTo(x, y); c.stroke(); c.fillStyle = renkO("--ana"); c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); }
  c.fillStyle = renkO("--yazi"); c.beginPath(); c.arc(cx, cy, 6, 0, 7); c.fill(); $("#t_acd").textContent = sayi(f, 1) + "°"; $("#t_aca").textContent = f > 179.5 ? "Düz çizgi" : Math.abs(f - 90) < .5 ? "Dik açı (gönye)" : f < 90 ? "Dar açı · tümleri " + sayi(90 - f, 1) + "°" : "Geniş açı · bütünleri " + sayi(180 - f, 1) + "°";
}

// ---- hız ve yükseklik: uydudan; hiçbir yere gönderilmez -----------------------------------------------------------------------------------
const yolYazi = m => m < 1000 ? sayi(m, 0) + " m" : sayi(m / 1000, 2) + " km";
/** Bir konum okumasını işler: {hiz km/sa | null, yol m, mx}. Hız, doğruluk 50 metreden kötüyse gösterilmez; 1 km/sa altı duruyor sayılır. */
function hizIsle(d, y) {
  const z = y.z || Date.now(), iyi = y.hiz != null && y.dog <= 50, h = iyi ? (y.hiz * 3.6 < 1 ? 0 : y.hiz * 3.6) : null;
  if (d.son && h && z > d.son) d.yol += y.hiz * Math.min(10, (z - d.son) / 1000); if (h != null) d.mx = Math.max(d.mx, h); if (!d.son || z > d.son) d.son = z; return h;
}
ALET.hizgps = { ad: "Hız ve yükseklik",
  ciz: () => `${ust("Hız ve yükseklik", yuv("hizsifir", "yenile", "Sıfırla"))}<div class="kart"><div class="dev" id="t_hz">–<small>km/sa</small></div><div class="altyz" id="t_hza" role="status">Konum bekleniyor</div></div><div class="kart uc"><span><b id="t_hyk">–</b><small>Yükseklik</small></span><span><b id="t_hmx">–</b><small>En hızlı</small></span><span><b id="t_hyl">–</b><small>Gidilen yol</small></span></div><div id="t_hko"></div>
    <p class="not">Uydu açık havada çalışır; içeride ya da ilk dakikada şaşabilir. Yükseklik uydudan gelir, 20–40 metre yanılabilir. Araç kullanırken telefona bakma. Konumun hiçbir yere gönderilmez.</p>`,
  acildi() { AL = { mx: 0, yol: 0, son: 0 }; yerel("ekranAcik", true); this.basla(); }, onde() { this.dur(); this.basla(); },
  basla() { const a = AL; izin("konum", v => { if (AL !== a || !$("#t_hz")) return; if (!v) { hizDurum("Konum izni verilmedi. Hız için izin gerekli.", '<button class="ana genis" data-a="izinayar">İzni aç</button>'); return; } if (yerelVar("yerSurekli")) yerel("yerSurekli", true); else { yerel("yer"); a.z = setInterval(() => yerel("yer"), 2500); } a.nobet = setTimeout(() => { if (AL === a && !a.son && $("#t_hza") && !a.kapali) hizDurum("Uydu aranıyor. Açık havaya çık, biraz bekle."); }, 6000); }); },
  dur() { clearInterval(AL.z); clearTimeout(AL.nobet); if (yerelVar("yerSurekli")) yerel("yerSurekli", false); }, kapandi() { this.dur(); yerel("ekranAcik", false); },
  yer(y) {
    if (!$("#t_hz")) return; if (!y) { AL.kapali = true; hizDurum("Telefonun konumu kapalı.", '<button class="ana genis" data-a="konumac">Konumu aç</button>'); return; } AL.kapali = false;
    const h = hizIsle(AL, y); $("#t_hz").innerHTML = (h == null ? "–" : Math.round(h)) + "<small>km/sa</small>"; $("#t_hyk").textContent = y.yuk == null ? "–" : sayi(y.yuk, 0) + " m"; $("#t_hmx").textContent = Math.round(AL.mx) + " km/sa"; $("#t_hyl").textContent = yolYazi(AL.yol);
    const e = $("#t_hza"); e.className = "altyz" + (y.dog > 50 ? " uyari" : ""); e.textContent = y.dog > 50 ? `Uydu zayıf (±${sayi(y.dog, 0)} m), hız gösterilemiyor` : `Doğruluk ±${sayi(y.dog, 0)} m` + (h > 3 && y.yon != null ? " · " + YONLER[Math.round(y.yon / 45) % 8] + " yönüne" : "");
    const k = y.lat.toFixed(5) + ", " + y.lon.toFixed(5); AL.k = k; $("#t_hko").innerHTML = `<div class="grp"><button class="brm" data-a="kopya" data-v="${k}"><span>Enlem, boylam</span><b>${k}</b></button></div><button class="iki genis" data-a="hizpaylas">${ik("paylas")}Konumumu paylaş</button>`;
  } };
function hizDurum(m, dug) { const e = $("#t_hza"); if (!e) return; e.className = "altyz uyari"; e.textContent = m; if (dug != null) $("#t_hko").innerHTML = dug; }

// ---- ışık ölçer -----------------------------------------------------------------------------------------------------------------------
const ISIK_YAZI = [[10, "Karanlık"], [50, "Loş"], [150, "Koridor, depo için yeter"], [300, "Oturma odası ışığı"], [500, "Okuma, yazı, kasa için uygun"], [1000, "Tezgâh ve ince iş için iyi"], [10000, "Çok aydınlık"], [1e12, "Gün ışığı"]];
const isikYazi = v => ISIK_YAZI.find(x => v < x[0])[1];
ALET.isik = { ad: "Işık ölçer",
  ciz: () => VAR.isik ? `${ust("Işık ölçer", yuv("isiksifir", "yenile", "Sıfırla"))}<div class="kart"><div class="dev" id="t_lx">–</div><div class="gosterge" id="t_lgos"><i></i></div><div class="altyz" id="t_lxa" role="status">Bekleniyor</div></div><div class="kart uc"><span><b id="t_lmn">–</b><small>En az</small></span><span><b id="t_lor">–</b><small>Ortalama</small></span><span><b id="t_lmx">–</b><small>En çok</small></span></div>
    <p class="not">Algılayıcı telefonun ön yüzünde, üst kenarda durur: ekranı ışığa doğru tut, elinle kapatma. Raf, tezgâh ve kasa için 300–500 lüks iyidir. Telefon ölçü aleti değildir, yaklaşık gösterir.</p>` : ust("Işık ölçer") + (VAR.isik === false ? algiYok("Telefonun ışık algılayıcısı yok.") : bos("bilgi", "Uygulamayı güncelle", "Işık ölçer için Alet Çantası'nın yeni sürümü gerekiyor. Ayarlar sekmesinden güncellemeye bak.")),
  acildi() { AL = { n: 0, top: 0 }; if (!VAR.isik) return; yerel("algi", "isik"); yerel("ekranAcik", true); algiNobet("#t_lxa"); }, kapandi() { clearTimeout(AL.nobet); yerel("algi", ""); yerel("ekranAcik", false); },
  algi(ne, v) {
    if (ne !== "isik" || !$("#t_lx") || !(v >= 0)) return; AL.n++; AL.top += v; AL.mn = AL.mn == null ? v : Math.min(AL.mn, v); AL.mx = Math.max(AL.mx || 0, v); const yz = x => sayi(x, x < 10 ? 1 : 0);
    $("#t_lx").innerHTML = yz(v) + "<small>lüks</small>"; $("#t_lgos").firstChild.style.width = Math.min(100, Math.log(v + 1) / Math.log(10) / 5 * 100) + "%"; const e = $("#t_lxa"); e.className = "altyz"; e.textContent = isikYazi(v); $("#t_lmn").textContent = yz(AL.mn); $("#t_lmx").textContent = yz(AL.mx); $("#t_lor").textContent = yz(AL.top / AL.n);
  } };

// ---- renk bulucu ---------------------------------------------------------------------------------------------------------------------------
const renkHex = c => "#" + c.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("").toUpperCase();
/** [r,g,b] → [ton 0–360, doygunluk %, açıklık %]. */
function renkHsl(c) { const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, Math.round(l * 100)]; const s = d / (1 - Math.abs(2 * l - 1)), h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [Math.round(h * 60) % 360, Math.round(s * 100), Math.round(l * 100)]; }
function renkAd(c) {
  const [h, s, l] = renkHsl(c); if (l <= 8) return "Siyah"; if (l >= 94) return "Beyaz"; if (s <= 10) return l < 35 ? "Koyu gri" : l > 70 ? "Açık gri" : "Gri";
  if (h >= 15 && h < 45 && l < 38) return l < 22 ? "Koyu kahverengi" : "Kahverengi"; if (h >= 15 && h < 60 && s < 45 && l >= 60) return "Bej";
  const ad = h < 15 || h >= 345 ? "Kırmızı" : h < 45 ? "Turuncu" : h < 68 ? "Sarı" : h < 160 ? "Yeşil" : h < 195 ? "Turkuaz" : h < 255 ? "Mavi" : h < 315 ? "Mor" : "Pembe";
  if (ad === "Mavi" && l < 30) return "Lacivert"; if (ad === "Kırmızı" && l < 30) return "Bordo"; if (ad === "Kırmızı" && l > 75) return "Açık pembe"; return (l < 30 ? "Koyu " : l > 72 ? "Açık " : "") + (l < 30 || l > 72 ? kucuk(ad) : ad);
}
function renkYaz() { const c = AL.rgb; if (!c || !$("#t_rk")) return; const x = renkHex(c); $("#t_rk").style.background = x; $("#t_ra").textContent = renkAd(c); $("#t_rh").textContent = `${x} · Kırmızı ${c[0]}, yeşil ${c[1]}, mavi ${c[2]}`; }
function renkBak() {
  const v = $("#t_vid"); if (!v || !AL.akis) return;
  if (v.videoWidth && !AL.don) { const c = AL.c || (AL.c = document.createElement("canvas")); c.width = c.height = 8; const x = c.getContext("2d"), u = Math.max(8, Math.round(Math.min(v.videoWidth, v.videoHeight) * .03)); x.drawImage(v, (v.videoWidth - u) / 2, (v.videoHeight - u) / 2, u, u, 0, 0, 8, 8); const d = x.getImageData(0, 0, 8, 8).data, t = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) { t[0] += d[i]; t[1] += d[i + 1]; t[2] += d[i + 2]; } AL.rgb = t.map(q => Math.round(q / 64)); renkYaz(); }
  AL.z = setTimeout(renkBak, 200);
}
ALET.renk = { ad: "Renk bulucu", tam: true,
  ciz: () => `${ust("Renk bulucu")}<div class="sahne kara"><video id="t_vid" playsinline muted></video><div class="hedef"></div></div><div class="rnk"><i id="t_rk"></i><div><b id="t_ra" role="status">Kamera açılıyor</b><small id="t_rh">Artıyı rengin üstüne getir</small></div></div><div class="tus"><button class="iki" data-a="rnkkop">Kodu kopyala</button><button class="ana" data-a="rnkdon" id="t_rd">Dondur</button></div>`,
  async acildi() { AL = {}; yerel("ekranAcik", true); const a = await kameraAc($("#t_vid")); if (!a) { if ($("#t_vid")) { kameraYok(); $("#t_ra").textContent = "Kamera yok"; $("#t_rh").textContent = ""; } return; } AL.akis = a; renkBak(); }, kapandi() { clearTimeout(AL.z); kameraKapat(); yerel("ekranAcik", false); } };

// ---- zamanlayıcı: birden çok, adlı. Bitiş anı saklanır; uygulama açıkken çalar --------------------------------------------------------------
const ZAM = { t: 0, cal: 0, uy: 0 };
const zamKalan = x => x.b ? Math.max(0, x.b - Date.now()) : x.k;
function zamYazi(ms) { const s = Math.ceil(ms / 1000 - 1e-6), i = n => String(n).padStart(2, "0"); return (s >= 3600 ? Math.floor(s / 3600) + ":" : "") + i(Math.floor(s / 60) % 60) + ":" + i(s % 60); }
const sureYazi = ms => { const s = Math.round(ms / 1000), sa = Math.floor(s / 3600), d = Math.floor(s / 60) % 60, n = s % 60; return [sa && sa + " saat", d && d + " dakika", n && n + " saniye"].filter(Boolean).join(" ") || "0 saniye"; };
const bipHazir = () => { try { sesB = sesB || new (window.AudioContext || window.webkitAudioContext)(); sesB.resume(); } catch (x) {} };
function zamSus() { clearInterval(ZAM.cal); ZAM.cal = 0; }
function zamCal(l, gec) {
  zamSus(); let n = 0; const vur = () => { if (n++ > 45) { zamSus(); return; } bip(1175, .22); setTimeout(() => bip(1568, .25), 260); yerel("titre", 350); }; vur(); ZAM.cal = setInterval(vur, 1300);
  pencere("zamdoldu", `<h2>${kac(l.map(x => x.ad).join(", "))}</h2><p class="not" role="alert">Süre doldu${gec > 90000 ? ", " + sureYazi(Math.round(gec / 60000) * 60000) + " önce" : ""}. (${l.map(x => sureYazi(x.s)).join(", ")})</p><button class="ana genis" data-a="kapat">Sustur</button>`, zamSus);
}
function zamTik() {
  if (S.pencere === "yenilik") return;                       // yenilikler okunurken üstüne açılmaz; kapanınca haber verir
  const z = Date.now(), bitti = []; let cal = false, gec = 0; for (const x of K.zam) { if (x.b && z >= x.b) { bitti.push(x); gec = Math.max(gec, z - x.b); x.b = 0; x.k = 0; x.d = true; } if (x.b) cal = true; }
  if (bitti.length) { kaydet(); zamCal(bitti, gec); if (S.sekme === "alet" && ustSayfa() && ustSayfa().ad === "zaman") ciz(); }
  $$("[data-z]").forEach(e => { const x = K.zam.find(q => q.id === e.dataset.z); if (x && !x.d) e.textContent = zamYazi(zamKalan(x)); });
  if (cal) { if (z - ZAM.uy > 4000) { ZAM.uy = z; yerel("ekranAcik", true); } } else if (ZAM.t) { clearInterval(ZAM.t); ZAM.t = 0; if (ZAM.uy) { ZAM.uy = 0; const t = sayfaTanimi(); if (!ustSayfa() || t.ad === "Zamanlayıcı") yerel("ekranAcik", false); } }
}
const zamKur = () => { if (!ZAM.t && K.zam.some(x => x.b)) { ZAM.t = setInterval(zamTik, 250); ZAM.uy = Date.now(); yerel("ekranAcik", true); } };
const zamYeni = (ad, ms) => ({ id: Date.now().toString(36) + rast(1000), ad, s: ms, b: 0, k: ms, d: false });
ALET.zaman = { ad: "Zamanlayıcı",
  ciz: () => `${ust("Zamanlayıcı", yuv("zamekle", "arti", "Zamanlayıcı ekle"))}${K.zam.length ? K.zam.map(x => { const k = zamKalan(x); return `<div class="kart zmk ${x.d ? "doldu" : ""}"><div class="zmu"><b>${kac(x.ad)}</b><small>${sureYazi(x.s)}</small><button class="yu" data-a="zamsil" data-v="${x.id}" aria-label="Sil: ${kac(x.ad)}">${ik("cop")}</button></div><div class="dev" data-z="${x.id}" role="timer">${x.d ? "Doldu" : zamYazi(k)}</div><div class="tus">${x.b ? `<button class="iki" data-a="zamart" data-v="${x.id}">+1 dk</button>` : ""}<button class="iki" data-a="zamsifir" data-v="${x.id}" ${!x.d && !x.b && k === x.s ? "disabled" : ""}>Baştan</button><button class="ana" data-a="zambas" data-v="${x.id}">${x.d ? "Yeniden başlat" : x.b ? "Duraklat" : k < x.s ? "Sürdür" : "Başlat"}</button></div></div>`; }).join("") : bos("zaman", "Zamanlayıcı yok", "Çay, fırın, otopark, mola… Her birine ad ver, aynı anda birkaçı çalışsın.")}
    <h2 class="bs">Hemen başlat</h2>${cipler("zamhizli", [1, 3, 5, 10, 15, 20, 30, 45, 60].map(d => [d, d + " dk"]), "")}${zamHazir()}${zamNot()}`,
  acildi() { zamKur(); zamTik(); } };
function zamPenceresi() { pencere("zam", `<h2>Yeni zamanlayıcı</h2><form id="g_zam">${alan("f_zad", "Adı", "", 'maxlength="30" placeholder="Çay"')}<div class="ikialan">${alan("f_zdk", "Dakika", "", 'inputmode="numeric"')}${alan("f_zsn", "Saniye", "", 'inputmode="numeric"')}</div><div class="grp">${anahtar("f_zsak", "Bu süreyi sakla", "Sonra tek dokunuşla başlar", false)}</div><button class="ana genis">Ekle ve başlat</button></form>`); $("#f_zad").focus(); }

// ---- yüzde ---------------------------------------------------------------------------------------------------------------------------------
/** A ve B'den bütün yüzde hesapları: [ad, yazı]. Bölünemeyen satır atlanır. */
function yuzdeSat(a, b) {
  const y = x => "%" + sayi(x, 2), s = x => sayi(x, 2), l = [[`${s(a)} sayısının %${s(b)}'i`, s(a * b / 100)], [`${s(a)} tutarına %${s(b)} zam`, s(a * (1 + b / 100))], [`${s(a)} tutarından %${s(b)} indirim`, s(a * (1 - b / 100))]];
  if (b) l.push([`${s(a)}, ${s(b)} sayısının yüzde kaçı`, y(a / b * 100)]); if (a) l.push([`${s(a)} → ${s(b)} değişim`, (b >= a ? "artış " : "azalış ") + y(Math.abs(b - a) / Math.abs(a) * 100)]); if (b) l.push([`%${s(b)}'i ${s(a)} olan sayı`, s(a / b * 100)]); return l;
}
function yuzdeSonuc() { const a = sayiOku(K.yuzde.a), b = sayiOku(K.yuzde.b); if (a == null || b == null) return '<p class="not">İki sayıyı da yaz; bütün yüzde hesapları birlikte çıkar. Örnek: 200 ve 15 yaz, %15 eder 30 çıkar.</p>'; return `<div class="grp">${yuzdeSat(a, b).map(x => `<button class="brm" data-a="kopya" data-v="${kac(x[1])}"><span>${kac(x[0])}</span><b>${kac(x[1])}</b></button>`).join("")}</div><button class="iki genis" data-a="yuzdepaylas">${ik("paylas")}Paylaş</button><p class="not">Sonucu kopyalamak için dokun.</p>`; }
ALET.yuzde = { ad: "Yüzde hesabı", ciz: () => `${ust("Yüzde hesabı")}<div class="ikialan"><label class="alan buyuk"><span>Sayı ya da tutar</span><input id="f_ya" data-g="yuzde" data-k="a" inputmode="decimal" value="${kac(K.yuzde.a)}" autocomplete="off"></label><label class="alan buyuk"><span>Yüzde ya da 2. sayı</span><input id="f_yb" data-g="yuzde" data-k="b" inputmode="decimal" value="${kac(K.yuzde.b)}" autocomplete="off"></label></div><div id="t_yz">${yuzdeSonuc()}</div>` };

// ---- hesap bölüş -----------------------------------------------------------------------------------------------------------------------------
/** {t tutar, n kişi, b bahşiş %, y yuvarla} → {bah, top, kisi, artan} ya da null. */
function bolusHesap(v) { const t = sayiOku(v.t), n = sayiOku(v.n), b = sayiOku(v.b) || 0; if (!(t > 0) || !(n >= 1) || n % 1 || n > 500 || !(b >= 0 && b <= 100)) return null; const kr = x => Math.round((x + 1e-9) * 100) / 100, bah = kr(t * b / 100), top = kr(t + bah), ham = top / n, kisi = v.y ? Math.ceil(ham - 1e-9) : Math.ceil(ham * 100 - 1e-6) / 100; return { bah, top, kisi, artan: kr(kisi * n - top) }; }
function bolusSonuc() { const r = bolusHesap(K.bolus); S.bolus = r; if (!r) return '<p class="not">Hesabı ve kişi sayısını yaz.</p>'; return `<div class="kart"><div class="dev" style="font-size:2.8rem" role="status">${para(r.kisi)}</div><div class="altyz">kişi başı</div>${r.bah ? `<div class="brm"><span>Bahşiş</span><b>${para(r.bah)}</b></div>` : ""}<div class="brm"><span>Toplam</span><b>${para(r.top)}</b></div>${r.artan ? `<div class="brm"><span>Böyle toplanınca artan</span><b>${para(r.artan)}</b></div>` : ""}</div><button class="iki genis" data-a="boluspaylas">${ik("paylas")}Paylaş</button>`; }
ALET.bolus = { ad: "Hesap bölüş", ciz: () => { const v = K.bolus; return `${ust("Hesap bölüş")}<div class="ikialan"><label class="alan buyuk"><span>Hesap (₺)</span><input id="f_bt" data-g="bolus" data-k="t" inputmode="decimal" value="${kac(v.t)}" autocomplete="off"></label><label class="alan buyuk"><span>Kaç kişi</span><input id="f_bn" data-g="bolus" data-k="n" inputmode="numeric" value="${kac(v.n)}" autocomplete="off"></label></div><div class="alan"><span>Bahşiş</span>${bolme("bolusbah", [["0", "Yok"], ["5", "%5"], ["10", "%10"], ["15", "%15"], ["20", "%20"]], v.b)}</div><label class="alan"><span>Başka bir bahşiş oranı (%)</span><input id="f_bah" inputmode="decimal" value="${["0", "5", "10", "15", "20"].includes(String(v.b)) ? "" : kac(v.b)}" placeholder="Örneğin 12" autocomplete="off"></label><div class="grp">${anahtar("f_by", "Kişi başını tam liraya yuvarla", "Bozuk parayla uğraşma", v.y)}</div><div id="t_bol">${bolusSonuc()}</div>`; } };

// ---- şifre üretici: saklanmaz, hiçbir yere gönderilmez -------------------------------------------------------------------------------------------
const SFR = { k: "abcdefghijklmnopqrstuvwxyz", b: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", r: "0123456789", i: "!@#$%&*?-+=" };
/** Ayarlara göre kullanılacak harf kümeleri. */
function sifreKume(a) { if (a.pin) return [SFR.r]; const l = [SFR.k]; if (a.b) l.push(SFR.b); if (a.r) l.push(SFR.r); if (a.i) l.push(SFR.i); return a.k ? l.map(s => s.replace(/[lIO01o]/g, "")) : l; }
/** Her kümeden en az bir harf; sırası karıştırılır. */
function sifreUret(a) { const l = sifreKume(a), h = l.join(""), n = Math.max(a.pin ? 4 : 6, Math.min(a.pin ? 12 : 40, a.n)); let s = l.slice(0, n).map(k => k[rast(k.length)]); while (s.length < n) s.push(h[rast(h.length)]); return karistir(s).join(""); }
const sifreBit = a => Math.max(a.pin ? 4 : 6, Math.min(a.pin ? 12 : 40, a.n)) * Math.log(sifreKume(a).join("").length) / Math.LN2;
const sifreGuc = b => b < 40 ? ["Zayıf", ""] : b < 60 ? ["Orta", "orta"] : b < 80 ? ["Güçlü", "iyi"] : ["Çok güçlü", "iyi"];
ALET.sifre = { ad: "Şifre üret", ciz: () => { const a = K.sifre; if (!S.sifre) S.sifre = sifreUret(a); const g = sifreGuc(sifreBit(a));
  return `${ust("Şifre üret")}<div class="kart"><div class="sfr secilir" id="t_sf" role="status">${kac(S.sifre)}</div><div class="altyz sfg ${g[1]}">${a.pin ? "Rakam şifresi" : g[0]}</div><div class="cift"><button class="ana" data-a="sifkop">${ik("kopya")}Kopyala</button><button class="iki" data-a="sifyeni">${ik("yenile")}Yenisi</button></div></div>
  ${bolme("sifpin", [["0", "Harfli şifre"], ["1", "Yalnız rakam (PIN)"]], a.pin ? "1" : "0")}<div class="ksat"><span class="sfn" id="t_sn">${a.n}</span><input class="kayd" id="f_sn" type="range" min="${a.pin ? 4 : 6}" max="${a.pin ? 12 : 40}" value="${a.n}" aria-label="Uzunluk"></div>
  ${a.pin ? "" : `<div class="grp">${anahtar("f_sb", "Büyük harf", "", a.b)}${anahtar("f_sr", "Rakam", "", a.r)}${anahtar("f_si", "İşaret (! ? # gibi)", "", a.i)}${anahtar("f_sk", "Karışan harfleri kullanma", "0 ile O, 1 ile l gibi", a.k)}</div>`}<p class="not">Şifre telefonda üretilir; saklanmaz, hiçbir yere gönderilmez. Kopyalayınca bir yere yazmayı unutma. Her hesap için ayrı şifre kullan.</p>`; } };
const sifYeni = () => { S.sifre = sifreUret(K.sifre); ciz(); };

// ---- yazı araçları ----------------------------------------------------------------------------------------------------------------------------------
/** {kar, bosluksuz, kelime, satir, cumle}. */
function yaziSay(m) { m = String(m || ""); return { kar: Array.from(m).length, bosluksuz: Array.from(m.replace(/\s/g, "")).length, kelime: (m.trim().match(/\S+/g) || []).length, satir: m ? m.split("\n").length : 0, cumle: (m.match(/[^.!?…\s][^.!?…]*[.!?…]+|[^.!?…\s][^.!?…]*$/g) || []).length }; }
const buyukTr = s => s.toLocaleUpperCase("tr"), kucukTr = s => s.toLocaleLowerCase("tr");
const YAZI_IS = {
  buyuk: ["BÜYÜK HARF", buyukTr], kucuk: ["küçük harf", kucukTr], bas: ["Baş Harfler Büyük", m => kucukTr(m).replace(/(^|[\s\-(“"'])(\S)/g, (t, a, b) => a + buyukTr(b))], cumle: ["Cümle düzeni", m => kucukTr(m).replace(/(^\s*|[.!?…]\s+|\n\s*)(\S)/g, (t, a, b) => a + buyukTr(b))],
  bosluk: ["Fazla boşlukları sil", m => m.split("\n").map(s => s.replace(/[ \t]+/g, " ").trim()).join("\n").replace(/\n{3,}/g, "\n\n").trim()], sirala: ["Satırları sırala", m => m.split("\n").map(s => s.trim()).filter(Boolean).sort((a, b) => a.localeCompare(b, "tr")).join("\n")], tekrar: ["Aynı satırları sil", m => m.split("\n").filter((s, i, l) => !s.trim() || l.findIndex(q => q.trim() === s.trim()) === i).join("\n")]
};
const yaziOzet = () => { const s = yaziSay(S.yz); return `<span><b>${sayi(s.kar, 0)}</b><small>Harf</small></span><span><b>${sayi(s.kelime, 0)}</b><small>Kelime</small></span><span><b>${sayi(s.satir, 0)}</b><small>Satır</small></span>`; };
const yaziAlt = () => { const s = yaziSay(S.yz); return `Boşluksuz ${sayi(s.bosluksuz, 0)} harf · ${sayi(s.cumle, 0)} cümle${s.kar > 160 ? " · " + Math.ceil(s.kar / 153) + " SMS'lik" : ""}`; };
ALET.yazi = { ad: "Yazı araçları", ciz: () => `${ust("Yazı araçları")}<label class="alan"><span>Yazı</span><textarea id="f_yz" style="min-height:170px" placeholder="Yazıyı buraya yaz ya da yapıştır">${kac(S.yz || "")}</textarea></label><div class="kart uc" id="t_yzs">${yaziOzet()}</div><div class="altyz" id="t_yza">${yaziAlt()}</div><div class="cift"><button class="iki" data-a="yzyap">Yapıştır</button><button class="ana" data-a="yzkop">${ik("kopya")}Kopyala</button></div>
  <h2 class="bs">Değiştir</h2><div class="cip">${Object.keys(YAZI_IS).map(k => `<button data-a="yzis" data-v="${k}">${YAZI_IS[k][0]}</button>`).join("")}<button data-a="yzbul">Bul ve değiştir</button><button data-a="yztop">Sayıları topla</button><button data-a="yzsil">Temizle</button></div><p class="not">Yazı yalnız bu ekranda durur; uygulamayı kapatınca silinir.</p>` };
const yaziKoy = m => { const e = S.yz || ""; S.yz = m; ciz(); return e; };

// ---- dünya saati -------------------------------------------------------------------------------------------------------------------------------------
const DILIM = [["Europe/Istanbul", "İstanbul"], ["Europe/Berlin", "Berlin"], ["Europe/London", "Londra"], ["Europe/Paris", "Paris"], ["Europe/Amsterdam", "Amsterdam"], ["Europe/Brussels", "Brüksel"], ["Europe/Vienna", "Viyana"], ["Europe/Zurich", "Zürih"], ["Europe/Stockholm", "Stockholm"], ["Europe/Rome", "Roma"], ["Europe/Madrid", "Madrid"], ["Europe/Athens", "Atina"], ["Europe/Sofia", "Sofya"], ["Europe/Moscow", "Moskova"], ["Asia/Nicosia", "Lefkoşa"], ["Asia/Baku", "Bakü"], ["Asia/Tbilisi", "Tiflis"], ["Asia/Riyadh", "Mekke, Riyad"], ["Asia/Dubai", "Dubai"], ["Asia/Tehran", "Tahran"], ["Asia/Tashkent", "Taşkent"], ["Asia/Almaty", "Almatı"], ["Asia/Kolkata", "Delhi"], ["Asia/Shanghai", "Pekin, Şanghay"], ["Asia/Tokyo", "Tokyo"], ["Asia/Seoul", "Seul"], ["Australia/Sydney", "Sidney"], ["Africa/Cairo", "Kahire"], ["America/New_York", "New York"], ["America/Chicago", "Chicago"], ["America/Los_Angeles", "Los Angeles"], ["America/Toronto", "Toronto"], ["America/Sao_Paulo", "São Paulo"]];
/** Bir saat diliminin o andaki UTC farkı, dakika; dilim tanınmıyorsa null. */
function dilimFark(tz, z) {
  try { const p = {}; for (const x of new Intl.DateTimeFormat("en-US", { timeZone: tz, hour12: false, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(new Date(z))) p[x.type] = Number(x.value); return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second) - Math.floor(z / 1000) * 1000) / 60000); } catch (x) { return null; }
}
/** {saat "14:05", gun "" | "yarın" | "dün", fark "2 saat geride"} — buradaki saate göre. */
function dilimHal(tz, z, yerel0) {
  const f = dilimFark(tz, z); if (f == null) return null; const d = new Date(z + f * 60000), b = new Date(z + yerel0 * 60000), i = n => String(n).padStart(2, "0"), gf = Math.round((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate())) / 864e5), k = f - yerel0, sa = Math.floor(Math.abs(k) / 60), dk = Math.abs(k) % 60;
  return { saat: i(d.getUTCHours()) + ":" + i(d.getUTCMinutes()), gun: gf > 0 ? "yarın" : gf < 0 ? "dün" : "", fark: k ? [sa && sa + " saat", dk && dk + " dakika"].filter(Boolean).join(" ") + (k > 0 ? " ileride" : " geride") : "Aynı saat" };
}
const yerelFark = z => -new Date(z).getTimezoneOffset();
function saatListe() { const z = saatSor() || Date.now(), y = yerelFark(z); return K.saatler.map(tz => { const d = DILIM.find(x => x[0] === tz), h = d && dilimHal(tz, z, y); return h ? `<div class="hz"><button data-a="saatsil" data-v="${tz}" aria-label="${d[1]}: listeden çıkar"><b>${d[1]}</b><small>${h.fark}${h.gun ? " · " + h.gun : ""}</small></button><span class="gsay"><b>${h.saat}</b></span></div>` : ""; }).join(""); }
ALET.saat = { ad: "Dünya saati",
  ciz: () => `${ust("Dünya saati", yuv("saatekle", "arti", "Şehir ekle"))}<div class="kart"><div class="dev" id="t_ss" role="timer">${saatYaz(Date.now())}</div><div class="altyz">Buradaki saat · ${new Date().toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })}</div></div>${K.saatler.length ? `${saatSorAlan()}<div class="grp" id="t_sl">${saatListe()}</div><p class="not">Listeden çıkarmak için şehre dokun. Yaz saati kendiliğinden hesaba katılır.</p>` : bos("saat", "Şehir yok", "Yurt dışındaki akrabanı ya da toptancını aramadan önce orada saat kaç, bak.", '<button class="ana" data-a="saatekle">Şehir ekle</button>')}`,
  acildi() { AL = {}; const a = AL, t = () => { if (AL !== a) return; const e = $("#t_ss"), l = $("#t_sl"); if (!e) return; e.textContent = saatYaz(Date.now()); if (l && !S.pencere) l.innerHTML = saatListe(); a.z = setTimeout(t, 5000); }; a.z = setTimeout(t, 5000); }, kapandi() { clearTimeout(AL.z); } };

// ---- barkod: tarayıcıda varsa BarcodeDetector, yoksa yalnız karekod (jsQR) ----------------------------------------------------------------------------
/** EAN-8, UPC-A, EAN-13 ve 14 haneli kodların son rakamı doğru mu. */
function eanTamam(m) { if (!/^(\d{8}|\d{12,14})$/.test(m)) return false; let t = 0; for (let i = m.length - 2, k = 3; i >= 0; i--, k = 4 - k) t += Number(m[i]) * k; return (10 - t % 10) % 10 === Number(m[m.length - 1]); }
function barkodCoz(m, f) {
  const tur = BARKOD_AD[f] || (m.length === 13 ? "EAN-13" : m.length === 8 ? "EAN-8" : m.length === 12 ? "UPC-A" : "ITF-14");
  if (!eanTamam(m)) return { ad: "Barkod", sat: [m, "Son rakam tutmuyor; yanlış okunmuş olabilir, yeniden okut."], kop: m };
  const o = m.length === 13 ? m.slice(0, 3) : "", n = Number(o), not = !o ? "" : n >= 868 && n <= 869 ? "Türkiye'de kayıtlı firma" : n >= 978 ? "Kitap (ISBN)" : n === 977 ? "Dergi, gazete" : n >= 200 && n <= 299 ? "Mağaza içi barkod (tartılı ürün gibi)" : "Yurt dışında kayıtlı firma";
  return { ad: "Barkod", sat: [m.length === 13 ? m.replace(/^(\d)(\d{6})(\d{6})$/, "$1 $2 $3") : m].concat(not ? [not] : [], f ? ["Tür: " + tur] : []), kop: m, kopAd: "Numarayı kopyala", ara: n >= 200 && n <= 299 ? "" : m };
}
const barkodVar = () => typeof window.BarcodeDetector === "function";

const EK4_EYLEM = {
  aletac: d => { if (!aletVar(d.v)) return; K.sonAlet = [d.v].concat(K.sonAlet.filter(x => x !== d.v)).slice(0, 4); kaydet(); S.aara = ""; if (document.activeElement) document.activeElement.blur(); sayfaAc(d.v); },
  favori: d => { const v = K.fav.includes(d.v); K.fav = v ? K.fav.filter(x => x !== d.v) : K.fav.concat(d.v); kaydet(); $("#t_dolap").innerHTML = aletListe(); serit(v ? "Sık kullanılanlardan çıkarıldı" : "En üste alındı"); },
  agrup: d => { S.agrup = d.v; S.aara = ""; ciz(); $("#ekran").scrollTop = 0; }, favsira: favSiraPenceresi,
  favkay: d => { const i = K.fav.indexOf(d.v), j = i + Number(d.y); if (i < 0 || j < 0 || j >= K.fav.length) return; const l = K.fav.slice(); l[i] = l[j]; l[j] = d.v; K.fav = l; kaydet(); favSiraPenceresi(); },
  terkaldir: () => { const e = K.sifir; K.sifir = { yat: [0, 0], dik: [0, 0] }; kaydet(); ciz(); serit("Sıfır ayarı kaldırıldı", "Geri al", () => { K.sifir = e; kaydet(); ciz(); }); },
  acikip: d => { S.acikip = d.v; AL.tut = false; AL.v = null; ciz(); }, acitut: () => { AL.tut = !AL.tut; yerel("titre", 25); $("#t_act").textContent = AL.tut ? "Devam et" : "Tut"; }, acidik: () => { AL.p = [0, 90]; ALET.aci.kur(); },
  hizsifir: () => { AL.mx = 0; AL.yol = 0; $("#t_hmx").textContent = "0 km/sa"; $("#t_hyl").textContent = "0 m"; }, hizpaylas: () => { if (AL.k) yerel("paylas", "Konumum: https://maps.google.com/?q=" + AL.k.replace(" ", "")); }, konumac: () => yerel("ayarAc", "konum"),
  isiksifir: () => { AL.n = 0; AL.top = 0; AL.mn = null; AL.mx = 0; for (const k of ["t_lmn", "t_lor", "t_lmx"]) $("#" + k).textContent = "–"; },
  rnkdon: () => { const v = $("#t_vid"); if (!AL.akis || !v) return; AL.don = !AL.don; if (AL.don) v.pause(); else v.play().catch(() => {}); $("#t_rd").textContent = AL.don ? "Devam" : "Dondur"; }, rnkkop: () => { if (!AL.rgb) { serit("Önce bir renge tut"); return; } yerel("kopyala", renkHex(AL.rgb)); serit(renkHex(AL.rgb) + " kopyalandı"); },
  zamekle: zamPenceresi, zamhizli: d => { bipHazir(); const x = zamYeni(d.v + " dakika", d.v * 60000); x.b = Date.now() + x.s; K.zam.push(x); kaydet(); zamKur(); ciz(); },
  zambas: d => { const x = K.zam.find(q => q.id === d.v); if (!x) return; bipHazir(); zamSus(); if (x.d || (!x.b && x.k <= 0)) { x.d = false; x.k = x.s; x.b = Date.now() + x.s; } else if (x.b) { x.k = zamKalan(x); x.b = 0; } else x.b = Date.now() + x.k; kaydet(); zamKur(); ciz(); },
  zamsifir: d => { const x = K.zam.find(q => q.id === d.v); if (!x) return; zamSus(); x.b = 0; x.k = x.s; x.d = false; kaydet(); ciz(); }, zamsil: d => { const e = K.zam.slice(); zamSus(); K.zam = e.filter(x => x.id !== d.v); kaydet(); ciz(); serit("Silindi", "Geri al", () => { K.zam = e; kaydet(); zamKur(); ciz(); }); },
  bolusbah: d => { K.bolus.b = d.v; kaydet(); ciz(); }, boluspaylas: () => { const r = S.bolus; if (r) yerel("paylas", `Hesap: ${para(sayiOku(K.bolus.t))}${r.bah ? "\nBahşiş: " + para(r.bah) : ""}\nToplam: ${para(r.top)}\n${sayi(sayiOku(K.bolus.n), 0)} kişi, kişi başı: ${para(r.kisi)}`); },
  sifyeni: sifYeni, sifkop: () => { yerel("kopyala", S.sifre); serit("Şifre kopyalandı"); }, sifpin: d => { K.sifre.pin = d.v === "1"; K.sifre.n = K.sifre.pin ? 6 : 14; kaydet(); sifYeni(); },
  yzyap: () => { const m = yerel("panoOku"); if (!m) { serit("Kopyalanmış bir yazı yok"); return; } yaziKoy(m); }, yzkop: () => { if (!S.yz) { serit("Önce bir yazı yaz"); return; } yerel("kopyala", S.yz); serit("Kopyalandı"); }, yzis: d => { if (!S.yz) { serit("Önce bir yazı yaz"); return; } const e = yaziKoy(YAZI_IS[d.v][1](S.yz)); serit("Değiştirildi", "Geri al", () => yaziKoy(e)); }, yzsil: () => { if (!S.yz) return; const e = yaziKoy(""); serit("Temizlendi", "Geri al", () => yaziKoy(e)); },
  saatekle: () => { const l = DILIM.filter(x => !K.saatler.includes(x[0]) && dilimFark(x[0], Date.now()) != null); pencere("saat", `<h2>Şehir ekle</h2><div class="grp">${l.map(x => `<div class="hz"><button data-a="saatal" data-v="${x[0]}"><b>${x[1]}</b></button></div>`).join("")}</div>`); },
  saatal: d => { if (DILIM.some(x => x[0] === d.v) && !K.saatler.includes(d.v)) K.saatler.push(d.v); kaydet(); pencereKapat(); ciz(); }, saatsil: d => { const e = K.saatler.slice(); K.saatler = e.filter(x => x !== d.v); kaydet(); ciz(); serit("Listeden çıkarıldı", "Geri al", () => { K.saatler = e; kaydet(); ciz(); }); }
};
const EK4_GIRDI = {
  f_aara: x => { S.aara = x.value; $("#t_dolap").innerHTML = aletListe(); $("#t_agr").hidden = !!sade(x.value); }, yuzde: x => { K.yuzde[x.dataset.k] = x.value; kaydet(); $("#t_yz").innerHTML = yuzdeSonuc(); }, bolus: x => { K.bolus[x.dataset.k] = x.value; kaydet(); $("#t_bol").innerHTML = bolusSonuc(); },
  f_sn: x => { K.sifre.n = Number(x.value); kaydet(); S.sifre = sifreUret(K.sifre); $("#t_sn").textContent = K.sifre.n; $("#t_sf").textContent = S.sifre; const g = sifreGuc(sifreBit(K.sifre)), e = $(".sfg"); e.className = "altyz sfg " + g[1]; e.textContent = K.sifre.pin ? "Rakam şifresi" : g[0]; },
  f_yz: x => { S.yz = x.value; $("#t_yzs").innerHTML = yaziOzet(); $("#t_yza").textContent = yaziAlt(); }
};
const EK4_DEGIS = { f_by: x => { K.bolus.y = x.checked; kaydet(); $("#t_bol").innerHTML = bolusSonuc(); }, f_sb: x => { K.sifre.b = x.checked; kaydet(); sifYeni(); }, f_sr: x => { K.sifre.r = x.checked; kaydet(); sifYeni(); }, f_si: x => { K.sifre.i = x.checked; kaydet(); sifYeni(); }, f_sk: x => { K.sifre.k = x.checked; kaydet(); sifYeni(); } };
const EK4_GONDER = { g_zam: () => { const dk = sayiOku(deger("f_zdk")) || 0, sn = sayiOku(deger("f_zsn")) || 0, ms = Math.round((dk * 60 + sn) * 1000); if (dk < 0 || sn < 0 || !(ms >= 1000) || ms > 24 * 3600000) { serit("Süreyi yaz: en az 1 saniye, en çok 24 saat"); return; } bipHazir(); const x = zamYeni(deger("f_zad").trim() || sureYazi(ms), ms); x.b = Date.now() + ms; K.zam.push(x); if (deger("f_zsak")) zamSakla(x.ad, ms); kaydet(); pencereKapat(); zamKur(); ciz(); } };
/** Yedekten ya da eski sürümden gelen kayıt düzeltilir. */
function ek4Duzelt() {
  const dizi = (a, f) => Array.isArray(a) ? a.filter(f) : [], o = (v, y) => Object.assign({}, y, v && typeof v === "object" && !Array.isArray(v) ? v : {});
  K.fav = dizi(K.fav, aletVar); K.sonAlet = dizi(K.sonAlet, aletVar).slice(0, 4); K.saatler = dizi(K.saatler, t => DILIM.some(x => x[0] === t)).filter((t, i, l) => l.indexOf(t) === i);
  K.zam = dizi(K.zam, x => x && typeof x === "object" && x.s >= 1000 && x.s <= 864e5).map((x, i) => ({ id: String(x.id || i), ad: String(x.ad || "Zamanlayıcı").slice(0, 40), s: Number(x.s), b: Number(x.b) > 0 ? Number(x.b) : 0, k: Math.max(0, Math.min(Number(x.s), Number(x.k) >= 0 ? Number(x.k) : Number(x.s))), d: !!x.d }));
  K.yuzde = o(K.yuzde, { a: "", b: "" }); K.bolus = o(K.bolus, { t: "", n: "2", b: "0", y: false }); const s = o(K.sifre, { n: 14, b: true, r: true, i: false, k: true, pin: false }); s.pin = !!s.pin; s.n = Math.max(s.pin ? 4 : 6, Math.min(s.pin ? 12 : 40, Math.round(Number(s.n)) || 14)); K.sifre = s;
  if (!K.sifir || !Array.isArray(K.sifir.yat) || !Array.isArray(K.sifir.dik)) K.sifir = { yat: [0, 0], dik: [0, 0] };
}
