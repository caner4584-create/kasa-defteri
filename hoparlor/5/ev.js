"use strict";
/* Tatlı Hoparlör'ün ev işleri: bölgeler, anons, uyanma ve uyku, listeler ve indirme, müzikli sandalye, hoparlör kurulumu ve mikrofonla ölçüm. uyg.js'ten önce yüklenir. */
const EV = { eylem: {}, degis: {}, girdi: {}, gonder: {}, sayfalar: {} };
const yeniC = u => u.ben || u.ag >= 2, eskiler = () => D.uyeler.filter(u => u.bagli && !yeniC(u)), cihazU = id => D.uyeler.find(u => u.id === id), adC = id => (cihazU(id) || { ad: "Bağlı olmayan cihaz" }).ad;
const idY = () => Math.random().toString(36).slice(2, 10).replace(/[^a-z0-9]/g, "a").padEnd(8, "a");
const veY = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " ve " + l[l.length - 1];
/** Kaydın adı verilen alanlarını saklar, işi yapar, "Geri al" şeridi çıkarır. */
function geriIs(ad, is, soz) { const e = JSON.stringify(ad.map(a => K[a])), son = () => { kaydet(); ciz(); }; is(); son(); serit(soz, "Geri al", () => { const v = JSON.parse(e); ad.forEach((a, i) => { K[a] = v[i]; }); son(); }); }
/** [[oda, [cihaz…]]…]: yalnız adı konmuş odalar. */
const bolgeler = () => { const o = Object.create(null); D.uyeler.forEach(u => { if (u.oda) (o[u.oda] = o[u.oda] || []).push(u); }); return Object.keys(o).sort((a, b) => a.localeCompare(b, "tr")).map(k => [k, o[k]]); };
const odasiz = () => D.uyeler.filter(u => !u.oda);
/** Bölge ve cihaz seçim düğmeleri. l: [[anahtar, ad, [kimlik…]]…] */
const yerler = dis => bolgeler().map(b => ["o:" + b[0], b[0], b[1].map(u => u.id)]).concat(odasiz().map(u => [u.id, u.ad + (u.ben ? " (bu cihaz)" : ""), [u.id]])).map(x => [x[0], x[1], dis ? x[2].filter(i => i !== D.ben) : x[2]]).filter(x => x[2].length);
const cokSec = (a, l, v) => `<div class="cip">${l.map(x => `<button data-a="${a}" data-v="${kac(x[0])}" class="${v.includes(x[0]) ? "sec" : ""}" aria-pressed="${v.includes(x[0])}">${kac(x[1])}</button>`).join("")}</div>`;
const degistir = (l, v) => { const i = l.indexOf(v); if (i < 0) l.push(v); else l.splice(i, 1); };

// ---- ortak ses ----------------------------------------------------------------------------------------------------------
const grupU = v => D.uyeler.filter(u => (u.bagli || D.uzakAcik) && (v === "hep" || u.oda === v.slice(2))), grupSes = v => Math.max(0, ...grupU(v).map(sesD));
/** Kaydırınca aradaki oranlar korunur: en yüksek olan yazılan düzeye gelir. */
function grupKoy(v, deg, son) {
  if (!S.gb || S.gb.v !== v) S.gb = { v, s: {}, en: grupSes(v) }; const l = grupU(v); l.forEach(u => { if (S.gb.s[u.id] == null) S.gb.s[u.id] = sesD(u); });
  l.forEach(u => { const y = S.gb.en ? Math.round(S.gb.s[u.id] * deg / S.gb.en) : deg; u.ses = Math.max(0, Math.min(100, y)) / 100; ses(u.id, { ses: u.ses }); const e = document.querySelector('[data-g=ses][data-v="' + u.id + '"]'); if (e) { e.value = sesD(u); boya(e); } }); if (son) S.gb = null;
}
const grupH = (v, ad) => `<div class="gses"><span>${kac(ad)}</span><input type="range" data-g="gses" data-d="gses" data-v="${kac(v)}" min="0" max="100" value="${grupSes(v)}" style="--d:${grupSes(v)}%" aria-label="Ses: ${kac(ad)}"></div>`;
EV.girdi.gses = x => { KAN = 1; boya(x); const s = Date.now(); if (s - (S.ss || 0) > 180) { S.ss = s; grupKoy(x.dataset.v, Number(x.value)); } };
EV.degis.gses = x => { KAN = 0; grupKoy(x.dataset.v, Number(x.value), true); };
const ODA = ["Salon", "Mutfak", "Yatak odası", "Çocuk odası", "Banyo", "Balkon", "Araba"];
EV.eylem.oda = d => { const u = cihazU(d.v); if (!u) return; S.oid = u.id; pencere("oda", `<h2>${kac(u.ad)} hangi odada?</h2>${cipler("odasec", ODA.concat(bolgeler().map(b => b[0]).filter(x => !ODA.includes(x))).map(x => [x, x]), u.oda || "")}<form id="g_oda">${alan("f_oda", "Başka bir ad", u.oda || "", 'maxlength="24"')}<button class="ana genis">Kaydet</button></form>${u.oda ? '<button class="bag tek" data-a="odasec" data-v="">Odadan çıkar</button>' : ""}`); };
const odaKoy = o => { ses(S.oid, { oda: o }); const u = cihazU(S.oid); if (u) u.oda = o; pencereKapat(); ciz(); setTimeout(oku, 300); };
EV.eylem.odasec = d => odaKoy(d.v); EV.gonder.g_oda = () => odaKoy(deger("f_oda").trim());

