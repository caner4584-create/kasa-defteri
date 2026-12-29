"use strict";
/* Tatlı Hoparlör 1.3 arayüz 4 ekleri: hazır düzenler, birlikte çalmıyorsa denetimi, radyo türleri ve adresle radyo, sıralama, sırayı saklama, geri alma. ev.js'ten sonra, uyg.js'ten önce yüklenir. */

// ---- geniş ekran -------------------------------------------------------------------------------------------------------------
/** Tablet yatayken iki sütun; telefonda alt alta. */
const ikiS = (bas, sol, sag) => `<div class="genisk">${bas}<div class="ikisut"><div>${sol}</div><div>${sag}</div></div></div>`;

// ---- seçim kutusu ve kaydırıcı elde kalırsa ------------------------------------------------------------------------------------
/** Açık seçim kutusu yeniden çizilince kapanmasın; yalnız kısa bir süre beklenir. */
let secZ = 0; document.addEventListener("focusin", v => { if (v.target.tagName === "SELECT") secZ = Date.now(); }); document.addEventListener("change", v => { if (v.target.tagName === "SELECT") secZ = 0; });
const secimde = () => { const o = document.activeElement; return !!o && o.tagName === "SELECT" && Date.now() - secZ < 20000; };
for (const t of ["touchend", "touchcancel"]) document.addEventListener(t, () => { if (KAN) setTimeout(() => { if (KAN) { KAN = 0; S.gb = null; } }, 700); });

// ---- sıra ---------------------------------------------------------------------------------------------------------------------
const siraSure = () => { const l = D.sira.slice(D.no), t = l.reduce((a, o) => a + (o.sure || 0), 0) - (D.konum || 0); return l.length > 1 && l.every(o => o.sure) && t > 60000 ? sureUz(t) : ""; };
const sureUz = ms => { const d = Math.round(ms / 60000), s = Math.floor(d / 60); return s ? s + " saat" + (d % 60 ? " " + d % 60 + " dakika" : "") : d + " dakika"; };
/** Çıkarılan parçayı eski yerine koyar: önce sona eklenir, eklendiği görülünce taşınır (komutlar sırasız işlenebilir). */
function siraGeri(o, yer, n) {
  if (n == null) { komut("ekle", { l: [kis(o)] }); setTimeout(() => siraGeri(o, yer, 0), 350); return; } oku(); const s = D.sira.length - 1;
  if (s >= 0 && D.sira[s].id === o.id) { if (yer < s) komut("tasi", { a: s, b: yer }); } else if (n < 8) setTimeout(() => siraGeri(o, yer, n + 1), 350);
}
Object.assign(EV.eylem, {
  sirasakla: () => { S.leL = D.sira.filter(o => o.tur !== "tik" && o.tur !== "radyo"); if (!S.leL.length) { serit("Sırada saklanacak şarkı yok"); return; } listeSec(); }, siraonce: () => { S.onc = !S.onc; ciz(); },
  ileri: d => { const k = Math.max(0, Math.min((D.uz || 1) - 1000, (D.konum || 0) + Number(d.v) * 1000)); D.konum = k; komut("git", { ms: Math.round(k) }); ilerle(); },
  letasi: d => { const l = listeAl(S.li); pencereKapat(); if (!l) return; const i = l.l.findIndex(x => x.id === S.lo.id), y = d.v === "b" ? 0 : i + Number(d.v); if (i < 0 || y < 0 || y >= l.l.length) return; l.l.splice(y, 0, l.l.splice(i, 1)[0]); kaydet(); alarmTaze(); ciz(); }
});

