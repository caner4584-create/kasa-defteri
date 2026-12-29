"use strict";
/* Alet çantası — her aletin ekranı. Algılayıcı okumaları window.algi / window.sesGucu ile gelir. */
const VAR = cozJ(yerel("varMi"), { ivme: true, pusula: true, fener: true });
const DER = 180 / Math.PI;
/** Tuvali ekran sıklığına göre kurar: {c, w, h}. */
function tuval(el) { const o = Math.min(window.devicePixelRatio || 1, 3), r = el.getBoundingClientRect(); el.width = Math.round(r.width * o); el.height = Math.round(r.height * o); const c = el.getContext("2d"); c.setTransform(o, 0, 0, o, 0, 0); return { c, w: r.width, h: r.height }; }
const renkO = ad => getComputedStyle(document.documentElement).getPropertyValue(ad).trim();
let AL = {};                                        // açık aletin geçici durumu
window.algi = (ne, a, b, c) => { const t = sayfaTanimi(); if (t.algi) t.algi(ne, a, b, c); };
const algiYok = m => bos("bilgi", "Bu telefonda çalışmıyor", m);
/** Arka kamera (on verilirse ön kamera); akış ya da null. İzin sorulurken uygulama arkaya gittiyse kamera açık bırakılmaz, öne gelince yeniden denenir. */
async function kameraAc(v, on) {
  // Kamera açılırken geri dönüldüyse bekleyen iş orada biter: yoksa yeniden açılan ekrana "Kamera açılamadı" yazar. Yalnız yeniden çizildiyse yeni görüntü kutusuna geçilir.
  const sy = ustSayfa(), bitti = () => new Promise(() => {});
  try {
    const a = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: on ? "user" : "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
    const arka = !!S.arka && document.hidden;                // ikisi birden: yalnız biri yanlış kalmışsa kamera yine açılır
    if (ustSayfa() !== sy) { a.getTracks().forEach(t => t.stop()); return bitti(); } if (!v.isConnected) v = $("#t_vid") || v;
    if (!v.isConnected || arka) { a.getTracks().forEach(t => t.stop()); if (arka && v.isConnected) AL.kaldi = true; return null; }
    v.srcObject = a; await v.play().catch(() => {}); if (ustSayfa() !== sy) { a.getTracks().forEach(t => t.stop()); return bitti(); } return a;
  } catch (x) { return ustSayfa() === sy ? null : bitti(); }
}
const kameraKapat = () => { if (AL.akis) AL.akis.getTracks().forEach(t => t.stop()); AL.akis = null; };
const kameraYok = () => { if (AL.kaldi) return; const s = $(".sahne"); if (s) s.innerHTML = `<div class="yzr" style="top:40%;bottom:auto">Kamera açılamadı.<br><br><button class="ana" data-a="izinayar">İzni kontrol et</button></div>`; };

