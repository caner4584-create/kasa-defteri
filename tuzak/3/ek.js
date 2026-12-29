"use strict";
/* QR denetimi, "Dolandırıcı arıyor", yakınlar, kapora denetimi, tuzaklar rehberi. */
/** Yeni kabuk mu (1.2 ve sonrası): kamera izni ve resim seçme Android tarafını ister. */
const YENIK = yerelVar("resimSec");
Object.assign(IK, { qr: "M3 3h8v8H3zm2 2v4h4V5zm8-2h8v8h-8zm2 2v4h4V5zM3 13h8v8H3zm2 2v4h4v-4zm8-2h3v3h-3zm5 0h3v3h-3zm-2 3h2v2h-2zm-3 2h3v3h-3zm5 0h3v3h-3z", canta: "M20 7h-4V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2H4a2 2 0 0 0-2 2v11h20V9a2 2 0 0 0-2-2zM10 5h4v2h-4z", kitap: "M4 3h7a2 2 0 0 1 2 2v16a3 3 0 0 0-3-2H4zm16 0v16h-5a3 3 0 0 0-1 .2V5a2 2 0 0 1 2-2z", kisi: "M12 12a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zm0 2c-4 0-9 2-9 5v2h18v-2c0-3-5-5-9-5z", resim: "M3 4h18v16H3zm2 12h14l-4.500-6-3.500 4.500-2.500-3z", isik: "M7 2h10l-3 8h4L9 22l2-9H7z" });

// ---- yakınlar ---------------------------------------------------------------------------------------------------------------------
const EN_YAKIN = 5, YAKIN_YAZI = "Şu an beni biri arıyor ve para ya da bilgi istiyor. Dolandırıcı olabilir. Müsaitsen beni hemen arar mısın?";
const yakinDuz = l => (Array.isArray(l) ? l : []).filter(x => duzNesne(x) && telDuz(x.tel)).map(x => ({ ad: String(x.ad || "Yakınım").slice(0, 60), tel: telDuz(x.tel) })).slice(0, EN_YAKIN);
function yakinEkle(ad, tel) {
  const t = telDuz(tel); if (!t) { serit("Bu numara okunamadı. Başında alan koduyla yaz"); return false; } if (K.yakin.some(x => x.tel === t)) { serit("Bu kişi zaten ekli"); return false; } if (K.yakin.length >= EN_YAKIN) { serit("En çok " + EN_YAKIN + " kişi eklenir"); return false; }
  K.yakin.push({ ad: String(ad || "").trim().slice(0, 60) || telYaz(t), tel: t }); kaydet(); pencereKapat(); ciz(); serit("Eklendi"); return true;
}
window.kisiGeldi = x => { if (x && x.tel) yakinEkle(x.ad, x.tel); };
/** Yazıyı kişiye hazırlar; gönder tuşuna kullanıcı basar. yol: "wa" | "sms". */
function yakinaYaz(i, yol, m) { const x = K.yakin[i]; if (!x) return; if (yerel("ac", yol === "wa" ? "https://wa.me/" + x.tel + "?text=" + encodeURIComponent(m) : "sms:+" + x.tel + "?body=" + encodeURIComponent(m)) === false) serit(yol === "wa" ? "WhatsApp açılamadı" : "Mesaj uygulaması açılamadı"); }
const yakinKart = (x, i, ara) => `<div class="kart ykn"><h2>${ik("kisi")}${kac(x.ad)}</h2><div class="cift">${ara ? `<button class="ana" data-a="yakinara" data-v="${i}">${ik("telefon")}Ara</button>` : ""}<button class="${ara ? "iki" : "ana"}" data-a="${ara ? "yakinwa" : "sorwa"}" data-v="${i}">WhatsApp</button><button class="iki" data-a="${ara ? "yakinsms" : "sorsms"}" data-v="${i}">SMS</button></div></div>`;
const yakinDug = () => K.yakin.length < EN_YAKIN ? `<button class="iki genis" data-a="yakinekle">${K.yakin.length ? "Bir yakın daha ekle" : "Yakınını ekle"}</button>` : "";
const yakinS = () => ust("Yakınlarım") + `<p class="not">Zor anda tek dokunuşla ulaşacağın kişiler. Yalnız bu telefonda ve yedeğinde durur.</p>${K.yakin.length ? `<div class="grp">${K.yakin.map((x, i) => `<div class="sat">${ik("kisi")}<span><b>${kac(x.ad)}</b><small>${kac(telYaz(x.tel))}</small></span>${yuv("yakinsil", "cop", x.ad + " kişisini çıkar", `data-v="${i}"`)}</div>`).join("")}</div>` : bos("kisi", "Henüz kimse yok", "Telefonla konuşmaya alışık olduğun, sakin birini seç.")}${yakinDug()}`;