// ---- müzik listesinin sırası --------------------------------------------------------------------------------------------------
const SIRALA = [["ad", "Ada göre"], ["yeni", "Son eklenen önce"], ["kisa", "Kısadan uzuna"], ["uzun", "Uzundan kısaya"]], noM = o => { const m = /^m(\d+)-/.exec(o.id); return m ? Number(m[1]) : 0; };
/** "Son eklenen": telefonun verdiği dosya numarası büyüdükçe yenidir. */
const sirali = l => { const s = K.srl; if (s === "yeni" && l.length && noM(l[0])) return l.slice().sort((a, b) => noM(b) - noM(a)); if (s === "kisa" || s === "uzun") return l.slice().sort((a, b) => ((a.sure || 0) - (b.sure || 0)) * (s === "kisa" ? 1 : -1)); return l; };
EV.eylem.srl = () => pencere("srl", `<h2>Nasıl sıralansın?</h2><div class="grp">${SIRALA.filter(x => x[0] !== "yeni" || noM((M.l || [])[0] || { id: "" })).map(x => satir("srlsec", K.srl === x[0] ? "tamam" : "", x[1], "", `data-v="${x[0]}"`)).join("")}</div>`);
EV.eylem.srlsec = d => { K.srl = d.v; kaydet(); pencereKapat(); M.n = 120; listeCiz(); };

// ---- radyo ----------------------------------------------------------------------------------------------------------------------
const RTUR = [["", "Hepsi"], ["pop", "Pop", ["pop"]], ["turku", "Türkü", ["türk halk", "folk", "türkü"]], ["arabesk", "Arabesk", ["arabesk"]], ["sanat", "Sanat müziği", ["sanat", "turkish classical"]], ["haber", "Haber", ["news", "haber", "talk"]], ["rock", "Rock", ["rock"]], ["caz", "Caz", ["jazz"]], ["klasik", "Klasik", ["classical"]], ["slow", "Slow", ["slow"]], ["nostalji", "Nostalji", ["nostalji", "1980s", "1990s"]], ["dini", "Dini", ["ilahi", "islam"]]];
EV.eylem.rtur = d => { M.rt = d.v; M.ara = ""; const e = $("#f_ara"); if (e) e.value = ""; listele("radyo"); ciz(); };
const radyoEkP = (h, a, u) => pencere("radyoek", `<h2>Adresle radyo ekle</h2><p class="not">Listede yoksa radyonun yayın adresini yapıştır. Adres genellikle radyonun kendi sitesinde yazar. MP3 ve AAC yayınlar çalar, m3u8 ile biten adresler çalmaz.</p>${h ? `<p class="not uyari" role="alert">${kac(h)}</p>` : ""}<form id="g_radyoek">${alan("f_rad", "Radyonun adı", a || "", 'maxlength="60"')}${alan("f_rurl", "Yayın adresi", u || "", 'inputmode="url" autocapitalize="off" spellcheck="false" placeholder="https://"')}<button class="ana genis">Dinle ve favorilere ekle</button></form>`);
EV.eylem.radyoek = () => radyoEkP();
EV.gonder.g_radyoek = () => {
  const a = deger("f_rad").trim(), u = deger("f_rurl").trim(); let x = null; try { x = new URL(u); } catch (e) { /* aşağıda söylenir */ }
  if (!x || !/^https?:$/.test(x.protocol) || !/\.[a-z0-9-]{2,}$|^[\d.]+$/i.test(x.hostname)) { radyoEkP("Adres https:// ya da http:// ile başlamalı.", a, u); return; } if (/\.m3u8$/i.test(x.pathname)) { radyoEkP("Bu tür (m3u8) yayın desteklenmiyor.", a, u); return; }
  if (/\.(pls|m3u)$/i.test(x.pathname)) { radyoEkP("Bu bir çalma listesi dosyası. İçindeki http ile başlayan adresi yaz.", a, u); return; }
  const v = K.fav.find(o => o.url === x.href), o = v || { id: "r-" + idY() + idY(), tur: "radyo", ad: (a || x.hostname).slice(0, 80), url: x.href }; if (v) { if (a) v.ad = a.slice(0, 80); } else K.fav.unshift(o); kaydet(); pencereKapat(); cal([o], 0); serit(v ? "Bu radyo zaten favorilerinde" : "Favorilere eklendi. Çalmazsa adresi denetle");
};