const ALET = {
  // ---- cetvel -------------------------------------------------------------------------------------------------
  cetvel: { ad: "Cetvel", tam: true,
    ciz: () => `${ust("Cetvel", yuv("cetayar", "ayar", "Cetveli ayarla"))}<div class="sahne"><canvas id="t_cet" aria-label="Cetvel"></canvas></div><div class="tus"><div><div class="dev" id="t_mm" style="font-size:2.4rem"></div><div class="altyz">İki çizgiyi sürükle</div></div></div>`,
    acildi() { AL = { a: 0, b: 0 }; yerel("ekranAcik", true); this.kur(); }, kapandi() { yerel("ekranAcik", false); }, yenilendi() { this.kur(); },
    kur() {
      const el = $("#t_cet"), t = tuval(el), k = cetvelOlcek(); if (!AL.b) { AL.a = 24; AL.b = Math.min(t.h - 30, 24 + 50 * k); }
      const cz = () => {
        const { c, w, h } = t; c.clearRect(0, 0, w, h); const y = renkO("--yazi"), s = renkO("--soluk"), a = renkO("--ana"), bas = Math.min(AL.a, AL.b), son = Math.max(AL.a, AL.b);
        c.fillStyle = renkO("--kart"); c.fillRect(0, 0, w, h); c.fillStyle = a; c.globalAlpha = .12; c.fillRect(0, bas, w, son - bas); c.globalAlpha = 1; c.font = "600 15px Roboto,sans-serif"; c.textBaseline = "middle";
        for (let mm = 0, p; (p = bas + mm * k) < h; mm++) { const u = mm % 10 === 0 ? 46 : mm % 5 === 0 ? 32 : 20; c.fillStyle = p > son + .5 ? s : y; c.fillRect(0, p - .5, u, mm % 10 ? 1 : 1.6); if (mm % 10 === 0) c.fillText(mm / 10, 54, p); }
        for (let i = 0, p; (p = bas + i * 25.4 / 8 * k) < h; i++) { const u = i % 8 === 0 ? 46 : i % 4 === 0 ? 32 : i % 2 === 0 ? 24 : 16; c.fillStyle = p > son + .5 ? s : y; c.fillRect(w - u, p - .5, u, i % 8 ? 1 : 1.6); if (i % 8 === 0) { c.textAlign = "right"; c.fillText(i / 8 + '"', w - 54, p); c.textAlign = "left"; } }
        for (const p of [AL.a, AL.b]) { c.fillStyle = a; c.fillRect(0, p - 1, w, 2); c.beginPath(); c.arc(w / 2, p, 17, 0, 7); c.fill(); c.fillStyle = renkO("--anay"); for (const d of [-4, 0, 4]) c.fillRect(w / 2 - 8, p + d - .75, 16, 1.5); }
        const mm = (son - bas) / k; $("#t_mm").textContent = mm < 10 ? sayi(mm, 1) + " mm" : sayi(mm / 10, 1) + " cm";
      };
      let tut = ""; el.style.touchAction = "none"; const yer = v => v.clientY - el.getBoundingClientRect().top;
      el.onpointerdown = v => { const p = yer(v); tut = Math.abs(p - AL.a) < Math.abs(p - AL.b) ? "a" : "b"; if (Math.abs(p - AL[tut]) > 60) { tut = ""; return; } AL.fark = AL[tut] - p; try { el.setPointerCapture(v.pointerId); } catch (x) {} };
      el.onpointermove = v => { if (!tut) return; AL[tut] = Math.max(2, Math.min(t.h - 2, yer(v) + AL.fark)); cz(); }; el.onpointerup = el.onpointercancel = () => { tut = ""; }; cz(); AL.cz = cz;
    } },
  cetvelayar: { ciz: () => `${ust("Cetveli ayarla")}<p class="not">Bir banka kartını ekrana, sol kenara yasla. Çerçeve kartın boyuna tam uyana kadar kaydır. Bir kez yapman yeterli.</p>
    <div style="height:${Math.round(85.6 * 1.25 * 160 / 25.4)}px;position:relative;margin:0 -16px"><div id="t_kart" style="position:absolute;left:0;top:0;width:82%;border:3px solid var(--ana);border-left:0;border-radius:0 14px 14px 0;background:var(--kart)"></div></div>
    <div class="ksat"><button class="yu" data-a="cetkay" data-v="-0.02" aria-label="Küçült">${ik("eksi")}</button><input class="kayd" type="range" id="f_cet" min="3.5" max="9" step="0.01" value="${cetvelOlcek()}" aria-label="Kart boyu"><button class="yu" data-a="cetkay" data-v="0.02" aria-label="Büyüt">${ik("arti")}</button></div>
    <button class="ana genis" data-a="cetkaydet">Uydu, kaydet</button><button class="bag tek" data-a="cetsifir">Telefonun kendi ölçüsüne dön</button>`,
    acildi() { kartBoy(); } },
  // ---- su terazisi ---------------------------------------------------------------------------------------------------
  terazi: { ad: "Su terazisi", tam: true,
    ciz: () => VAR.ivme ? `${ust("Su terazisi", yuv("terses", K.ayar.terSes ? "sesli" : "sessiz", "Düz olunca öt", `style="${K.ayar.terSes ? "color:var(--ana)" : "color:var(--iz)"}"`))}<div class="sahne"><canvas id="t_ter" aria-label="Su terazisi"></canvas></div><div class="dev" id="t_aci" role="status">–</div><div class="altyz" id="t_ter2">Bekleniyor</div><div class="tus"><button class="iki" data-a="tersifir">Şu anki yeri sıfır say</button>${sifirli() ? '<button class="bag" data-a="terkaldir">Sıfır ayarını kaldır</button>' : ""}</div>` : ust("Su terazisi") + algiYok("Telefonun eğim algılayıcısı yok."),
    acildi() { AL = {}; if (!VAR.ivme) return; yerel("algi", "ivme"); yerel("ekranAcik", true); algiNobet("#t_ter2"); }, kapandi() { clearTimeout(AL.nobet); yerel("algi", ""); yerel("ekranAcik", false); }, yenilendi() { AL.t = null; if (AL.v) this.algi("ivme", ...AL.v); },
    algi(ne, x, y, z) {
      if (ne !== "ivme") return; const el = $("#t_ter"); if (!el) return; if (!AL.t) AL.t = tuval(el); AL.v = [x, y, z];
      const g = Math.sqrt(x * x + y * y + z * z) || 1, yat = Math.abs(z) / g > .75, { c, w, h } = AL.t, s = K.sifir[yat ? "yat" : "dik"] || [0, 0]; c.clearRect(0, 0, w, h);
      const yesil = renkO("--yesil"), cam = "#D5E86A", cz = "rgba(20,30,0,.55)"; let duz, yazi, alt;
      const balon = (bx, by, r) => { const gr = c.createRadialGradient(bx - r * .3, by - r * .35, r * .1, bx, by, r); gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(.55, "rgba(255,255,255,.5)"); gr.addColorStop(1, "rgba(120,140,20,.35)"); c.fillStyle = gr; c.beginPath(); c.arc(bx, by, r, 0, 7); c.fill(); c.strokeStyle = cz; c.lineWidth = 1.5; c.stroke(); };
      if (yat) {
        const ax = Math.asin(Math.max(-1, Math.min(1, x / g))) * DER, ay = Math.asin(Math.max(-1, Math.min(1, y / g))) * DER, dx = ax - s[0], dy = ay - s[1], e = Math.hypot(dx, dy); duz = e < .35; yazi = e; alt = `Yana ${sayi(Math.abs(dx), 1)}° · öne ${sayi(Math.abs(dy), 1)}°`; AL.simdi = [ax, ay];
        const R = Math.min(w, h) * .42, cx = w / 2, cy = h / 2, r = R * .2, m = Math.min(1, e / 12), yo = R - r; c.fillStyle = duz ? "#8FE0A6" : cam; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); c.strokeStyle = renkO("--celik"); c.lineWidth = 8; c.stroke();
        c.strokeStyle = cz; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, r * 1.25, 0, 7); c.stroke(); c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, R * .6, 0, 7); c.moveTo(cx - R + 5, cy); c.lineTo(cx - r * 1.25, cy); c.moveTo(cx + r * 1.25, cy); c.lineTo(cx + R - 5, cy); c.moveTo(cx, cy - R + 5); c.lineTo(cx, cy - r * 1.25); c.moveTo(cx, cy + r * 1.25); c.lineTo(cx, cy + R - 5); c.stroke();
        balon(cx + (e ? dx / e : 0) * m * yo, cy - (e ? dy / e : 0) * m * yo, r);
      } else {
        const ham = Math.atan2(x, y) * DER, dort = Math.round(ham / 90) * 90; let a = ham - dort - s[0]; duz = Math.abs(a) < .25; yazi = Math.abs(a); AL.simdi = [ham - dort, 0]; alt = duz ? "" : a > 0 ? "Sağ taraf yüksek" : "Sol taraf yüksek";
        c.save(); c.translate(w / 2, h / 2); c.rotate(dort / DER); const yan = Math.abs(dort) === 90, L = (yan ? h : w) * .84, H = Math.min(L * .26, 96), m = Math.max(-1, Math.min(1, a / 12)), rr = H / 2;
        c.fillStyle = duz ? "#8FE0A6" : cam; c.strokeStyle = renkO("--celik"); c.lineWidth = 8; c.beginPath(); c.moveTo(-L / 2 + rr, -H / 2); c.lineTo(L / 2 - rr, -H / 2); c.arc(L / 2 - rr, 0, rr, -Math.PI / 2, Math.PI / 2); c.lineTo(-L / 2 + rr, H / 2); c.arc(-L / 2 + rr, 0, rr, Math.PI / 2, -Math.PI / 2); c.closePath(); c.fill(); c.stroke();
        balon(m * (L / 2 - rr - 6), 0, H * .36); c.fillStyle = cz; for (const q of [-1, 1]) c.fillRect(q * H * .46 - 1.5, -H / 2 + 5, 3, H - 10);
        c.restore(); c.save(); c.translate(w / 2, h / 2 + 0); c.rotate((a + dort) / DER); c.strokeStyle = duz ? yesil : renkO("--ana"); c.lineWidth = 2; c.setLineDash([8, 7]); const D = Math.min(w, h) * .3 + 30; for (const q of [-D, D]) { c.beginPath(); c.moveTo(-w, q); c.lineTo(w, q); c.stroke(); } c.restore();
      }
      const t = $("#t_aci"); t.textContent = sayi(yazi, 1) + "°"; t.style.color = duz ? yesil : ""; const t2 = $("#t_ter2"); t2.className = "altyz"; t2.textContent = (duz ? "Düz" : alt) + ((s[0] || s[1]) ? " · sıfır ayarlı" : "");
      if (duz && !AL.duz) { yerel("titre", 40); if (K.ayar.terSes) bip(1200, .12); } AL.duz = duz;
    } },
  // ---- pusula ---------------------------------------------------------------------------------------------------------------
  pusula: { ad: "Pusula", tam: true,
    ciz: () => VAR.pusula ? `${ust("Pusula", yuv("kible", "konum", "Kıbleyi göster", K.ayar.kible ? 'style="color:var(--ana)"' : ""))}<div class="sahne"><canvas id="t_pus" aria-label="Pusula"></canvas></div><div class="dev" id="t_yon">–</div><div class="altyz" id="t_yon2" role="status">Bekleniyor</div>` : ust("Pusula") + algiYok("Telefonun pusula algılayıcısı yok."),
    acildi() { AL = {}; if (!VAR.pusula) return; yerel("algi", "pusula"); yerel("ekranAcik", true); algiNobet("#t_yon2"); if (K.ayar.kible) yerIste(); }, kapandi() { clearTimeout(AL.nobet); yerel("algi", ""); yerel("ekranAcik", false); }, yenilendi() { AL.t = null; },
    algi(ne, az, dog, guc) {
      if (ne !== "pusula") return; const el = $("#t_pus"); if (!el) return; if (!AL.t) AL.t = tuval(el); const sapma = K.yer ? K.yer.sapma || 0 : 0, yon = (az + sapma + 360) % 360, { c, w, h } = AL.t, R = Math.min(w, h) * .43;
      c.clearRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2); c.fillStyle = renkO("--kart"); c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.strokeStyle = renkO("--celik"); c.lineWidth = 6; c.stroke(); c.save(); c.rotate(-yon / DER);
      const y = renkO("--yazi"), so = renkO("--soluk"), a = renkO("--ana"); c.textAlign = "center"; c.textBaseline = "middle";
      for (let d = 0; d < 360; d += 5) { c.save(); c.rotate(d / DER); c.fillStyle = d % 45 ? so : y; const u = d % 30 === 0 ? 14 : d % 15 === 0 ? 10 : 6; c.fillRect(-.8, -R + 8, 1.6, u); if (d % 30 === 0 && d % 90) { c.fillStyle = so; c.font = "500 13px Roboto,sans-serif"; c.fillText(d, 0, -R + 34); } if (d % 90 === 0) { c.fillStyle = d ? y : a; c.font = `700 ${d ? 24 : 30}px Roboto,sans-serif`; c.fillText("KDGB"[d / 90], 0, -R + 42); } c.restore(); }
      c.fillStyle = a; c.beginPath(); c.moveTo(0, -R * .5); c.lineTo(R * .075, 0); c.lineTo(-R * .075, 0); c.fill(); c.fillStyle = renkO("--iz"); c.beginPath(); c.moveTo(0, R * .5); c.lineTo(R * .075, 0); c.lineTo(-R * .075, 0); c.fill();
      let kb = null; if (K.ayar.kible && K.yer) { kb = kibleYonu(K.yer.lat, K.yer.lon); c.save(); c.rotate(kb / DER); c.strokeStyle = renkO("--yesil"); c.lineWidth = 3; c.beginPath(); c.moveTo(0, -R * .1); c.lineTo(0, -R + 70); c.stroke(); c.fillStyle = "#16191B"; c.fillRect(-13, -R + 46, 26, 26); c.fillStyle = "#E3B341"; c.fillRect(-13, -R + 52, 26, 4); c.restore(); }
      c.restore(); c.fillStyle = a; c.beginPath(); c.moveTo(0, -R + 2); c.lineTo(11, -R - 17); c.lineTo(-11, -R - 17); c.fill(); c.restore();
      $("#t_yon").innerHTML = Math.round(yon) % 360 + "°<small>" + YONLER[Math.round(yon / 45) % 8] + "</small>"; const f = kb == null ? null : ((kb - yon + 540) % 360) - 180, u = $("#t_yon2");
      if (kb != null) { const tam = Math.abs(f) < 3; if (tam && !AL.duz) yerel("titre", 60); AL.duz = tam; }
      u.className = "altyz" + (dog === 0 || guc > 75 ? " uyari" : ""); u.textContent = guc > 75 ? "Yakında metal ya da mıknatıs var, yanlış gösterebilir" : dog === 0 || dog === 1 ? "Pusula şaşkın: telefonu havada 8 çizerek çevir" : kb != null ? Math.abs(f) < 3 ? "Kıbleye dönüksün" : `Kıble ${Math.round(kb)}° · ${Math.round(Math.abs(f))}° ${f > 0 ? "sağda" : "solda"}` : K.yer ? "Gerçek kuzey" : "";
    } },
  // ---- boy ve uzaklık ---------------------------------------------------------------------------------------------------------
  boy: { ad: "Boy ve uzaklık", tam: true,
    ciz: () => VAR.ivme ? `${ust("Boy ve uzaklık", yuv("boyayar", "ayar", "Tuttuğun yükseklik"))}<div class="sahne kara"><video id="t_vid" playsinline muted></video><div class="hedef"></div><div class="yzr" id="t_boy" role="status"></div></div><div class="tus"><button class="iki" data-a="boysifir">Baştan</button><button class="ana" data-a="boyal" id="t_boyd">Dibine nişan al</button></div>` : ust("Boy ve uzaklık") + algiYok("Telefonun eğim algılayıcısı yok."),
    async acildi() { AL = { ad: 0 }; if (!VAR.ivme) return; yerel("algi", "ivme"); yerel("ekranAcik", true); boyYaz(); const a = await kameraAc($("#t_vid")); if (a) AL.akis = a; else if ($("#t_vid")) kameraYok(); }, kapandi() { yerel("algi", ""); yerel("ekranAcik", false); kameraKapat(); },
    algi(ne, x, y, z) { if (ne !== "ivme") return; const g = Math.sqrt(x * x + y * y + z * z) || 1; AL.egim = Math.asin(Math.max(-1, Math.min(1, -z / g))); boyYaz(); } },
  // ---- büyüteç --------------------------------------------------------------------------------------------------------------------
  buyutec: { ad: "Büyüteç", tam: true,
    ciz: () => `${ust("Büyüteç")}<div class="sahne kara"><video id="t_vid" playsinline muted></video><canvas id="t_don" hidden></canvas></div><div class="ksat">${ik("eksi")}<input class="kayd" type="range" id="f_yak" min="1" max="8" step="0.1" value="2" aria-label="Yakınlaştırma">${ik("arti")}</div><div class="tus" style="padding-top:0"><button class="iki" data-a="bflas">Işık</button><button class="ana" data-a="bdon" id="t_dond">Dondur</button><button class="iki" data-a="brenk">Renk</button></div>`,
    async acildi() { AL = { yak: 2, renk: 0 }; yerel("ekranAcik", true); const a = await kameraAc($("#t_vid")); if (!a) { if ($("#t_vid")) kameraYok(); return; } AL.akis = a; AL.iz = a.getVideoTracks()[0]; try { AL.y = AL.iz.getCapabilities ? AL.iz.getCapabilities() : {}; if ((AL.y.focusMode || []).includes("continuous")) await AL.iz.applyConstraints({ advanced: [{ focusMode: "continuous" }] }); } catch (x) { AL.y = AL.y || {}; } yaklas(2); }, kapandi() { kameraKapat(); yerel("ekranAcik", false); } },
  // ---- fener ------------------------------------------------------------------------------------------------------------------------
  fener: { ad: "Fener",
    ciz: () => `${ust("Fener")}<button class="fnr ${AL.fener ? "acik" : ""}" data-a="fener" aria-pressed="${!!AL.fener}" aria-label="${AL.fener ? "Kapat" : "Aç"}">${ik("fener")}</button><p class="altyz">${VAR.fener ? AL.fener ? "Açık. Kapatmak için dokun" : "Kapalı. Açmak için dokun" : "Bu telefonda flaş yok, ekranı ışık yap"}</p>
      ${VAR.fener ? bolme("fkip", [["duz", "Düz"], ["yavas", "Yanıp sönen"], ["hizli", "Hızlı"], ["sos", "SOS"]], AL.kip || "duz") : ""}<button class="iki genis" data-a="fekran">Ekranı ışık yap</button><p class="not">Düz ışık sen başka uygulamaya geçince de yanar. Yanıp sönen ışık ve SOS bu ekran açıkken çalışır. SOS, imdat işaretidir: üç kısa, üç uzun, üç kısa. Yanıp sönen ışığı kimsenin gözüne ve araç kullananlara doğru tutma; yanıp sönen ışıktan rahatsız olan biri varsa kullanma.</p>`,
    acildi() { AL = { fener: !!yerel("fenerAcik"), kip: "duz" }; ciz(); }, kapandi() { clearTimeout(AL.z); if (AL.kip !== "duz" && AL.fener) yerel("fener", false); yerel("ekranAcik", false); yerel("parlaklik", -1); } },
  // ---- gürültü ölçer ----------------------------------------------------------------------------------------------------------------------
  gurultu: { ad: "Gürültü ölçer",
    ciz: () => `${ust("Gürültü ölçer", yuv("gursifir", "yenile", "Sıfırla"))}<div class="kart"><div class="dev" id="t_db">–</div><div class="gosterge" id="t_gos"><i></i></div><div class="altyz" id="t_dba" role="status">Dinleniyor</div></div><div class="kart uc"><span><b id="t_mn">–</b><small>En az</small></span><span><b id="t_or">–</b><small>Ortalama</small></span><span><b id="t_mx">–</b><small>En çok</small></span></div>
      <div class="kart"><canvas id="t_grf" style="width:100%;height:120px;display:block" aria-hidden="true"></canvas><small>Son 1 dakika</small></div><div class="grp">${secim("f_dbf", "Düzeltme", "Bildiğin bir ölçerle fark varsa", [-15, -12, -9, -6, -3, 0, 3, 6, 9, 12, 15].map(x => [x, (x > 0 ? "+" : "") + x + " dB"]), K.ayar.db)}</div><p class="not">Telefonun mikrofonu ölçü aleti değildir, birkaç desibel şaşabilir. Ses kaydedilmez.</p>`,
    acildi() { AL = { l: [] }; yerel("ekranAcik", true); izin("mikrofon", v => { if (v) yerel("ses", true); else window.sesGucu(null); }); }, kapandi() { yerel("ses", false); yerel("ekranAcik", false); } },
  // ---- birim çevirici ----------------------------------------------------------------------------------------------------------------------
  birim: { ad: "Birim çevirici",
    ciz: () => { const t = BIRIM[K.birim.t] || BIRIM.uzunluk; if (!t.b.some(b => b[0] === K.birim.b)) K.birim.b = t.b[0][0];
      return `${ust("Birim çevirici")}${cipler("btur", Object.keys(BIRIM).map(k => [k, BIRIM[k].ad]), K.birim.t, true)}<div class="ikialan"><label class="alan buyuk"><span>Değer</span><input id="f_bd" inputmode="decimal" value="${kac(K.birim.d)}" autocomplete="off"></label><label class="alan"><span>Birim</span><select id="f_bb" style="min-height:62px">${t.b.map(b => `<option value="${b[0]}" ${b[0] === K.birim.b ? "selected" : ""}>${b[1]}</option>`).join("")}</select></label></div><div class="grp" id="t_bs">${birimSonuc()}</div><button class="iki genis" data-a="birimpaylas">${ik("paylas")}Paylaş</button><p class="not">Sonucu kopyalamak için dokun. ${{ alan: "Bugünkü dönüm 1.000 m²'dir (dekar). Tapuda “eski dönüm” yazıyorsa 919,3 m² sayılır.", agirlik: "Çeyrek altın 1,754 gram, yarım 3,508, tam 7,016 gram sayılmıştır.", uzunluk: "Arşın: kumaşta çarşı arşını (68 cm), yapıda mimar arşını (75,8 cm) kullanılırdı." }[K.birim.t] || ""}</p>`; } },
  // ---- karekod okut ------------------------------------------------------------------------------------------------------------------------
  qrokut: { ad: "Karekod okut", tam: true,
    ciz: () => `${ust("Karekod okut")}<div class="sahne kara"><video id="t_vid" playsinline muted></video><div class="yzr">${barkodVar() ? "Karekodu ya da barkodu ekranın ortasına getir" : "Karekodu ekranın ortasına getir"}</div></div><div class="tus" id="t_qt" hidden><button class="iki" data-a="bflas">Işık</button></div>`,
    async acildi() { AL = {}; if (barkodVar()) try { AL.bd = new window.BarcodeDetector(); } catch (x) { AL.bd = null; } yerel("ekranAcik", true); const a = await kameraAc($("#t_vid")); if (!a) { if ($("#t_vid")) kameraYok(); return; } AL.akis = a; AL.iz = a.getVideoTracks()[0]; try { AL.y = AL.iz.getCapabilities ? AL.iz.getCapabilities() : {}; } catch (x) { AL.y = {}; } if (AL.y.torch && $("#t_qt")) $("#t_qt").hidden = false; qrBak(); }, kapandi() { clearTimeout(AL.z); kameraKapat(); yerel("ekranAcik", false); } }
};
const YONLER = ["Kuzey", "Kuzeydoğu", "Doğu", "Güneydoğu", "Güney", "Güneybatı", "Batı", "Kuzeybatı"];
function kibleYonu(lat, lon) { const a = lat / DER, b = lon / DER, m = 21.4225 / DER, n = 39.8262 / DER; return (Math.atan2(Math.sin(n - b), Math.cos(a) * Math.tan(m) - Math.sin(a) * Math.cos(n - b)) * DER + 360) % 360; }
const sifirli = () => [K.sifir.yat, K.sifir.dik].some(s => s && (s[0] || s[1]));
const cetvelOlcek = () => { if (K.cetvel) return K.cetvel; const e = cozJ(yerel("ekran"), { x: 160, y: 160, yog: 1 }), k = e.y / e.yog / 25.4; return k > 3.5 && k < 9 ? k : 160 / 25.4; };  // css noktası / mm
function kartBoy() { const x = $("#t_kart"); if (x) x.style.height = 85.6 * Number(deger("f_cet")) + "px"; }
let sesB = null; function bip(f, s) { try { sesB = sesB || new (window.AudioContext || window.webkitAudioContext)(); const o = sesB.createOscillator(), g = sesB.createGain(); o.frequency.value = f; g.gain.value = .2; o.connect(g); g.connect(sesB.destination); o.start(); o.stop(sesB.currentTime + s); } catch (x) {} }
function yerIste() { izin("konum", v => { if (!v) { K.ayar.kible = false; kaydet(); ciz(); return; } yerel("yer"); }); }
window.yerGeldi = y => { if (!y) { if (!K.yer) { serit("Konum kapalı", "Aç", () => yerel("ayarAc", "konum")); } return; } K.yer = { lat: y.lat, lon: y.lon, sapma: y.sapma }; kaydet(); };