// ---- dolandırıcı arıyor --------------------------------------------------------------------------------------------------------------
const DEDI = [["polis", "Polisim, savcıyım", "Polis, jandarma ve savcı telefonda para, altın, şifre istemez. Kapat, 112'yi ara."], ["kod", "Gelen kodu oku", "O kod hesabının anahtarı. Banka çalışanı bile sormaz. Söyleme, kapat."], ["program", "Şu uygulamayı kur", "Telefonunu uzaktan yönetmek istiyor. Kurma. Kurduysan interneti kapat ve uygulamayı sil."], ["kaza", "Yakının kaza yaptı", "Kapat, önce yakınını kendin ara. Ulaşamazsan 112'ye sor."], ["borc", "Bugün ödemezsen haciz", "Borç telefonda kapanmaz. e-Devlet'e kendin girip bak."], ["gizli", "Kimseye söyleme", "Bunu yalnız dolandırıcı ister. Hemen bir yakınına anlat."]];
const ariyorS = () => { const d = DEDI.find(x => x[0] === S.dedi); return ust("Dolandırıcı arıyor") + `<div class="dev3"><div><i>1</i><b>Telefonu kapat</b><small>Ayıp olmaz. Gerçek kurum kızmaz.</small></div><div><i>2</i><b>Kod, şifre söyleme</b><small>Para ve altın verme, uygulama kurma.</small></div><div><i>3</i><b>Kurumu sen ara</b><small>Bankanın numarası kartının arkasında yazar. Arayanın verdiği numarayı kullanma.</small></div></div>
  ${K.yakin.map((x, i) => yakinKart(x, i, true)).join("")}${yakinDug()}<h2 class="bs">Ne dedi?</h2>${cipler("dedi", DEDI.map(x => [x[0], x[1]]), S.dedi)}${d ? `<div class="durum kirmizi" role="status">${ik("dikkat")}<div><h2>${kac(d[2].split(". ")[0])}.</h2><p>${kac(d[2].split(". ").slice(1).join(". "))}</p></div></div>` : ""}
  <div class="grp">${satir("ara112", "telefon", "112'yi ara", "Arama ekranı açılır, sen ararsın")}${satir("sayfa", "tel2", "Numara denetle", "Arayan ne tür bir hat", 'data-v="numara"')}${satir("neyap", "yardim", "Çoktan bilgi ya da para verdim", "Şimdi yapılacaklar")}</div>`; };