// ---- hazır düzenler ---------------------------------------------------------------------------------------------------------------
const duzenDuz = l => dizi(l).filter(x => x && /^[a-z0-9]{4,24}$/.test(x.id) && yazi(x.ad)).map(x => { const s = {}; if (duzNesne(x.ses)) Object.keys(x.ses).forEach(k => { const v = x.ses[k]; if (typeof v === "number" && v >= 0 && v <= 1) s[k] = v; }); return { id: x.id, ad: x.ad.slice(0, 30), calan: Array.isArray(x.calan) ? x.calan.filter(yazi) : null, ses: s, ne: yazi(x.ne) ? x.ne : "", uyku: Number(x.uyku) || 0 }; }).slice(0, 20);
const duzenY = x => { const l = x.calan ? x.calan.filter(cihazU) : null; return [!l ? "Bütün cihazlar" : l.length ? veY(l.map(adC)) : "Cihazları artık grupta değil", (neler().find(n => n[0] === x.ne) || [])[1], x.uyku ? x.uyku + " dakika sonra susar" : ""].filter(Boolean).join(" · "); };
/** Sıra önemli: önce nerede, sonra ne, en son uyku; komutlar telefonda sırasız işlenebildiği için aralıklı gider. */
function duzenKur(x) {
  const l = x.calan ? x.calan.filter(cihazU) : null; if (l && !l.length) { serit("Bu düzendeki cihazlar artık grupta değil"); return; } const n = x.ne ? neler().find(y => y[0] === x.ne) : null, q = n ? n[2].slice(0, 500).map(kis) : [];
  Object.keys(x.ses).forEach(i => { const u = cihazU(i); if (u && (u.bagli || D.uzakAcik)) { u.ses = x.ses[i]; ses(i, { ses: x.ses[i] }); } }); komut("calan", { l, devam: !q.length && !!D.cal });
  if (q.length) setTimeout(() => komut("cal", { sira: q, no: 0 }), 450); if (x.uyku && (q.length || D.cal)) setTimeout(() => komut("uyku", { dk: x.uyku }), 1600); const k = (l || D.uyeler.map(u => u.id)).filter(i => !cihazU(i).bagli); setTimeout(oku, 700); serit(x.ad + (k.length ? ". Şu an bağlı değil: " + veY(k.map(adC)) : " kuruldu"));
}
const duzenH = () => `<h2 class="bs">Hazır düzenler</h2>${K.duzen.length ? `<div class="kart duzk"><div class="cumle">${K.duzen.map(x => `<button data-a="duzkur" data-v="${x.id}">${kac(x.ad)}</button>`).join("")}</div><button class="bag tek" data-a="sayfa" data-v="duzenler">Düzenle ya da yeni yap</button></div>` : `<div class="grp">${satir("sayfa", "ayar", "Hazır düzen yap", "Nerede, ne ve hangi seste çalacağını sakla, tek dokunuşla kur", 'data-v="duzenler"')}</div>`}`;
EV.sayfalar.duzenler = { ciz: () => `${ust("Hazır düzenler")}<p class="not">Bir düzen; hangi cihazların çalacağını, her birinin sesini, istersen ne çalacağını ve ne zaman susacağını hatırlar. Örneğin “Kahvaltı” ya da “Uyku”.</p>${K.duzen.length ? `<div class="grp">${K.duzen.map(x => `<div class="hz"><button class="og sar" data-a="duzkur" data-v="${x.id}"><b>${kac(x.ad)}</b><small>${kac(duzenY(x))}</small></button>${yuv("duzac", "kalem", x.ad + " düzenini değiştir", `data-v="${x.id}"`)}</div>`).join("")}</div>` : ""}<button class="ana genis" data-a="duzyeni">Şimdiki hâli sakla</button>` };
EV.sayfalar.duzen = { ciz: () => { const x = S.dz; if (!x) return ust("Düzen") + bos("ayar", "Bu düzen kapandı", "Geri dönüp yeniden aç."); const n = neler().filter(y => y[0] !== "sira"), b = Object.keys(x.ses).filter(cihazU);
  return `${ust(x.yeni ? "Yeni düzen" : "Düzeni değiştir", x.yeni ? "" : yuv("duzsil", "cop", "Bu düzeni sil"))}${alan("f_dzad", "Adı", x.ad, 'maxlength="30" placeholder="Örneğin: Kahvaltı"')}<h2 class="bs">Nerede çalsın?</h2>${cokSec("dzyer", [["hep", "Bütün cihazlar"]].concat(D.uyeler.map(u => [u.id, u.ad + (u.ben ? " (bu cihaz)" : "")])), x.calan || ["hep"])}
  ${b.length ? `<h2 class="bs">Sesleri</h2><div class="kart">${b.map(i => `<label class="kay3"><span>${kac(adC(i))}<output>%${Math.round(x.ses[i] * 100)}</output></span><input type="range" data-g="dzses" data-d="dzses" data-v="${i}" min="0" max="100" value="${Math.round(x.ses[i] * 100)}" style="--d:${Math.round(x.ses[i] * 100)}%"></label>`).join("")}</div>` : ""}
  <h2 class="bs">Ne çalsın?</h2>${cipler("dzne", [["", "Ne çalıyorsa o"]].concat(n.map(y => [y[0], y[1]])), x.ne)}${n.length ? "" : `<p class="not">Liste yaparsan ya da favori radyo eklersen burada seçebilirsin.</p>`}<div class="grp">${secim("a_dzuyku", "Kendiliğinden sussun", "", [[0, "Hayır"], [15, "15 dakika sonra"], [30, "30 dakika sonra"], [45, "45 dakika sonra"], [60, "1 saat sonra"], [90, "1,5 saat sonra"]], x.uyku)}</div><button class="ana genis" data-a="duzkaydet">Kaydet</button>`; }, kapandi() { S.dz = null; } };