// boy ve uzaklık: göz yüksekliği h iken dibine bakış açısından uzaklık, tepesine bakıştan boy
function boyYaz() {
  const el = $("#t_boy"); if (!el) return; const h = (K.ayar.goz || 150) / 100, e = AL.egim || 0; let m = "";
  if (AL.ad === 0) { const d = e < -.02 ? h / Math.tan(-e) : 0; m = d && d < 60 ? "Uzaklık " + sayi(d, d < 10 ? 2 : 1) + " m" : "Artıyı nesnenin yere değdiği yere getir"; }
  else if (AL.ad === 1) { const b = h + AL.uz * Math.tan(e); m = `Uzaklık ${sayi(AL.uz, 2)} m · şimdi tepesine nişan al<br>Boy ${b > 0 ? sayi(b, 2) : "0"} m`; }
  else m = `Uzaklık ${sayi(AL.uz, 2)} m<br>Boy ${sayi(AL.boy, 2)} m`;
  el.innerHTML = m; $("#t_boyd").textContent = AL.ad === 0 ? "Dibini işaretle" : AL.ad === 1 ? "Tepesini işaretle" : "Yeni ölçüm";
}
function yaklas(k) { AL.yak = k; const v = $("#t_vid"), z = AL.y && AL.y.zoom; let don = 1; if (z && z.max > 1) { don = Math.min(z.max, Math.max(z.min || 1, k)); AL.iz.applyConstraints({ advanced: [{ zoom: don }] }).catch(() => {}); } if (v) v.style.transform = `scale(${Math.max(1, k / don)})`; }
const SUZGEC = ["none", "contrast(1.8)", "grayscale(1) contrast(2)", "grayscale(1) contrast(2) invert(1)"];