// ---- kapora ----------------------------------------------------------------------------------------------------------------------------
const kapD = () => S.kap || (S.kap = { c: {}, iban: "" });
/** Cevaplardan sonuç: {d, kotu: [neden], bos}. "Bilmiyorum" ağırlığın yarısıdır. Hiçbir cevap "güvenli" sonucu vermez. */
function kapSonuc(c, i) {
  let t = 0, agir = 0; const kotu = []; let bos = 0; KAPORA.forEach((s, n) => { const v = c[n]; if (v == null) { bos++; return; } if (v === "b") { t += s[0] / 2; kotu.push(s[3]); return; } if ((v === "e") === s[2]) { t += s[0]; if (s[0] === 3) agir++; kotu.push(s[3]); } });
  if (i && (i.d === "bozuk" || i.d === "yabanci")) { t += 3; agir++; kotu.unshift(i.neden); } return { d: agir > 1 || t >= 5 ? "kirmizi" : t >= 1.5 ? "sari" : "gri", kotu, bos };
}
const ibanS = () => { const i = ibanBak(kapD().iban); return i.d === "bos" ? "" : i.d === "tamam" ? `<div class="ned a1">${ik("bilgi")}<span><b>${i.banka ? kac(i.banka) + (i.epara ? " (banka değil, ödeme kuruluşu)" : "") : "Bankayı tanıyamadım"}</b><small>IBAN düzgün yazılmış. <b>Hesabın kime ait olduğunu göremem.</b> Bankanın ekranında çıkan alıcı adını, konuştuğun kişinin adıyla karşılaştır.</small></span></div>` : `<div class="ned a3">${ik("dikkat")}<span><b>${i.d === "yabanci" ? "Yabancı IBAN" : "IBAN hatalı"}</b><small>${kac(i.neden)}</small></span></div>`; };
function kapSonS() {
  const k = kapD(), v = Object.keys(k.c).length, i = ibanBak(k.iban), y = kapSonuc(k.c, i); if (!v && (i.d === "bos" || i.d === "tamam")) return '<p class="not">Soruları yanıtladıkça sonuç burada görünür.</p>';
  const b = { kirmizi: ["dikkat", "Kapora gönderme", "Bu yanıtlar dolandırıcılıkta çok görülüyor."], sari: ["dikkat", "Acele etme", "Aşağıdakileri netleştirmeden para gönderme."], gri: ["bilgi", y.bos ? "Henüz kötü işaret yok" : "Kötü işaret görmedim", "Bu, güvenli demek değil. Mümkünse parayı ürünü teslim alırken ver."] }[y.d];
  return `<div class="durum ${y.d}" role="status">${ik(b[0])}<div><h2>${b[1]}</h2><p>${b[2]}</p></div></div>${y.kotu.length ? `<div class="kart">${y.kotu.map(x => `<div class="ned a2">${ik("dikkat")}<span><small>${kac(x)}</small></span></div>`).join("")}</div>` : ""}`;
}
const kaporaS = () => ust("Kapora denetimi", yuv("kapsil", "yenile", "Baştan başla")) + `<div class="kart"><label class="alan"><span>Para istenen IBAN (istersen)</span><input id="f_iban" value="${kac(kapD().iban)}" autocomplete="off" autocapitalize="characters" maxlength="60" placeholder="TR.."></label><div id="t_iban">${ibanS()}</div></div>${KAPORA.map((s, n) => `<div class="kart soru"><p>${kac(s[1])}</p>${bolme("kap" + n, [["e", "Evet"], ["h", "Hayır"], ["b", "Bilmiyorum"]], kapD().c[n]).replace(/data-a="[^"]*"/g, `data-a="kap" data-n="${n}"`)}</div>`).join("")}<div id="t_kap">${kapSonS()}</div><p class="dip">IBAN ve yanıtların telefonda kalır, bir yere sorulmaz.</p>`;

// ---- yakınıma sor -----------------------------------------------------------------------------------------------------------------------
const SONUC_AD = { kirmizi: "tuzak olabilir", sari: "şüpheli", yesil: "adres resmî görünüyor", gri: "bilinen bir işaret bulamadı ama emin değilim" };
const sorMetni = y => `Bana şöyle bir mesaj geldi, sence gerçek mi?\n\n“${kir(kisalt(y.metin, 500))}”\n\nTuzak Avcısı'nın sonucu: ${SONUC_AD[y.d]}.${nedenler(y).length ? " Neden: " + nedenler(y).join(", ") + "." : ""}\nBir şey yapmadan önce sana sorayım dedim.`;
const sorS = () => S.son ? ust("Yakınıma sor") + `<p class="not">Bu yazı hazırlanır, göndermeden önce görürsün. Bağlantılar tıklanamaz biçimde yazılır.</p><div class="msj secilir on">${kac(sorMetni(S.son))}</div>${K.yakin.map((x, i) => yakinKart(x, i, false)).join("")}${yakinDug()}<button class="iki genis" data-a="sorpay">Başka uygulamayla paylaş</button>` : ust("Yakınıma sor") + bos("bilgi", "Denetlenen mesaj yok", "");

// ---- rehber ----------------------------------------------------------------------------------------------------------------------------------
const rehS = () => ust("Tuzaklar") + `<div class="ara">${ik("ara")}<input id="f_reh" type="search" value="${kac(S.rehAra || "")}" placeholder="Ara: kargo, kiralık, savcı…" aria-label="Tuzaklarda ara" autocomplete="off"></div><div id="t_reh">${rehListe()}</div>`;
function rehListe() { const a = sade(S.rehAra || ""), u = x => !a || a.split(/\s+/).every(w => sade([x[1], x[2]].concat(x[3], x[4]).join(" ")).includes(w)), y = REHBER.map(g => { const l = g[1].filter(u); return l.length ? `<h2 class="bs">${kac(g[0])}</h2><div class="grp">${l.map(x => satir("sayfa", "", x[1], kisalt(x[2], 80), `data-v="reh" data-p='${JSON.stringify({ k: x[0] })}'`)).join("")}</div>` : ""; }).join(""); return y || '<p class="not">Bulunamadı. Mesajı Denetle sayfasına yapıştırıp bakabilirsin.</p>'; }
const rehTek = p => { const x = REH.find(y => y[0] === p.k) || REH[0], n = NEYAP.find(y => y[0] === x[5]) || NEYAP[0], l = y => `<ul class="mad">${y.map(z => `<li>${kac(z)}</li>`).join("")}</ul>`; return ust(x[1], yuv("rehpay", "paylas", "Bu tuzağı anlat", `data-v="${x[0]}"`)) + `<div class="kart"><p>${kac(x[2])}</p></div><h2 class="bs">Nasıl anlarım?</h2><div class="kart">${l(x[3])}</div><h2 class="bs">Ne yapayım?</h2><div class="kart">${l(x[4])}</div><h2 class="bs">Başıma geldiyse</h2><div class="kart"><ol class="yap">${n[2].map(z => `<li>${kac(z)}</li>`).join("")}</ol></div><div class="grp">${satir("sayfa", "bayrak", "Şikâyet etmek istiyorum", "Polis, savcılık, banka", `data-v="adim" data-p='{"k":"sikayet"}'`)}${satir("ara112", "telefon", "112'yi ara", "Arama ekranı açılır")}</div><p class="dip">Genel bilgidir, hukuk danışmanlığı değildir.</p>`; };

// ---- QR ------------------------------------------------------------------------------------------------------------------------------------------
let QR = {};
const qrS = () => ust("QR denetle") + `<div class="qkam"><video id="t_vid" playsinline muted></video><i></i><p id="t_qy" role="status">Kamera açılıyor…</p></div><div class="cift"><button class="iki" data-a="qrresim">${ik("resim")}Resimden oku</button><button class="iki" data-a="qrisik" id="t_isik" hidden>${ik("isik")}Işık</button></div><p class="not">Kod burada yalnız okunur, içindeki adres açılmaz. Direkte ya da masadaki kodun üstüne başka etiket yapıştırılmış mı, elinle de yokla.</p>`;
const qrYaz = m => { const e = $("#t_qy"); if (e) { e.textContent = m; e.hidden = !m; } };
function kamKapat() { clearTimeout(QR.z); if (QR.akis) QR.akis.getTracks().forEach(t => t.stop()); QR = {}; }
async function kamAc() {
  const q = QR = {}; if (S.resimBek || document.hidden) return;
  try {
    const a = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } } }), v = $("#t_vid"); if (QR !== q || !v || document.hidden) { a.getTracks().forEach(t => t.stop()); return; }
    q.akis = a; q.iz = a.getVideoTracks()[0]; v.srcObject = a; await v.play().catch(() => {}); let y = {}; try { y = q.iz.getCapabilities ? q.iz.getCapabilities() : {}; if ((y.focusMode || []).includes("continuous")) await q.iz.applyConstraints({ advanced: [{ focusMode: "continuous" }] }); } catch (x) {} if (y.torch && $("#t_isik")) $("#t_isik").hidden = false; if (QR === q) { qrYaz("Kodu kareye getir"); kamBak(); }
  } catch (x) { if (QR === q) qrYaz("Kamera açılamadı. Telefon ayarlarından izin ver ya da resimden oku."); }
}
function kamBak() { const v = $("#t_vid"), q = QR; if (!v || !q.akis) return; if (v.videoWidth) { const m = resimOku(v, v.videoWidth, v.videoHeight, [800]); if (m) { yerel("titre", 60); qrSonuc(m); return; } } q.z = setTimeout(kamBak, 130); }
/** Resmi birkaç boyda dener: küçük kod büyütülünce, ekran görüntüsü küçültülünce okunur. */
function resimOku(k, w, h, boy) { for (const n of boy) { const o = Math.min(n / Math.max(w, h), 3), c = resimOku.c || (resimOku.c = document.createElement("canvas")); c.width = Math.max(1, Math.round(w * o)); c.height = Math.max(1, Math.round(h * o)); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(k, 0, 0, c.width, c.height); let r = null; try { r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); } catch (e) {} if (r && r.data) return r.data; } return ""; }
/** Android resmi hazırladı (seçildi ya da paylaşıldı). Boş: vazgeçildi ya da açılamadı. */
window.resimGeldi = () => {
  const s = yerel("resimAl"); if (s === "bekle") return; const bek = S.resimBek; S.resimBek = false; const u = ustSayfa(), burda = u && u.ad === "qr"; if (!s) { if (burda) { if (bek === "paylas") serit("Resim açılamadı"); kamAc(); } return; }
  const r = new Image(); r.onload = () => { const m = resimOku(r, r.naturalWidth, r.naturalHeight, [1000, 600, 1600, 400]); if (m) qrSonuc(m); else { serit("Bu resimde QR kod bulamadım. Kodun tamamı görünen, net bir resim seç"); if (burda) kamAc(); } }; r.onerror = () => { serit("Resim açılamadı"); if (burda) kamAc(); }; r.src = s;
};
function qrSonuc(m) { kamKapat(); const y = qrIncele(m); S.qr = y; S.qrm = m; S.onb = {}; y.den = y.adres ? denetle(/^https?:/i.test(y.adres) ? y.adres : "https://" + y.adres, listeBul) : y.metin && y.metin.trim() ? denetle(y.metin, listeBul) : null; if (y.den) { y.den.metin = y.adres || y.metin; S.son = y.den; S.kalkan = null; } S.yol = S.yol.filter(x => x.ad !== "qr" && x.ad !== "qrson"); sayfaAc("qrson"); if (y.den) kalkanSor(); }
function qrSonS() {
  const y = S.qr; if (!y) return ust("QR sonucu") + bos("qr", "Okunan kod yok", ""); const n = y.den, D = n ? DURUM[n.d] : null; let d = y.d, bas = y.bas, alt = y.alt;
  if (y.adres) { d = n.d; const l = n.ad.some(x => x.neden.some(z => z[0] === 9)); bas = l ? "Bu bir tuzak, açma" : D[1]; alt = l ? "Adres, resmî zararlı adres listesinde." : n.d === "gri" ? "Bu, güvenli demek değil. Adres, kodun durduğu yerin sahibine ait mi, sen karşılaştır." : n.d === "sari" ? "Şüpheli işaretler var. Kurumun uygulamasını kendin aç." : D[2]; }
  else if (n && { kirmizi: 2, sari: 1 }[n.d] > ({ kirmizi: 2, sari: 1 }[d] || 0)) { d = n.d; alt += " İçindeki yazı da şüpheli: aşağıya bak."; }
  const ac = y.adres && (n.d === "yesil" || n.d === "gri");
  return ust("QR sonucu") + `<div class="durum ${d === "bilgi" ? "gri" : d}" role="status">${ik({ kirmizi: "dikkat", sari: "dikkat", yesil: "tamam" }[d] || "bilgi")}<div><h2>${kac(bas)}</h2><p>${kac(alt)}</p></div></div>
  ${y.satir.length ? `<div class="kart kv">${y.satir.map(x => `<div><small>${kac(x[0])}</small><b class="secilir">${kac(x[1])}</b></div>`).join("")}</div>` : ""}${n && n.m.length ? `<div class="kart">${n.m.map(x => nedenS(x.g, x.ad, x.not)).join("")}</div>` : ""}${n ? n.ad.map(bagKart).join("") : ""}
  ${y.tur === "odeme" || y.tur === "iban" ? '<p class="not">Kodun içinden hesabın gerçek sahibini göremem.</p>' : ""}
  ${ac ? `<button class="iki genis" data-a="qrac">Tarayıcıda aç</button>` : ""}${y.ac ? `<button class="iki genis" data-a="qrdis">${kac(y.ac[1])}</button>` : ""}<div class="cift"><button class="iki" data-a="qrkop">${ik("kopya")}İçeriği kopyala</button><button class="ana" data-a="qryeni">${ik("qr")}Yeni kod</button></div>
  ${n ? `<div class="grp">${satir("sayfa", "kisi", "Yakınıma sor", "Sonucu hazır mesajla gönder", 'data-v="sor"')}</div>` : ""}`;
}
document.addEventListener("visibilitychange", () => { const u = ustSayfa(); if (!u || u.ad !== "qr") return; if (document.hidden) kamKapat(); else if (!S.resimBek) { qrYaz("Kamera açılıyor…"); kamAc(); } });