const dzAd = () => { const e = $("#f_dzad"); if (e && S.dz) S.dz.ad = e.value.trim().slice(0, 30); };
Object.assign(EV.eylem, {
  duzkur: d => { const x = K.duzen.find(y => y.id === d.v); if (x) duzenKur(x); }, duzac: d => { const x = K.duzen.find(y => y.id === d.v); if (!x) return; const s = {}; D.uyeler.forEach(u => { s[u.id] = x.ses[u.id] == null ? sesD(u) / 100 : x.ses[u.id]; }); S.dz = Object.assign({}, x, { ses: s, calan: x.calan ? x.calan.slice() : null }); sayfaAc("duzen"); },
  duzyeni: () => { if (K.duzen.length >= 20) { serit("En çok 20 düzen saklanır. Birini sil."); return; } const s = {}; D.uyeler.forEach(u => { s[u.id] = sesD(u) / 100; }); S.dz = { id: idY(), yeni: true, ad: "", calan: D.calan ? D.calan.slice() : null, ses: s, ne: "", uyku: 0 }; sayfaAc("duzen"); },
  dzyer: d => { dzAd(); let l = (S.dz.calan || []).slice(); if (d.v === "hep") l = []; else degistir(l, d.v); S.dz.calan = l.length ? l : null; ciz(); }, dzne: d => { dzAd(); S.dz.ne = d.v; ciz(); },
  duzkaydet: () => { dzAd(); const x = S.dz; if (!x.ad) { serit("Düzene bir ad yaz"); const e = $("#f_dzad"); if (e) e.focus(); return; } const o = { id: x.id, ad: x.ad, calan: x.calan, ses: x.ses, ne: x.ne, uyku: x.uyku }, i = K.duzen.findIndex(y => y.id === x.id); if (i < 0) K.duzen.push(o); else K.duzen[i] = o; kaydet(); S.seritKal = true; sayfaGeri(); serit("Saklandı"); },
  duzsil: () => { const i = K.duzen.findIndex(y => y.id === S.dz.id); if (i < 0) return; const e = K.duzen.splice(i, 1)[0]; kaydet(); sayfaGeri(); serit("“" + e.ad + "” silindi", "Geri al", () => { K.duzen.splice(i, 0, e); kaydet(); ciz(); }); }
});
EV.girdi.dzses = x => { boya(x); if (S.dz) { S.dz.ses[x.dataset.v] = x.value / 100; const o = $("output", x.parentElement); if (o) o.textContent = "%" + x.value; } }; EV.girdi.f_dzad = dzAd; EV.degis.a_dzuyku = x => { S.dz.uyku = Number(x.value); };