// fener kipleri
function fenerKur() {
  clearTimeout(AL.z); if (!AL.fener) { yerel("fener", false); return; } if (AL.kip === "duz") { yerel("fener", true); return; }
  const B = 220, d = AL.kip === "sos" ? [1, 1, 1, 1, 1, 3, 3, 1, 3, 1, 3, 3, 1, 1, 1, 1, 1, 7].map(x => x * B) : AL.kip === "hizli" ? [170, 170] : [350, 350]   /* hızlı: saniyede üç yanıştan az, göz almasın */; let i = 0;
  const ad = () => { if (!AL.fener) return; yerel("fener", i % 2 === 0); AL.z = setTimeout(ad, d[i % d.length]); i++; }; ad();
}

// gürültü: mikrofonun tam ölçeği yaklaşık 90 dB (ses tanıma kaynağı için Android'in istediği düzey: 90 dB → 2500 rms)
const DB_TABAN = 90 - 20 * Math.log10(2500 / 32768);
const DB_YAZI = [[30, "Fısıltı"], [45, "Sessiz oda"], [55, "Sakin"], [65, "Konuşma"], [75, "Kalabalık yer"], [85, "Yoğun trafik"], [100, "Çok gürültülü"], [999, "Aşırı gürültülü"]];
window.sesGucu = v => {
  const el = $("#t_db"); if (!el) return; if (v == null) { el.textContent = "–"; $("#t_dba").textContent = "Mikrofona ulaşılamadı. İzni kontrol et."; return; }
  const d = Math.max(0, v + DB_TABAN + Number(K.ayar.db || 0)); AL.l.push(d); if (AL.l.length > 480) AL.l.shift(); AL.n = (AL.n || 0) + 1; AL.top = (AL.top || 0) + Math.pow(10, d / 10); AL.mn = Math.min(AL.mn == null ? 999 : AL.mn, d); AL.mx = Math.max(AL.mx || 0, d);
  if (AL.n % 2) return; const s = Math.max(d, AL.l[AL.l.length - 2] || 0); el.innerHTML = Math.round(s) + "<small>dB</small>"; const g = $("#t_gos"); g.className = "gosterge" + (s > 85 ? " cok" : s > 65 ? " orta" : ""); g.firstChild.style.width = Math.min(100, s / 1.2) + "%"; $("#t_dba").textContent = DB_YAZI.find(x => s < x[0])[1];
  $("#t_mn").textContent = Math.round(AL.mn); $("#t_mx").textContent = Math.round(AL.mx); $("#t_or").textContent = Math.round(10 * Math.log10(AL.top / AL.n));
  const t = tuval($("#t_grf")), { c, w, h } = t, y = x => h - 4 - Math.min(110, Math.max(0, x)) / 110 * (h - 8); c.clearRect(0, 0, w, h); c.strokeStyle = renkO("--cizgi"); c.lineWidth = 1; for (const q of [30, 60, 90]) { c.beginPath(); c.moveTo(24, y(q)); c.lineTo(w, y(q)); c.stroke(); c.fillStyle = renkO("--soluk"); c.font = "11px Roboto,sans-serif"; c.fillText(q, 0, y(q) + 4); }
  c.strokeStyle = renkO("--ana"); c.lineWidth = 2; c.beginPath(); AL.l.forEach((x, i) => { const px = w - (AL.l.length - 1 - i) * (w - 24) / 479; if (i) c.lineTo(px, y(x)); else c.moveTo(px, y(x)); }); c.stroke();
};