/** ek.js'in düğmeleri; uyg.js'teki listeye eklenir. */
const EK_EYLEM = {
  qr: () => sayfaAc("qr"), qryeni: () => { S.yol = S.yol.filter(x => x.ad !== "qrson"); sayfaAc("qr"); }, qrresim: () => { kamKapat(); S.resimBek = "sec"; yerel("resimSec"); }, qrisik: () => { if (!QR.iz) return; QR.isik = !QR.isik; QR.iz.applyConstraints({ advanced: [{ torch: QR.isik }] }).catch(() => serit("Işık açılamadı")); },
  qrkop: () => { yerel("kopyala", S.qrm); serit("Kopyalandı"); }, qrdis: () => { if (yerel("ac", S.qr.ac[0]) === false) serit("Açılamadı"); },
  qrac: () => { const t = S.son.ad[0].tam, a = () => { if (yerel("ac", t) === false) serit("Tarayıcı açılamadı"); }; if (S.son.d === "yesil") a(); else sor("Bu adres açılsın mı?", "Aç", a, S.son.ad[0].konak + "\nTanıdığımız bir adres değil. Açarsan kart, şifre ya da kod yazma."); },
  dedi: d => { S.dedi = S.dedi === d.v ? "" : d.v; ciz(); const e = $(".durum"); if (e && S.dedi) e.scrollIntoView({ block: "center" }); },
  yakinara: d => { const x = K.yakin[d.v]; if (x && yerel("ac", "tel:+" + x.tel) === false) serit("Arama ekranı açılamadı"); }, yakinwa: d => yakinaYaz(d.v, "wa", YAKIN_YAZI), yakinsms: d => yakinaYaz(d.v, "sms", YAKIN_YAZI), sorwa: d => yakinaYaz(d.v, "wa", sorMetni(S.son)), sorsms: d => yakinaYaz(d.v, "sms", sorMetni(S.son)), sorpay: () => yerel("paylas", sorMetni(S.son)),
  yakinsil: d => { const x = K.yakin[d.v]; if (x) sor(x.ad + " çıkarılsın mı?", "Çıkar", () => { K.yakin = K.yakin.filter(y => y !== x); kaydet(); ciz(); }); },
  yakinekle: () => pencere("yakin", `<h2>Yakınını ekle</h2>${yerelVar("kisiSec") ? '<button class="ana genis" data-a="yakinreh">Rehberden seç</button><p class="not">Uygulama rehberini okuyamaz, yalnız seçtiğin kişiyi görür.</p>' : ""}<form id="g_yakin">${alan("f_yad", "Adı", "", 'maxlength="60"')}${alan("f_ytel", "Telefonu", "", 'inputmode="tel" maxlength="24" placeholder="05.."')}<div class="cift"><button type="button" class="iki" data-a="kapat">Vazgeç</button><button class="ana">Ekle</button></div></form>`),
  yakinreh: () => yerel("kisiSec"),
  kap: d => { const c = kapD().c; if (c[d.n] === d.v) delete c[d.n]; else c[d.n] = d.v; ciz(); }, kapsil: () => { S.kap = null; $("#ekran").scrollTop = 0; ciz(); }
};
const EK_GIRDI = { f_iban: x => { kapD().iban = x.value; $("#t_iban").innerHTML = ibanS(); $("#t_kap").innerHTML = kapSonS(); }, f_reh: x => { S.rehAra = x.value; $("#t_reh").innerHTML = rehListe(); } }, EK_GONDER = { g_yakin: () => yakinEkle(deger("f_yad"), deger("f_ytel")) };
const EK_SAYFA = { qr: { ciz: qrS, acildi: () => { if (S.resimBek) qrYaz("Resim okunuyor…"); else kamAc(); }, yenilendi: () => { kamKapat(); kamAc(); }, kapandi: kamKapat }, qrson: { ciz: qrSonS }, ariyor: { ciz: ariyorS }, yakin: { ciz: yakinS }, kapora: { ciz: kaporaS }, sor: { ciz: sorS }, tuzaklar: { ciz: rehS }, reh: { ciz: rehTek } };