// ---- birlikte çalmıyorsa -------------------------------------------------------------------------------------------------------------
const agTur = () => { const c = navigator.connection, t = c && c.type; return t === "wifi" || t === "ethernet" ? "wifi" : t === "cellular" ? "mobil" : navigator.onLine === false || t === "none" ? "yok" : ""; };
/** [durum, yazı, açıklama, [eylem, düğme]]; durum: iyi | kotu | bilgi */
function denetim() {
  const l = [], a = agTur(), o = D.uyeler.filter(u => !u.ben), b = o.filter(u => u.bagli), k = o.filter(u => !u.bagli); l.push(D.acik === false ? ["kotu", "Hoparlör kapalı", "Bu cihaz komut almıyor ve ötekiler onu görmüyor.", ["hizmet", "Aç"]] : ["iyi", "Hoparlör açık", ""]);
  l.push(a === "wifi" ? ["iyi", "Bu cihaz Wi-Fi'de", ""] : a === "mobil" ? ["kotu", "Bu cihaz mobil veride", "Birlikte çalmak için ötekilerle aynı Wi-Fi'ye bağla."] : a === "yok" ? ["kotu", "Bu cihazın ağ bağlantısı yok", "Wi-Fi'yi aç. İnternet olmasa da aynı modeme bağlı olmak yeter."] : ["bilgi", "Wi-Fi bağlantısı anlaşılamadı", "Bütün cihazların aynı Wi-Fi'de olduğuna bak."]);
  if (!o.length) l.push(["bilgi", "Henüz başka cihaz yok", "Öteki cihaza da Tatlı Hoparlör'ü kur, sonra kodla ekle.", ["cihazekle", "Cihaz ekle"]]); else if (!k.length) l.push(["iyi", o.length > 1 ? o.length + " cihaz da bağlı" : o[0].ad + " bağlı", ""]); else l.push([b.length ? "bilgi" : "kotu", "Bağlı değil: " + veY(k.map(u => u.ad)), D.uzakAcik ? "Aynı ağda değilse yalnız buluttaki şarkıları ve radyoyu çalar." : "Orada uygulamayı bir kez aç. Aynı Wi-Fi'de değilse Ayarlar'dan uzaktan çalmayı açabilirsin."]);
  if (eskiler().length) l.push(["bilgi", "Eski sürüm: " + veY(eskiler().map(u => u.ad)), "Müzik çalar; anons ve yavaş kısılma için orada da güncelle."]);
  const ss = D.uyeler.filter(u => u.bagli && (u.kapali || sesD(u) < 5)), dis = D.uyeler.filter(u => !calarMi(u)); if (D.sus) l.push(["kotu", "Bu cihaz susturulmuş", "", ["sesac", "Sesini aç"]]); if (ss.length) l.push(["kotu", "Sesi kapalı ya da çok kısık: " + veY(ss.map(u => u.ad)), "", ["sesdonanim", "Seslerini aç"]]); if (dis.length) l.push(["bilgi", "Çalmak için seçilmemiş: " + veY(dis.map(u => u.ad)), "", ["nhepsi", "Hepsinde çal"]]);
  D.uyeler.filter(u => u.bagli && u.durumu === "hata").forEach(u => l.push(["kotu", u.ad + " çalamıyor", hataY(u.hata)])); const ky = D.uyeler.filter(u => u.bagli && u.fark != null && Math.abs(u.fark) >= 10); if (D.cal && b.length) l.push(ky.length ? ["bilgi", "Yetişmeye çalışıyor: " + veY(ky.map(u => u.ad)), "Birkaç saniye bekle. Sürüyorsa Wi-Fi zayıf olabilir, modeme yaklaştır."] : ["iyi", "Zamanlar tutuyor", "Yine de yankı duyuyorsan hoparlörün gecikmesi farklıdır; Cihazlar sayfasında o cihazın ayarından düzelt."]); return l;
}
const denS = d => ({ iyi: "tamam", kotu: "kapat", bilgi: "bilgi" })[d];
const SSS = [
  ["Öteki cihaz listede çıkmıyor", "İki cihaz da aynı Wi-Fi adında olmalı. Misafir ağı ve bazı modemlerdeki “cihazları ayır” (AP isolation) ayarı cihazları birbirinden gizler. Telefondaki VPN'i kapatıp dene. Öteki cihazda “Cihaz ekle” sayfası açık ve kod görünür olmalı; kod 3 dakika sonra kapanır."],
  ["Bağlı görünüyor ama ses çıkmıyor", "Cihazın kendi ses tuşlarıyla medya sesini aç. Cihazlar sayfasında hoparlör simgesinin üstü çizili olmasın. Bluetooth kulaklığa bağlıysa ses oradan çıkar."],
  ["Ekran kapanınca susuyor", "Bazı telefonlar pil için uygulamayı durdurur. Ayarlar sayfasında “Ekran kapanınca kopuyorsa”ya dokunup kısıtlamasız yap. Bunu her cihazda bir kez yapmak gerekir."],
  ["Yankı var, biri geriden geliyor", "Bluetooth hoparlör ve televizyon sesi geciktirir. Cihazlar sayfasında o cihazın ayar düğmesine dokun, “Ayar sesi çal” ile tıklar tek ses olana dek gecikmeyi değiştir."],
  ["Radyo açılmıyor", "Bazı radyolar yayın adresini değiştirir ya da desteklenmeyen türde yayın yapar. Aynı radyonun listedeki başka bir kaydını ya da başka bir radyoyu dene."],
  ["Arabada kullanmak istiyorum", "Araba ekranı telefonun paylaştığı internete bağlıysa aynı ağda sayılır. Başka internetteyse Ayarlar'dan “Uzaktan da birlikte çalsın”ı iki cihazda da aç; o zaman yalnız buluttaki şarkılar ve radyo çalar."]
];
EV.sayfalar.yardim = { ciz: () => ikiS(ust("Birlikte çalmıyor mu?"), `<div class="kart denet">${denetim().map(x => `<div class="den ${x[0]}">${ik(denS(x[0]))}<span><b>${kac(x[1])}</b>${x[2] ? `<small>${kac(x[2])}</small>` : ""}</span>${x[3] ? `<button class="iki" data-a="${x[3][0]}">${kac(x[3][1])}</button>` : ""}</div>`).join("")}</div><div class="cift"><button class="iki" data-a="denyenile">${ik("yenile")}Yenile</button><button class="iki" data-a="denpaylas">${ik("paylas")}Sonucu paylaş</button></div>`, `<h2 class="bs ilk2">Sık takılınan yerler</h2>${SSS.map(x => `<details class="kart sss"><summary>${kac(x[0])}</summary><p class="not">${kac(x[1])}</p></details>`).join("")}`) };
Object.assign(EV.eylem, {
  denyenile: () => { oku(); ciz(); serit("Yenilendi"); }, sesdonanim: () => { D.uyeler.filter(u => u.bagli && (u.kapali || sesD(u) < 5)).forEach(u => { const j = { kapali: false }; if (sesD(u) < 5) { j.ses = .5; u.ses = .5; } u.kapali = false; ses(u.id, j); }); ciz(); setTimeout(oku, 400); serit("Sesleri açıldı"); },
  /** Paylaşılan yazıda cihaz adı ve şarkı adı yoktur. */
  denpaylas: () => { const ad = D.uyeler.map(u => u.ad).filter(Boolean).sort((a, b) => b.length - a.length); yerel("paylas", "Tatlı Hoparlör denetimi (" + (yerel("surum") || "") + ", arayüz " + ARAYUZ + ")\n" + denetim().map(x => ({ iyi: "✓ ", kotu: "✗ ", bilgi: "• " })[x[0]] + ad.reduce((m, a, i) => m.split(a).join("cihaz"), x[1])).join("\n") + "\nCihaz: " + D.uyeler.length + ", bağlı: " + bagliU().length); }
});
/** İlk kullanımda ne yapılacağı. */
const ilkH = () => D.uyeler.length < 2 ? `<div class="kart"><b>İki cihazda birlikte çalmak için</b><ol class="adim"><li>Öteki telefona ya da tablete de <b>Tatlı Hoparlör</b>'ü kur.</li><li>İkisini <b>aynı Wi-Fi</b>'ye bağla.</li><li>Burada <b>Cihaz ekle</b>'ye dokun, çıkan kodu öteki cihaza yaz.</li></ol><button class="iki genis" data-a="cihazekle">${ik("arti")}Cihaz ekle</button><p class="not">Tek cihazda da çalışır: şarkı, radyo, uyku ve uyanma saati.</p></div>` : "";