// birimler: [kimlik, ad, temel birime çarpan]; sıcaklık ayrı
const BIRIM = {
  uzunluk: { ad: "Uzunluk", b: [["cm", "santimetre", .01], ["m", "metre", 1], ["mm", "milimetre", .001], ["km", "kilometre", 1000], ["in", "inç", .0254], ["ft", "ayak (feet)", .3048], ["yd", "yarda", .9144], ["mi", "mil", 1609.344], ["nm", "deniz mili", 1852], ["arsin", "arşın (çarşı)", .68], ["marsin", "arşın (mimar)", .758], ["endaze", "endaze", .65], ["kulac", "kulaç", 1.8288]] },
  agirlik: { ad: "Ağırlık", b: [["kg", "kilogram", 1], ["g", "gram", .001], ["mg", "miligram", 1e-6], ["ton", "ton", 1000], ["lb", "libre (pound)", .45359237], ["oz", "ons", .028349523125], ["ozt", "ons (altın)", .0311034768], ["ceyrek", "çeyrek altın", .001754], ["yarim", "yarım altın", .003508], ["tamaltin", "tam altın", .007016], ["dirhem", "dirhem", .0032073625], ["okka", "okka", 1.282945], ["batman", "batman", 7.69767], ["kantar", "kantar", 56.449]] },
  alan: { ad: "Alan", b: [["m2", "metrekare", 1], ["donum", "dönüm (dekar)", 1000], ["evlek", "evlek (çeyrek dönüm)", 250], ["ar", "ar", 100], ["edonum", "eski dönüm", 919.3], ["ha", "hektar", 10000], ["km2", "kilometrekare", 1e6], ["cm2", "santimetrekare", 1e-4], ["ft2", "ayakkare", .09290304], ["acre", "acre", 4046.8564224]] },
  hacim: { ad: "Hacim", b: [["l", "litre", 1], ["ml", "mililitre", .001], ["m3", "metreküp", 1000], ["su", "su bardağı", .2], ["cay", "çay bardağı", .1], ["yk", "yemek kaşığı", .015], ["tk", "tatlı kaşığı", .01], ["ck", "çay kaşığı", .005], ["gal", "galon (ABD)", 3.785411784], ["floz", "sıvı ons (ABD)", .0295735295625], ["varil", "varil (petrol)", 158.987294928]] },
  sicaklik: { ad: "Sıcaklık", b: [["c", "santigrat", [1, 0]], ["f", "fahrenhayt", [5 / 9, -160 / 9]], ["k", "kelvin", [1, -273.15]]] },
  hiz: { ad: "Hız", b: [["kmh", "km/saat", 1 / 3.6], ["ms", "metre/saniye", 1], ["mph", "mil/saat", .44704], ["knot", "deniz mili/saat (knot)", 1852 / 3600]] },
  basinc: { ad: "Basınç", b: [["bar", "bar", 1e5], ["psi", "psi", 6894.757293168], ["atm", "atmosfer", 101325], ["kpa", "kilopaskal", 1000], ["mmhg", "mmHg", 133.322387415]] },
  enerji: { ad: "Enerji", b: [["kwh", "kilovatsaat", 3.6e6], ["kcal", "kilokalori", 4184], ["kj", "kilojul", 1000], ["j", "jul", 1], ["btu", "BTU", 1055.05585262]] },
  guc: { ad: "Güç", b: [["kw", "kilovat", 1000], ["bg", "beygir (PS)", 735.49875], ["hp", "beygir (HP)", 745.69987158227], ["w", "vat", 1], ["btuh", "BTU/saat (klima)", .29307107017]] },
  veri: { ad: "Veri", b: [["gb", "gigabayt", 1000], ["mb", "megabayt", 1], ["kb", "kilobayt", .001], ["tb", "terabayt", 1e6], ["mbit", "megabit", .125]] },
  zaman: { ad: "Zaman", b: [["sa", "saat", 3600], ["dk", "dakika", 60], ["sn", "saniye", 1], ["gun", "gün", 86400], ["hafta", "hafta", 604800], ["ay", "ay (30 gün)", 2592000], ["yil", "yıl", 31557600]] }
};
function birimCevir(tur, a, b, v) { const l = BIRIM[tur].b, x = l.find(q => q[0] === a)[2], y = l.find(q => q[0] === b)[2]; return Array.isArray(x) ? (v * x[0] + x[1] - y[1]) / y[0] : v * x / y; }
const birimYaz = n => { const m = Math.abs(n); if (n === 0) return "0"; if (m >= 1e21 || m < 1e-12) return n.toExponential(3).replace(".", ","); if (m >= 1e15 || m < 1e-6) return Number(n.toPrecision(5)).toLocaleString("tr-TR", { maximumFractionDigits: 16 }); return sayi(Number(n.toPrecision(7)), m >= 1000 ? 2 : m >= 1 ? 4 : 9); };
function birimSonuc() { const v = sayiOku(K.birim.d); return BIRIM[K.birim.t].b.filter(b => b[0] !== K.birim.b).map(b => { const s = v == null ? "–" : birimYaz(birimCevir(K.birim.t, K.birim.b, b[0], v)); return `<button class="brm" data-a="kopya" data-v="${s}"><span>${b[1]}</span><b>${s}</b></button>`; }).join(""); }