// ---- ev sayfası ----------------------------------------------------------------------------------------------------------
const CUMLE = ["Yemek hazır", "Gelir misin?", "Çıkıyoruz", "Kapıya bakar mısın?", "Uyku vakti"];
const cumleler = () => K.cumle.length ? K.cumle : CUMLE;
const anonsKime = () => { const s = S.ak || ["hep"], l = yerler(true), h = s.includes("hep") ? D.uyeler.filter(u => !u.ben).map(u => u.id) : [].concat(...l.filter(x => s.includes(x[0])).map(x => x[2])); return h.filter((x, i) => { const u = cihazU(x); return h.indexOf(x) === i && u && u.bagli && yeniC(u); }); };
function evS() {
  const var_ = D.uyeler.some(u => !u.ben && u.bagli), al = alarmlar(), so = cozJ(yerel("alarmKur"), {});
  return ikiS(ust("Ev"), `${acilisH()}<h2 class="bs ilk">Anons</h2>${var_ ? `<div class="kart anonsk">${eskiler().length ? `<p class="not">${kac(veY(eskiler().map(u => u.ad)))} eski sürüm, anonsu duymaz. Orada da güncelle.</p>` : ""}
    ${cokSec("akime", [["hep", "Herkes"]].concat(yerler(true).filter(x => x[2].some(i => { const u = cihazU(i); return u && u.bagli && yeniC(u); }))), S.ak || ["hep"])}<button class="konus" data-bas="konus">${ik("mik")}<span id="t_konus">Basılı tut, konuş</span></button>
    <div class="cumle">${cumleler().map((c, i) => `<button data-a="cumle" data-v="${i}">${kac(c)}</button>`).join("")}${K.ses.map(k => `<button data-a="kayitcal" data-v="${k.id}">${ik("mik")}${kac(k.ad)}</button>`).join("")}</div><button class="bag tek" data-a="sayfa" data-v="anons">Anonslar ve hazır cümleler</button></div>` : `<div class="kart"><p>Mutfaktan konuş, bütün odalarda duyulsun. Müzik o sırada kısılır.</p><p class="not">Bunun için aynı Wi-Fi'de en az bir cihaz daha gerekir.</p><button class="iki genis" data-a="cihazekle">Cihaz ekle</button></div>`}${duzenH()}`, `<h2 class="bs ilk2">Uyanma</h2><div class="grp">${al.map(a => `<div class="hz"><button class="og" data-a="sayfa" data-v="uyan" data-p='{"id":"${a.id}"}'><b class="saat sayi">${dkY(a.dk)}</b><small>${kac([a.ad, gunY(a.gun), alarmYer(a)].filter(Boolean).join(" · "))}</small></button><label class="sat kisa"><input type="checkbox" data-d="alacik" data-v="${a.id}" ${a.acik ? "checked" : ""} aria-label="${dkY(a.dk)} açık"></label></div>`).join("")}${satir("uyanekle", "arti", "Uyanma saati ekle", al.length ? "" : "Müzik seçtiğin odalarda yavaşça açılır")}</div>${so.sonraki ? `<p class="not">Sıradaki: ${kac(yakinY(so.sonraki))}${so.kesin === false ? ". Telefon tam saatinde çalmaya izin vermiyor, birkaç dakika gecikebilir." : ""}</p>` : ""}
  <h2 class="bs">Uyku</h2><div class="grp">${satir("uyku", "ay", uykuVar() ? uykuY() : "Uyku zamanlayıcısı", uykuVar() ? "Değiştirmek için dokun" : "Müzik yavaşça kısılır, sonra durur")}</div>
  <h2 class="bs">Oyun</h2><div class="grp">${satir("sayfa", "sandalye", "Müzikli sandalye", "Müzik rastgele bir anda bütün cihazlarda birden susar", 'data-v="sandalye"')}${satir("sayfa", "nota", "Şarkıyı bil", "Şarkı çalar, adını ilk bilen puan alır", 'data-v="bil"')}</div>`);
}

// ---- anons ----------------------------------------------------------------------------------------------------------------
let konusZ = 0;
/** ne: "konus" bırakınca gider, "sakla" bırakınca saklanır. */
function konusBas(ne) {
  if (!yerel("izinVar", "mikrofon")) { izin("mikrofon", v => serit(v ? "Tamam, şimdi basılı tutup konuş" : "Konuşmak için mikrofon izni gerekiyor")); return; }
  if (ne === "konus" && !anonsKime().length) { serit("Seçtiğin yerde bağlı cihaz yok"); return; } if (!yerel("anonsBasla")) { serit("Mikrofon açılamadı. Başka bir uygulama kullanıyor olabilir"); return; }
  S.konus = { ne, bas: Date.now() }; yerel("titre", 30); const e = document.querySelector("[data-bas]"); if (e) e.classList.add("acik"); konusZ = setInterval(konusYaz, 200); konusYaz();
}
const konusYaz = () => { const e = $("#t_konus"); if (e && S.konus) e.textContent = "Konuş… " + Math.floor((Date.now() - S.konus.bas) / 1000) + " sn"; };
function konusBit(iptal) {
  const k = S.konus; if (!k) return; S.konus = null; clearInterval(konusZ); const e = document.querySelector("[data-bas]"); if (e) e.classList.remove("acik"); const y = $("#t_konus"); if (y) y.textContent = k.ne === "sakla" ? "Basılı tut, kaydet" : "Basılı tut, konuş";
  if (iptal || Date.now() - k.bas < 600) { yerel("anonsIptal"); if (!iptal) serit("Düğmeyi basılı tut, konuşman bitince bırak"); return; }
  if (k.ne === "sakla") { S.kid2 = idY(); yerel("anonsBitir", JSON.stringify({ sakla: S.kid2 })); } else { serit("Gönderiliyor…"); yerel("anonsBitir", JSON.stringify({ kime: anonsKime() })); }
}
document.addEventListener("pointerdown", v => { const b = v.target.closest && v.target.closest("[data-bas]"); if (b && !S.konus) { v.preventDefault(); konusBas(b.dataset.bas); } });
document.addEventListener("pointerup", () => konusBit(false)); document.addEventListener("pointercancel", () => konusBit(true)); document.addEventListener("contextmenu", v => { if (v.target.closest && v.target.closest("[data-bas]")) v.preventDefault(); });
document.addEventListener("keydown", v => { const b = v.target.closest && v.target.closest("[data-bas]"); if (b && (v.key === "Enter" || v.key === " ")) { v.preventDefault(); if (v.repeat) return; if (S.konus) konusBit(false); else konusBas(b.dataset.bas); } });
window.hopKayitDoldu = () => konusBit(false); window.hopKayitKesildi = () => { if (S.konus) { S.konus = null; clearInterval(konusZ); ciz(); serit("Ekrandan çıkınca kayıt kesildi"); } };
window.hopAnonsBitti = (n, h) => { serit(h === "sessiz" ? "Ses duyulmadı, daha yakından konuş" : h ? "Gönderilemedi. Yeniden dene" : n ? n + " cihaza gitti" : "Hiçbir cihaz almadı. Aynı Wi-Fi'de olduklarına bak"); if (ustSayfa() && ustSayfa().ad === "anons") ciz(); };
window.hopKayit = (id, ms) => { S.yk = { id, ms }; pencere("kayitad", `<h2>Kaydın adı</h2><p class="not">${Math.max(1, Math.round(ms / 1000))} saniye</p><form id="g_kayitad">${alan("f_kad", "Ad", "", 'maxlength="30" placeholder="Örneğin: Zil çaldı"')}<button class="ana genis">Kaydet</button></form>`, () => { if (S.yk) { yerel("anonsSil", S.yk.id); S.yk = null; } }); };
EV.gonder.g_kayitad = () => { const a = deger("f_kad").trim() || "Kayıt " + (K.ses.length + 1); K.ses.push({ id: S.yk.id, ad: a, ms: S.yk.ms }); S.yk = null; kaydet(); pencereKapat(); ciz(); serit("Saklandı"); };
const anonsAt = j => { const l = anonsKime(); if (!l.length) { serit("Seçtiğin yerde bağlı cihaz yok"); return; } j.kime = l; yerel("titre", 20); serit("Gönderiliyor…"); yerel("anonsYolla", JSON.stringify(j)); };
Object.assign(EV.eylem, {
  akime: d => { let s = (S.ak || ["hep"]).slice(); if (d.v === "hep") s = ["hep"]; else { s = s.filter(x => x !== "hep"); degistir(s, d.v); if (!s.length) s = ["hep"]; } S.ak = s; ciz(); },
  cumle: d => anonsAt({ yazi: cumleler()[Number(d.v)] }), kayitcal: d => { const k = K.ses.find(x => x.id === d.v); if (k) anonsAt({ kayit: k.id, yazi: k.ad }); },
  kayitmenu: d => { const k = K.ses.find(x => x.id === d.v); if (!k) return; S.km = k.id; pencere("kayitmenu", `<h2>${kac(k.ad)}</h2><div class="grp">${satir("kayitdinle", "cal", "Burada dinle", "")}${satir("kayitsil", "cop", "Sil", "")}</div>`); },
  kayitdinle: () => { pencereKapat(); yerel("anonsYolla", JSON.stringify({ kime: [D.ben], kayit: S.km, yazi: "" })); }, kayitsil: () => { const k = K.ses.find(x => x.id === S.km); if (k) sor("“" + k.ad + "” silinsin mi?", "Sil", () => { yerel("anonsSil", k.id); K.ses = K.ses.filter(x => x.id !== k.id); kaydet(); ciz(); }, "Kendi sesinle yaptığın kayıt geri gelmez."); },
  cumleekle: () => pencere("cumle", `<h2>Hazır cümle</h2><form id="g_cumle">${alan("f_cum", "Cümle", "", 'maxlength="80"')}<button class="ana genis">Ekle</button></form>`), cumlesil: d => { const l = cumleler().slice(); l.splice(Number(d.v), 1); geriIs(["cumle"], () => { K.cumle = l; }, l.length ? "Cümle silindi" : "Hepsi silindi, baştaki cümleler geri geldi"); },
  yanitla: d => { const a = S.an; pencereKapat(); if (a) { yerel("anonsYanit", a.kimden, a.no, d.v); serit("Yanıtın gitti: " + d.v); } }
});
EV.gonder.g_cumle = () => { const c = deger("f_cum").trim(); if (!c) return; K.cumle = cumleler().concat(c).slice(0, 20); kaydet(); pencereKapat(); ciz(); };
window.hopAnons = j => { if (S.pencere && S.pencere !== "anons") { serit(j.ad + ": " + (j.yazi || "sesli anons")); return; } S.an = j; pencere("anons", `<p class="not">${kac(j.ad)}</p><p class="buyuk">${kac(j.yazi || "Sesli anons")}</p><div class="cift"><button class="ana" data-a="yanitla" data-v="Geliyorum">Geliyorum</button><button class="iki" data-a="yanitla" data-v="5 dakikaya">5 dakikaya</button></div><button class="bag tek" data-a="kapat">Kapat</button>`); };
window.hopYanit = (ad, y) => { serit(ad + ": " + y); if (ustSayfa() && ustSayfa().ad === "anons") ciz(); };
EV.sayfalar.anons = { ciz: () => { const l = cozJ(yerel("anonslar"), []); return `${ust("Anonslar")}<h2 class="bs ilk">Son anonslar</h2>${l.length ? `<div class="grp">${l.map(o => `<div class="hz"><span class="og sar"><b>${kac(o.yazi || "Sesli anons")}</b><small>${kac((o.giden ? "Sen, " + o.kac + " cihaza" : o.ad) + " · " + saatY(o.an) + (o.giden && !o.sesli ? " · yalnız zil ve yazı" : ""))}</small>${(o.yanit || []).map(y => `<small class="yan">${kac(y)}</small>`).join("")}${o.yanitim ? `<small class="yan">Yanıtın: ${kac(o.yanitim)}</small>` : ""}</span></div>`).join("")}</div>` : `<p class="not">Henüz anons yok. Hizmet kapanınca bu liste silinir.</p>`}
  <h2 class="bs">Hazır cümleler</h2><div class="grp">${cumleler().map((c, i) => `<div class="hz"><span class="og"><b>${kac(c)}</b></span>${yuv("cumlesil", "kapat", c + " cümlesini sil", `data-v="${i}"`)}</div>`).join("")}${satir("cumleekle", "arti", "Cümle ekle", "Telefonun konuşma sesiyle okunur. Türkçe ses yoksa zil çalar, yazı görünür")}</div>
  <h2 class="bs">Kendi kayıtların</h2>${K.ses.length ? `<div class="grp">${K.ses.map(k => `<div class="hz"><button class="og" data-a="kayitmenu" data-v="${k.id}"><b>${kac(k.ad)}</b><small>${Math.max(1, Math.round(k.ms / 1000))} saniye</small></button></div>`).join("")}</div>` : ""}<div class="kart"><button class="konus" data-bas="sakla">${ik("mik")}<span id="t_konus">Basılı tut, kaydet</span></button><p class="not">En çok 30 saniye. Kayıt yalnız bu telefonda ve anons yaptığın cihazlarda duyulur, internete gitmez.</p></div>`; } };
const saatY = t => { const d = new Date(t); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };

// ---- uyku ----------------------------------------------------------------------------------------------------------------
const uykuVar = () => D.uyku >= 0 || D.uyku === -2, uykuY = () => D.uyku === -2 ? "Bu şarkı bitince duracak" : "Uyku: " + (D.uyku < 60000 ? "1 dakikadan az" : Math.ceil(D.uyku / 60000) + " dakika") + " kaldı";
Object.assign(EV.eylem, {
  uyku: () => pencere("uyku", `<h2>Müzik ne zaman sussun?</h2><p class="not">Sonuna doğru bütün cihazlarda yavaşça kısılır, sonra durur.</p><div class="cip">${[10, 15, 20, 30, 45, 60, 90].map(n => `<button data-a="uykukur" data-v="${n}">${n} dk</button>`).join("")}${oge() && oge().tur !== "radyo" ? '<button data-a="uykukur" data-v="s">Bu şarkı bitince</button>' : ""}</div>${uykuVar() ? '<button class="iki genis" data-a="uykukur" data-v="0">Uykuyu kapat</button>' : ""}${D.cal ? "" : '<p class="not">Şu an müzik çalmıyor. Önce bir şey çal.</p>'}`),
  uykukur: d => { if (d.v !== "0" && !D.cal) { serit("Önce müziği başlat"); return; } pencereKapat(); komut("uyku", d.v === "s" ? { sarki: true } : { dk: Number(d.v) }); serit(d.v === "0" ? "Uyku kapatıldı" : d.v === "s" ? "Bu şarkı bitince duracak" : d.v + " dakika sonra susacak"); }
});

// ---- uyanma --------------------------------------------------------------------------------------------------------------
const GUNK = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"], dkY = d => String(Math.floor(d / 60)).padStart(2, "0") + ":" + String(d % 60).padStart(2, "0");
const gunY = g => !g ? "Bir kez" : g === 127 ? "Her gün" : g === 31 ? "Hafta içi" : g === 96 ? "Hafta sonu" : GUNK.filter((x, i) => g >> i & 1).join(", ");
const yakinY = t => { const d = new Date(t), b = new Date(), f = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(b.getFullYear(), b.getMonth(), b.getDate())) / GUN); return (f === 0 ? "bugün" : f === 1 ? "yarın" : (f > 6 ? "haftaya " : "") + GUNK[(d.getDay() + 6) % 7]) + " " + saatY(t); };
const alarmlar = () => cozJ(yerel("okuAd", "alarm"), []).filter(a => a && typeof a.id === "string" && a.dk >= 0).sort((a, b) => a.dk - b.dk);
const alarmYaz = l => { if (yerel("yazAd", "alarm", JSON.stringify(l)) === false) serit("Kaydedilemedi. Telefonda yer kalmamış olabilir."); return cozJ(yerel("alarmKur"), {}); };
const alarmYer = a => !a.calan ? "Bütün cihazlar" : veY(a.calan.map(adC));
/** Uyanmada çalınabilecekler: [anahtar, ad, şarkılar]. */
const neler = () => [["sev", "Sevilenler", K.sev]].concat(K.liste.map(l => ["l:" + l.id, l.ad, l.l]), K.fav.map(o => ["r:" + o.id, "Radyo: " + o.ad, [o]]), D.sira.length && D.sira[0].tur !== "tik" ? [["sira", "Şimdiki sıra", D.sira]] : []).filter(x => x[2].length);
/** Liste değişince ona bağlı uyanmalar da yenilenir. */
const alarmTaze = () => { const l = alarmlar(), n = neler(); let d = false; l.forEach(a => { const x = a.ne !== "sira" && n.find(y => y[0] === a.ne); if (x) { const y = x[2].slice(0, 200).map(kis); if (JSON.stringify(y) !== JSON.stringify(a.l)) { a.l = y; d = true; } } }); if (d) alarmYaz(l); };
window.hopAlarm = () => { if (S.sekme === "ev" && !S.yol.length && !S.pencere) ciz(); };
EV.sayfalar.uyan = {
  ciz: p => { if (!S.ua || S.ua.id !== p.id) { const a = alarmlar().find(x => x.id === p.id); S.ua = a ? Object.assign({}, a, { yer: a.calan ? yerler().filter(y => y[2].every(i => a.calan.includes(i))).map(y => y[0]) : ["hep"] }) : { id: p.id, yeni: true, acik: true, dk: 450, gun: 31, ad: "", yer: ["hep"], ses: .4, ac: 5, karisik: false, ne: (neler()[0] || [""])[0] }; }
    const a = S.ua, n = neler(), eskiL = a.l && !n.some(x => x[0] === a.ne) ? [[a.ne, "Kayıtlı " + a.l.length + " parça"]] : [];
    return `${ust("Uyanma saati", a.yeni ? "" : yuv("uyansil", "cop", "Bu saati sil"))}<label class="alan saatal"><input id="f_usaat" type="time" value="${dkY(a.dk)}" aria-label="Saat"></label>${cokSec("ugun", GUNK.map((g, i) => [String(i), g]), GUNK.map((g, i) => a.gun >> i & 1 ? String(i) : ""))}<p class="not">${a.gun ? gunY(a.gun) : "Gün seçmezsen bir kez çalar"}</p>
    <h2 class="bs">Ne çalsın?</h2>${n.length + eskiL.length ? cipler("une", eskiL.concat(n), a.ne) : `<p class="not">Önce bir şarkıyı sev, bir liste yap ya da favori radyo ekle. Müzik sayfasında şarkının yanındaki üç çizgiye dokun.</p><button class="iki genis" data-a="sekme" data-v="muzik">Müzik sayfası</button>`}
    <h2 class="bs">Nerede?</h2>${cokSec("uyer", [["hep", "Bütün cihazlar"]].concat(yerler()), a.yer)}
    <div class="grp">${secim("a_uac", "Yavaş açılma", "En kısıktan başlar", [[0, "Hemen"], [1, "1 dakika"], [3, "3 dakika"], [5, "5 dakika"], [10, "10 dakika"], [20, "20 dakika"]], a.ac)}${secim("a_uses", "Telefonun sesi en az", "Medya sesi bundan kısıksa yükseltilir", [[.2, "%20"], [.4, "%40"], [.6, "%60"], [.8, "%80"], [1, "%100"]], a.ses)}${anahtar("a_ukar", "Karışık çal", "", a.karisik)}</div>${alan("f_uad", "Ad (istersen)", a.ad, 'maxlength="30"')}
    <button class="ana genis" data-a="uyankaydet" ${n.length + eskiL.length ? "" : "disabled"}>Kaydet</button>${a.yeni ? "" : '<button class="bag tek" data-a="uyandene">Şimdi dene</button>'}<p class="not">Bu telefon o saatte açık olmalı; şarjda dursa iyi olur. Öteki cihazlarda Tatlı Hoparlör açık kalmalı. Müzik açılamazsa bu telefonun alarm sesi çalar.</p>`; },
  kapandi() { S.ua = null; }
};
EV.girdi.f_usaat = EV.girdi.f_uad = () => { if (S.ua) uaAl(); };
const uaAl = () => { const t = deger("f_usaat").split(":"); if (t.length >= 2) S.ua.dk = Number(t[0]) * 60 + Number(t[1]); S.ua.ad = deger("f_uad").trim(); };
Object.assign(EV.eylem, {
  uyanekle: () => { S.ua = null; sayfaAc("uyan", { id: idY() }); }, ugun: d => { uaAl(); S.ua.gun ^= 1 << Number(d.v); ciz(); }, une: d => { uaAl(); S.ua.ne = d.v; ciz(); },
  uyer: d => { uaAl(); let s = S.ua.yer.slice(); if (d.v === "hep") s = ["hep"]; else { s = s.filter(x => x !== "hep"); degistir(s, d.v); if (!s.length) s = ["hep"]; } S.ua.yer = s; ciz(); },
  uyankaydet: () => {
    uaAl(); const a = S.ua, x = neler().find(y => y[0] === a.ne), l = x ? x[2].slice(0, 200).map(kis) : a.l; if (!l || !l.length) { serit("Ne çalacağını seç"); return; } const c = a.yer.includes("hep") ? null : [].concat(...yerler().filter(y => a.yer.includes(y[0])).map(y => y[2]));
    const o = { id: a.id, acik: true, dk: a.dk, gun: a.gun, ad: a.ad, calan: c && c.length ? c : null, ses: a.ses, ac: a.ac, karisik: a.karisik, ne: a.ne, l }, r = alarmYaz(alarmlar().filter(y => y.id !== a.id).concat(o)); S.yol = []; S.sekme = "ev"; ciz(); serit("Kuruldu" + (r.sonraki ? ". Sıradaki: " + yakinY(r.sonraki) : "")); if (!yerel("izinVar", "bildirim")) izin("bildirim", () => {});
  },
  uyansil: () => sor("Bu uyanma saati silinsin mi?", "Sil", () => { alarmYaz(alarmlar().filter(y => y.id !== S.ua.id)); S.yol = []; ciz(); }), uyandene: () => { yerel("alarmDene", S.ua.id); serit("Müzik birazdan yavaşça açılacak"); S.sekme = "cal"; S.yol = []; ciz(); },
  sabahsus: d => { komut("sabahsus", { ertele: Number(d.v) || 0 }); D.sabah = ""; ciz(); serit(Number(d.v) ? d.v + " dakika sonra yeniden çalacak" : "Günaydın"); }
});
Object.assign(EV.degis, { alacik: x => { const l = alarmlar(), a = l.find(y => y.id === x.dataset.v); if (a) { a.acik = x.checked; const r = alarmYaz(l); ciz(); serit(a.acik ? "Açık. Sıradaki: " + (r.sonraki ? yakinY(r.sonraki) : "") : dkY(a.dk) + " kapatıldı"); } }, a_uac: x => { S.ua.ac = Number(x.value); }, a_uses: x => { S.ua.ses = Number(x.value); }, a_ukar: x => { S.ua.karisik = x.checked; } });
const sabahH = () => D.sabah ? `<div class="kart sabah"><b>Uyanma saati</b><div class="cift"><button class="ana" data-a="sabahsus" data-v="0">Sustur</button><button class="iki" data-a="sabahsus" data-v="10">10 dakika ertele</button></div></div>` : "";

// ---- listeler -------------------------------------------------------------------------------------------------------------
const sonlar = () => cozJ(yerel("okuAd", "son"), []).filter(o => o && typeof o.id === "string" && typeof o.ad === "string");
const listeAl = id => id === "sev" ? { id, ad: "Sevilenler", l: K.sev } : id === "son" ? { id, ad: "Son çalınanlar", l: sonlar() } : K.liste.find(x => x.id === id) || null;
const sevMi = id => K.sev.some(x => x.id === id), benimMi = o => /^m\d+-/.test(o.id) && o.id.endsWith("-" + (D.ben || "").slice(8));
let SAK = { l: {}, boy: 0 }; const sakOku = () => { SAK = cozJ(yerel("saklanan"), null) || {}; if (!SAK.l) SAK = { l: {}, boy: 0 }; };
const listelerH = () => `<div class="grp">${[["sev", "kalp", "Sevilenler", K.sev.length], ["son", "yenile", "Son çalınanlar", sonlar().length]].concat(K.liste.map(l => [l.id, "nota", l.ad, l.l.length])).map(x => satir("sayfa", x[1], x[2], x[3] ? x[3] + " parça" : "Boş", `data-v="liste" data-p='{"id":"${x[0]}"}'`)).join("")}${satir("lyeni", "arti", "Yeni liste", "")}</div>${K.sev.length || K.liste.length ? "" : `<p class="not">Bir şarkının yanındaki üç çizgiye dokunup “Sev” ya da “Listeye ekle” de.</p>`}`;
/** İndirilebilir olanlar: bu telefonun kendi dosyaları zaten burada. */
const inecek = l => l.filter(o => (o.tur === "dosya" || o.tur === "adres") && !benimMi(o));
const mbK = b => b >= 1073741824 ? (b / 1073741824).toFixed(1).replace(".", ",") + " GB" : Math.max(1, Math.round(b / 1048576)) + " MB";
function indirH(l) {
  const n = inecek(l), v = n.filter(o => SAK.l[o.id] != null), d = D.indir || {}; if (!n.length) return l.length ? `<p class="not">Bu listedeki şarkılar zaten bu telefonda.</p>` : ""; if (d.surer) return `<div class="kart"><b>İniyor: ${d.biten + 1} / ${d.toplam}</b><p class="not">${kac(d.ad)}</p><button class="iki genis" data-a="indirdur">Durdur</button></div>`;
  const boy = v.reduce((t, o) => t + SAK.l[o.id], 0); return `<div class="kart"><b>${v.length === n.length ? "İnternetsiz de çalar" : v.length ? n.length + " parçanın " + v.length + " tanesi indirildi" : "İnternetsiz çalmak için indir"}</b><p class="not">${v.length ? mbK(boy) + " yer tutuyor. " : ""}${v.length < n.length ? "Olduğu cihazdan ya da bulutundan alınır, bu telefonda kalır." : ""}${d.hata && v.length < n.length ? " Son denemede: " + kac(hataY(d.hata)) : ""}</p><div class="cift">${v.length < n.length ? `<button class="ana" data-a="indir">${ik("indir")}İndir</button>` : ""}${v.length ? '<button class="iki" data-a="indirkal">Kaldır</button>' : ""}</div></div>`;
}
EV.sayfalar.liste = {
  ciz: p => { const x = listeAl(p.id); if (!x) return ust("Liste") + bos("nota", "Bu liste silinmiş"); sakOku(); return `${ust(x.ad, p.id === "sev" ? "" : p.id === "son" ? (x.l.length ? yuv("sonsil", "cop", "Geçmişi sil") : "") : yuv("lduzen", "kalem", "Listeyi düzenle"))}${x.l.length ? `<div class="cift" style="margin-bottom:8px"><button class="ana" data-a="licl" data-v="0">${ik("cal")}Çal</button><button class="iki" data-a="lkar">${ik("karis")}Karışık</button></div>${p.id === "son" ? "" : indirH(x.l)}<div class="grp">${x.l.map((o, i) => `<div class="hz ${oge() && oge().id === o.id ? "sec" : ""}"><button class="og" data-a="licl" data-v="${i}"><b>${kac(o.ad)}</b><small>${kac([o.kim, o.sure ? sureY(o.sure) : o.tur === "radyo" ? "Radyo" : "", SAK.l[o.id] != null ? "indirildi" : ""].filter(Boolean).join(" · "))}</small></button>${yuv("limenu", "daha", o.ad + " seçenekleri", `data-v="${i}"`)}</div>`).join("")}</div>` : bos("nota", "Burada henüz bir şey yok", p.id === "son" ? "Bir şarkıyı on saniye dinleyince buraya gelir." : "Müzik sayfasında şarkının yanındaki üç çizgiden ekle.")}`; }
};
const suL = () => listeAl((ustSayfa() || { p: {} }).p.id) || { l: [] };
const caliL = (l, no) => { const o = l[no]; if (!o) return; if (o.tur === "radyo") cal([o], 0); else { const q = l.filter(x => x.tur !== "radyo"); cal(q, q.indexOf(o)); } };
const karistirL = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; };
const listeSec = () => pencere("lsec", `<h2>Hangi listeye?</h2><div class="grp">${K.liste.map(l => satir("lekle", "nota", l.ad, l.l.length + " parça", `data-v="${l.id}"`)).join("")}</div><form id="g_lyeni">${alan("f_lad", "Yeni liste", "", 'maxlength="40" placeholder="Örneğin: Akşam yemeği"')}<button class="ana genis">Yap ve ekle</button></form>`);
const listeyeKoy = l => { const q = S.leL || [], var_ = new Set(l.l.map(x => x.id)); let n = 0; q.forEach(o => { if (!var_.has(o.id) && l.l.length < 500) { l.l.push(kis(o)); n++; } }); S.leL = null; kaydet(); alarmTaze(); pencereKapat(); ciz(); serit(n ? n + " parça eklendi: " + l.ad : "Zaten listede"); };
Object.assign(EV.eylem, {
  lyeni: () => { S.leL = null; pencere("lyeni", `<h2>Yeni liste</h2><form id="g_lyeni">${alan("f_lad", "Ad", "", 'maxlength="40"')}<button class="ana genis">Kaydet</button></form>`); }, lekle: d => { const l = K.liste.find(x => x.id === d.v); if (l) listeyeKoy(l); },
  lduzen: () => { const l = suL(); pencere("lduzen", `<h2>Listeyi düzenle</h2><form id="g_lad">${alan("f_lad", "Ad", l.ad, 'maxlength="40"')}<button class="ana genis">Kaydet</button></form><div class="cift"><button class="iki" data-a="lpaylas" ${l.l.length ? "" : "disabled"}>Adları paylaş</button><button class="iki" data-a="lkopya">Kopyala</button></div><button class="bag tek uyari" data-a="lsil">Listeyi sil</button>`); },
  lsil: () => { const l = suL(); sor("“" + l.ad + "” silinsin mi?", "Sil", () => { S.yol = []; geriIs(["liste"], () => { K.liste = K.liste.filter(x => x.id !== l.id); }, "Liste silindi"); }, "Şarkıların kendisi silinmez."); }, sonsil: () => sor("Geçmiş silinsin mi?", "Sil", () => { yerel("yazAd", "son", "[]"); ciz(); }),
  licl: d => caliL(suL().l, Number(d.v)), lkar: () => caliL(karistirL(suL().l.filter(x => x.tur !== "radyo")), 0),
  limenu: d => { const l = suL(), o = l.l[Number(d.v)]; if (!o) return; S.lo = o; S.li = l.id === "son" ? "" : l.id; lmenuAc(o); }, licik: () => { const l = listeAl(S.li); pencereKapat(); if (!l) return; const i = l.l.findIndex(x => x.id === S.lo.id); if (i < 0) return; const e = l.l.splice(i, 1)[0]; kaydet(); alarmTaze(); ciz(); serit("Çıkarıldı", "Geri al", () => { l.l.splice(i, 0, e); kaydet(); alarmTaze(); ciz(); }); },
  sev: () => { const o = S.lo, i = K.sev.findIndex(x => x.id === o.id); if (i >= 0) K.sev.splice(i, 1); else if (o.tur !== "tik") K.sev.unshift(kis(o)); kaydet(); alarmTaze(); if (S.pencere) pencereKapat(); ciz(); serit(i >= 0 ? "Sevilenlerden çıktı" : "Sevilenlere eklendi"); }, sevcal: () => { if (oge()) { S.lo = oge(); EYLEM.sev(); } }, leac: () => { S.leL = [S.lo]; listeSec(); },
  indir: () => { yerel("indir", JSON.stringify(inecek(suL().l).map(kis))); serit("İndirme başladı"); setTimeout(() => { oku(); ciz(); }, 400); }, indirdur: () => { yerel("indirDur"); setTimeout(() => { oku(); ciz(); }, 400); },
  indirkal: () => sor("İndirilenler bu telefondan kaldırılsın mı?", "Kaldır", () => { yerel("indirSil", JSON.stringify(inecek(suL().l).map(o => o.id))); sakOku(); ciz(); }, "Şarkıların asılları yerinde kalır."), hepindirsil: () => sor("Bütün indirilenler kaldırılsın mı?", "Kaldır", () => { sakOku(); yerel("indirSil", JSON.stringify(Object.keys(SAK.l))); sakOku(); ciz(); }, "Şarkıların asılları yerinde kalır.")
});
EV.gonder.g_lyeni = () => { const a = deger("f_lad").trim(); if (!a) return; const l = { id: idY(), ad: a, l: [] }; K.liste.push(l); if (S.leL) { listeyeKoy(l); return; } kaydet(); pencereKapat(); ciz(); }; EV.gonder.g_lad = () => { const a = deger("f_lad").trim(), l = suL(); if (!a) return; l.ad = a; kaydet(); pencereKapat(); ciz(); };
/** Telefon değişince ya da müzik klasörü yeniden taranınca kendi dosyalarının numarası değişir: ad ve boy aynıysa listelerdeki eski numara düzeltilir. */
function onar(l, kendi, bagli) { const var_ = new Set(kendi.map(o => o.id)), h = {}; kendi.forEach(o => { h[o.ad + "|" + o.boy] = o; }); let n = 0; l.forEach(o => { if (o.tur !== "dosya" || !/^m\d+-/.test(o.id) || var_.has(o.id) || o.kaynak && bagli.includes(o.kaynak)) return; const y = h[o.ad + "|" + o.boy]; if (y) { o.id = y.id; o.kaynak = y.kaynak; n++; } }); return n; }

// ---- müzikli sandalye -------------------------------------------------------------------------------------------------------
let sanZ = 0; const SURE_S = { k: [5, 14], o: [8, 28], u: [15, 50] };
const sanDur = () => { clearTimeout(sanZ); sanZ = 0; yerel("ekranAcik", false); };
function sanTur() { const s = S.sn, a = SURE_S[s.sure]; s.d = "cal"; if (!D.cal) { komut("devam"); D.cal = true; } clearTimeout(sanZ); sanZ = setTimeout(() => { sanZ = 0; komut("dur"); D.cal = false; s.d = "otur"; yerel("titre", 400); ciz(); }, 1200 + (a[0] + Math.random() * (a[1] - a[0])) * 1000); ciz(); }
EV.sayfalar.sandalye = {
  tam: false, acildi() { yerel("ekranAcik", true); }, kapandi() { if (S.sn && S.sn.d === "cal") komut("dur"); sanDur(); S.sn = null; },
  ciz: () => { const s = S.sn = S.sn || { d: "hazir", l: [], sure: "o" };
    if (!oge() || oge().tur === "tik") return ust("Müzikli sandalye") + bos("nota", "Önce müzik seç", "Hareketli bir şarkı ya da liste çal, sonra buraya dön.", '<button class="ana" data-a="sekme" data-v="muzik">Müzik seç</button>');
    if (s.d === "hazir") return `${ust("Müzikli sandalye")}<div class="kart"><p>Oyuncu sayısından bir eksik sandalye koy. Müzik çalarken çevresinde dönün; susunca herkes oturur, ayakta kalan çıkar.</p></div><h2 class="bs">Oyuncular</h2>${K.oyuncu.length ? cokSec("sanoyn", K.oyuncu.map(o => [o, o]), K.oyuncu.filter(o => !(s.dis || []).includes(o))) : ""}<form id="g_oyn" class="yan-yana">${alan("f_oyn", "Oyuncu ekle", "", 'maxlength="20"')}<button class="iki">Ekle</button></form>${(s.dis || []).length ? `<button class="bag" data-a="sansil">Seçili olmayanları listeden sil</button>` : ""}<h2 class="bs">Müzik ne kadar sürsün?</h2>${bolme("sansure", [["k", "Kısa"], ["o", "Orta"], ["u", "Uzun"]], s.sure)}<button class="ana genis" data-a="sanbas">Başla</button><p class="not">Müzik “${kac(oge().ad)}”. ${D.uyeler.filter(u => u.bagli).length > 1 ? "Bütün cihazlar aynı anda susar." : "Cihaz eklersen hepsi aynı anda susar."}</p>`;
    if (s.d === "cal") return `${ust("Müzikli sandalye")}<div class="buyukluk dans"><b>Dans!</b><span>${s.l.length ? s.l.length + " oyuncu, " + (s.l.length - 1) + " sandalye" : "Müzik her an susabilir"}</span></div><button class="bag tek" data-a="sanbit">Oyunu bitir</button>`;
    if (s.d === "bitti") return `${ust("Müzikli sandalye")}<div class="buyukluk otur"><b>${kac(s.l[0] || "")}</b><span>kazandı!</span></div><button class="ana genis" data-a="sanyeni">Yeniden oyna</button>`;
    return `${ust("Müzikli sandalye")}<div class="buyukluk otur"><b>Otur!</b><span>${s.l.length ? "Kim ayakta kaldı?" : "Ayakta kalan çıkar"}</span></div>${s.l.length ? `<div class="cumle">${s.l.map((o, i) => `<button data-a="sancik" data-v="${i}">${kac(o)}</button>`).join("")}</div>` : ""}<button class="${s.l.length ? "bag tek" : "ana genis"}" data-a="santur">${s.l.length ? "Kimse çıkmadı, yeniden" : "Sonraki tur"}</button><button class="bag tek" data-a="sanbit">Oyunu bitir</button>`; }
};
Object.assign(EV.eylem, {
  sanoyn: d => { S.sn.dis = S.sn.dis || []; degistir(S.sn.dis, d.v); ciz(); }, sansil: () => { const x = S.sn.dis; S.sn.dis = []; geriIs(["oyuncu"], () => { K.oyuncu = K.oyuncu.filter(o => !x.includes(o)); }, "Listeden silindi"); }, sansure: d => { S.sn.sure = d.v; ciz(); },
  sanbas: () => { S.sn.l = K.oyuncu.filter(o => !(S.sn.dis || []).includes(o)); if (S.sn.l.length === 1) { serit("En az iki oyuncu seç ya da hiç seçme"); return; } sanTur(); }, santur: () => sanTur(), sanyeni: () => { S.sn.d = "hazir"; ciz(); }, sanbit: () => { if (S.sn.d === "cal") komut("dur"); clearTimeout(sanZ); S.sn.d = "hazir"; ciz(); },
  sancik: d => { const s = S.sn; s.l.splice(Number(d.v), 1); if (s.l.length === 1) { s.d = "bitti"; ciz(); return; } sanTur(); }
});
EV.gonder.g_oyn = () => { const a = deger("f_oyn").trim(); if (!a || K.oyuncu.includes(a)) return; K.oyuncu.push(a); K.oyuncu = K.oyuncu.slice(0, 20); kaydet(); document.activeElement.blur(); ciz(); };

// ---- hoparlör kurulumu ve ölçüm ----------------------------------------------------------------------------------------------
const kurN = () => K.kur.n || Math.max(1, Math.min(6, D.uyeler.filter(u => u.bagli).length)), kurE = i => { const b = D.uyeler.filter(u => u.bagli), e = (K.kur.es || [])[i]; return b.some(u => u.id === e) ? e : (b[i] || {}).id || ""; };
EV.sayfalar.kur = { ciz: () => {
  const n = kurN(), b = D.uyeler.filter(u => u.bagli), l = Array.from({ length: n }, (x, i) => kurE(i)), cift = l.filter((x, i) => x && l.indexOf(x) !== i), tamam = l.filter((x, i) => x && l.indexOf(x) === i && (cihazU(x) || {}).cikti).length;
  return `${ust("Hoparlör kurulumu")}<h2 class="bs ilk">1. Kaç Bluetooth hoparlörün var?</h2>${cipler("kurn", [1, 2, 3, 4, 5, 6].map(x => [x, String(x)]), n)}<h2 class="bs">2. Her birine bir cihaz</h2>
  ${l.map((x, i) => { const u = cihazU(x); return `<div class="kart kurk"><div class="grp">${secim("kur_" + i, i + 1 + ". hoparlör", "", [["", "Cihaz seç"]].concat(b.map(y => [y.id, y.ad + (y.ben ? " (bu)" : "")])), x)}</div>${!x ? `<p class="not uyari">Bu hoparlör için bir telefon ya da tablet daha gerekiyor.</p>` : cift.includes(x) && l.indexOf(x) !== i ? `<p class="not uyari">${kac(u.ad)} iki kez seçildi. Bir cihaz tek hoparlör çalar; Samsung'da iki hoparlörü birlikte seçebilirsin.</p>` : u.cikti ? `<p class="not iyi">${ik("tamam")}${kac(u.cikti)} bağlı</p>` : u.ben ? `<p class="not">Hoparlörü aç, eşleşme düğmesine bas.</p><button class="iki genis" data-a="btac">Bluetooth ayarını aç</button>` : `<p class="not">${kac(u.ad)} cihazında Bluetooth ayarını açıp hoparlörü bağla. Bağlanınca burada görünür.</p>`}</div>`; }).join("")}
  ${n > b.length ? `<div class="kart"><p>${n} hoparlör için ${n} cihaz gerekir, şu an ${b.length} bağlı. Eski bir telefon ya da tablet de olur.</p><button class="ana genis" data-a="cihazekle">Cihaz ekle</button></div>` : ""}
  <h2 class="bs">3. Aynı anda duyulsun</h2><div class="kart"><p>${tamam} / ${n} hoparlör bağlı.</p><p class="not">Her hoparlör sesi biraz farklı geciktirir. Mikrofonla ölç ya da kulağınla ayarla.</p><button class="ana genis" data-a="sayfa" data-v="olcum" ${b.length < 2 ? "disabled" : ""}>Gecikmeyi mikrofonla ölç</button><button class="iki genis" data-a="kurcal">Bu hoparlörlerde çal</button></div>`;
} };
Object.assign(EV.eylem, { kurn: d => { const es = Array.from({ length: 6 }, (x, i) => kurE(i)); K.kur = { n: Number(d.v), es }; kaydet(); ciz(); }, kurcal: () => { const l = Array.from({ length: kurN() }, (x, i) => kurE(i)).filter((x, i, a) => x && a.indexOf(x) === i); if (!l.length) return; if (!oge()) { serit("Önce Müzik sayfasından bir şey seç"); return; } komut("calan", { l, devam: true }); S.yol = []; S.sekme = "cal"; ciz(); } });
for (let i = 0; i < 6; i++) EV.degis["kur_" + i] = x => { const es = Array.from({ length: 6 }, (y, k) => kurE(k)); es[i] = x.value; K.kur = { n: kurN(), es }; kaydet(); x.blur(); ciz(); };
EV.sayfalar.olcum = {
  kapandi() { if (S.ol && S.ol.surer) yerel("olcumDur"); S.ol = null; }, ciz: () => {
    const o = S.ol = S.ol || { sec: D.uyeler.filter(u => u.bagli && calarMi(u)).map(u => u.id) }, b = D.uyeler.filter(u => u.bagli), iyi = (o.sonuc || []).filter(x => x.iyi);
    if (o.surer) return `${ust("Mikrofonla ölçüm")}<div class="buyukluk"><span class="don"></span><b>${kac(adC(o.id || o.sec[0]))}</b><span>dinleniyor, ${(o.adim || 0) + 1} / ${o.sec.length}</span></div><p class="not ort">Sessiz ol, telefonu oynatma. Cihaz başına yaklaşık 13 saniye sürer.</p><button class="bag tek" data-a="olcdur">Vazgeç</button>`;
    return `${ust("Mikrofonla ölçüm")}${o.hata ? `<p class="kart uyari">${kac({ mik: "Mikrofon açılamadı. Başka bir uygulama kullanıyor olabilir.", kesildi: "Ölçerken başka bir cihaz müziği değiştirdi. Yeniden dene.", ag: "Ölçüm yarıda kaldı. Yeniden dene." }[o.hata] || "Ölçülemedi.")}</p>` : ""}
    ${o.sonuc ? `<h2 class="bs ilk">Sonuç</h2><div class="grp">${o.sonuc.map(x => `<div class="hz"><span class="og sar"><b>${kac(adC(x.id))}</b><small>${x.iyi ? "Şimdi " + x.eski + " ms, önerilen " + x.yeni + " ms" : x.duydu ? "Tıkların bir kısmı duyuldu, sonuca güvenilmez. Kulakla ayarla" : "Tık duyulmadı. Sesini aç ya da telefonu yaklaştır"}</small></span></div>`).join("")}</div>${iyi.length > 1 ? `<button class="ana genis" data-a="olcuygula">${o.uyg ? "Uygulandı" : "Önerilenleri uygula"}</button><p class="not">Bu bir öneridir. Uyguladıktan sonra ayar sesini dinle; tıklar tek ses gibi duyulmuyorsa cihazın kendi sayfasından kulakla düzelt.</p>` : `<p class="not">Karşılaştırmak için en az iki cihazın güvenilir ölçülmesi gerekir.</p>`}` : `<div class="kart"><p>Bu telefonu hoparlörlerin ortasına koy, seslerini konuşma düzeyine aç. Her cihaz sırayla tıklar, bu telefon dinler.</p><p class="not">Ses kaydedilmez, telefondan çıkmaz. Çalan sıran ölçüm bitince geri gelir.</p></div>`}
    <h2 class="bs">Ölçülecekler</h2>${cokSec("olcsec", b.map(u => [u.id, u.ad + (u.cikti ? " · " + u.cikti : "")]), o.sec)}<button class="${o.sonuc ? "iki" : "ana"} genis" data-a="olcbas">${o.sonuc ? "Yeniden ölç" : "Ölçmeye başla"}</button>`;
  }
};
Object.assign(EV.eylem, {
  olcsec: d => { degistir(S.ol.sec, d.v); ciz(); }, olcbas: () => { if (S.ol.sec.length < 2) { serit("En az iki cihaz seç"); return; } izin("mikrofon", v => { if (!v) { serit("Ölçmek için mikrofon izni gerekiyor"); return; } if (!S.ol) return; if (!yerel("olcum", JSON.stringify(S.ol.sec))) { serit("Ölçüm başlamadı, biraz sonra yeniden dene"); return; } S.ol = { sec: S.ol.sec, surer: true }; ciz(); }); }, olcdur: () => { yerel("olcumDur"); S.ol.surer = false; ciz(); },
  olcuygula: () => { S.ol.sonuc.filter(x => x.iyi).forEach(x => { ses(x.id, { gecikme: x.yeni * 1000 }); x.eski = x.yeni; }); S.ol.uyg = true; ciz(); serit("Uygulandı"); setTimeout(oku, 400); }
});
window.hopOlcum = j => { if (!S.ol) return; if (j.bitti) S.ol = { sec: S.ol.sec, hata: j.iptal ? "" : j.hata, sonuc: j.iptal || j.hata ? null : j.sonuc }; else { S.ol.id = j.id; S.ol.adim = j.adim; } if (ustSayfa() && ustSayfa().ad === "olcum" && !S.pencere) ciz(); };

EV.sayfalar.inen = { ciz: () => { sakOku(); const n = Object.keys(SAK.l).length; return `${ust("İndirilenler")}<div class="kart"><b>${n ? n + " parça, " + mbK(SAK.boy) : "İndirilen yok"}</b><p class="not">Bir listeyi açıp İndir'e dokunursan şarkıları bu telefonda kalır; internet ve öteki cihazlar kapalıyken de çalar. Yer sınırına sayılmaz.</p>${n ? '<button class="iki genis" data-a="hepindirsil">Hepsini kaldır</button>' : ""}</div><h2 class="bs">Listelerin</h2>${listelerH()}`; } };