// karekod okuma
function qrBak() {
  const v = $("#t_vid"); if (!v || !AL.akis) return; const w = v.videoWidth, h = v.videoHeight, a = AL;
  if (w && a.bd) { a.bd.detect(v).then(r => { if (AL !== a || !a.akis) return; const k = (r || []).find(x => x && x.rawValue); if (k) { yerel("titre", 60); qrOkundu(String(k.rawValue), k.format); } else a.z = setTimeout(qrBak, 150); }, () => { a.bd = null; if (AL === a && a.akis) qrBak(); }); return; }
  if (w) { const o = Math.min(1, 800 / Math.max(w, h)), c = AL.c || (AL.c = document.createElement("canvas")); c.width = w * o; c.height = h * o; const x = c.getContext("2d"); x.drawImage(v, 0, 0, c.width, c.height); const r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (r && r.data) { yerel("titre", 60); qrOkundu(r.data); return; } }
  AL.z = setTimeout(qrBak, 120);
}
const BARKOD_AD = { ean_13: "EAN-13", ean_8: "EAN-8", upc_a: "UPC-A", upc_e: "UPC-E", code_128: "Code 128", code_39: "Code 39", code_93: "Code 93", codabar: "Codabar", itf: "ITF", data_matrix: "Data Matrix", aztec: "Aztec", pdf417: "PDF417" };
/** Kare biçimli (içinde bağlantı, kişi, Wi-Fi olabilen) kod türleri; ötekiler çizgili barkoddur. */
const KARE_KOD = ["qr_code", "data_matrix", "aztec", "pdf417"];
function qrOkundu(m, f) {
  const x = { m, z: Date.now() }; if (BARKOD_AD[f]) x.f = f; K.okunan = [x].concat(K.okunan.filter(q => q.m !== m)).slice(0, 40); kaydet(); sayfaGeri(); okunduPenceresi(m, x.f);
}
function okunduPenceresi(m, f) {
  const k = qrCoz(m, f);
  pencere("okundu", `<h2>${kac(k.ad)}</h2><p class="secilir" style="word-break:break-word;padding:6px 0 10px">${k.sat.map(kac).join("<br>")}</p>${k.ac ? `<button class="ana genis" data-a="okuac" data-v="${kac(k.ac)}">${kac(k.dug)}</button>` : ""}${k.kop ? `<button class="iki genis" data-a="kopya" data-v="${kac(k.kop)}">${kac(k.kopAd || "Kopyala")}</button>` : ""}${k.ara ? `<button class="iki genis" data-a="okuac" data-v="https://www.google.com/search?q=${encodeURIComponent(k.ara)}">İnternette ara</button>` : ""}<button class="iki genis" data-a="okupaylas" data-v="${kac(m)}">${ik("paylas")}Paylaş</button><button class="bag tek" data-a="kapat">Kapat</button>`);
}
/** Okunan kodun içeriği: {ad, sat, ac, dug, kop, kopAd, ara}. f: BarcodeDetector türü (yoksa karekod sayılır). */
function qrCoz(m, f) {
  let x; const kac2 = s => s.replace(/\\([\\;,:"])/g, "$1"); m = String(m == null ? "" : m);
  if (f && !KARE_KOD.includes(f)) return /^(ean_13|ean_8|upc_a)$/.test(f) || f === "itf" && m.length === 14 ? barkodCoz(m, f) : { ad: "Barkod", sat: [m, "Tür: " + (BARKOD_AD[f] || f)], kop: m, kopAd: "Kodu kopyala", ara: f === "upc_e" ? m : "" };
  const r = qrIcerik(m, kac2); if (r.ad === "Karekod" && f && f !== "qr_code" && BARKOD_AD[f]) r.ad = BARKOD_AD[f] + " kodu"; return r;
}
function qrIcerik(m, kac2) {
  let x;
  if (/^WIFI:/i.test(m)) { const al = k => { const r = m.match(new RegExp("(?:^WIFI:|;)" + k + ":((?:\\\\.|[^;\\\\])*)", "i")); return r ? kac2(r[1]) : ""; }; const p = al("P"); return { ad: "Wi-Fi", sat: ["Ağ: " + al("S"), p ? "Şifre: " + p : "Şifresiz"], kop: p, kopAd: "Şifreyi kopyala" }; }
  if (/^(\d{8}|\d{12,14})$/.test(m)) return barkodCoz(m);
  if (/^https?:\/\//i.test(m)) return { ad: "Bağlantı", sat: [m], ac: m, dug: "Aç", kop: m };
  if (/^tel:/i.test(m)) return { ad: "Telefon", sat: [m.slice(4)], ac: m, dug: "Ara", kop: m.slice(4) };
  if (/^(geo|sms|smsto|mailto):/i.test(m)) return { ad: /^geo/i.test(m) ? "Konum" : /^mailto/i.test(m) ? "E-posta" : "Mesaj", sat: [decodeGuvenli(m.replace(/^\w+:/, ""))], ac: m.replace(/^\w+/, s => s.toLowerCase()), dug: "Aç", kop: m.replace(/^\w+:/, "") };
  if ((x = m.replace(/\s/g, "").match(/TR\d{24}/)) && ibanGecerli(x[0])) return { ad: "IBAN", sat: [ibanYaz(x[0])].concat(m.split("\n").filter(s => !/TR\d\d/.test(s))), kop: x[0], kopAd: "IBAN'ı kopyala" };
  if (/^BEGIN:VCARD/i.test(m)) { const al = k => { const r = m.match(new RegExp("^" + k + "[^:\\n]*:(.*)$", "im")); return r ? kac2(r[1].trim()) : ""; }; const t = al("TEL"); return { ad: "Kişi", sat: [al("FN") || al("N").replace(/;+/g, " ").trim(), al("ORG"), t, al("EMAIL")].filter(Boolean), ac: t ? "tel:" + t : "", dug: "Ara", kop: t || al("EMAIL"), kopAd: t ? "Numarayı kopyala" : "E-postayı kopyala" }; }
  if (/^MECARD:/i.test(m)) { const al = k => { const r = m.match(new RegExp("(?:^MECARD:|;)" + k + ":((?:\\\\.|[^;\\\\])*)", "i")); return r ? kac2(r[1]) : ""; }; const t = al("TEL"); return { ad: "Kişi", sat: [al("N").split(",").reverse().join(" ").trim(), t, al("EMAIL")].filter(Boolean), ac: t ? "tel:" + t : "", dug: "Ara", kop: t || al("EMAIL"), kopAd: t ? "Numarayı kopyala" : "E-postayı kopyala" }; }
  if (/^BEGIN:VEVENT/im.test(m)) return olayCoz(m, kac2);
  return { ad: "Karekod", sat: m.split("\n"), kop: m };
}
const decodeGuvenli = s => { try { return decodeURIComponent(s); } catch (x) { return s; } };
