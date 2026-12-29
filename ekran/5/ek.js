"use strict";
/* Arayüz 3: ilk adımlar, yardım ve denetim, renk takımları, kutuda geri alma, hazır günler, tablet görünümü, günü izleme.
   ekler.js'ten sonra, uyg.js'ten önce yüklenir. */
/** Tablet yatayda iki sütun (sol sütun yerinde durur), telefonda alt alta. */
const ikiS = (bas, sol, sag) => `<div class="genisk">${bas}<div class="ikisut"><div class="solsut">${sol}</div><div>${sag}</div></div></div>`;
const genisS = m => `<div class="genisk">${m}</div>`;
/** Tablet yatay duruyorsa duvar kâğıdı önizlemesi de yatay istenir. */
const yatikMi = () => innerWidth > innerHeight && innerHeight >= 500;
const kutuDur = () => { const l = cozJ(yerel("kutuDurum"), []); return Array.isArray(l) ? l : []; };

// ---- ilk adımlar
function ilkKart(d) {
  if (K.ilk || S.dt !== "sahne") return ""; const s = K.duvar.sahne, l = [[!!d.secili, "Duvar kâğıdını kur", "Manzarayı seç, “Duvar kâğıdı yap”a dokun", "ilkkur"], [!!s.sehir, "Şehrini seç", "Gökyüzü şehrinin havasını göstersin", "ilksehir"], [kutuDur().length > 0, "Ana ekrana kutu koy", "Saat, takvim, not ya da geri sayım", "ilkkutu"]];
  if (l.every(x => x[0])) return ""; return `<div class="kart ilk"><h2>Başlarken</h2>${l.map(x => `<button class="sat" data-a="${x[3]}" ${x[0] ? "disabled" : ""}>${ik(x[0] ? "tamam" : "nokta")}<span><b>${x[1]}</b><small>${x[0] ? "Tamam" : x[2]}</small></span></button>`).join("")}<button class="bag tek" data-a="ilkkapat">Bunları gösterme</button></div>`;
}

// ---- yardım: telefonun şu anki durumu ve sık takılınanlar
function denetle() {
  const d = durum(), k = K.duvar, n = kutuDur().length, l = [];
  l.push(d.secili ? ["iyi", "Duvar kâğıdın Tatlı Ekran", d.secili === "video" ? "Video oynuyor" : "Çizim gösteriliyor"] : ["sor", "Duvar kâğıdı kurulu değil", "Duvar sekmesinde “Duvar kâğıdı yap”a dokun, açılan ekranda onayla."]);
  if (d.secili) l.push(d.hareket === false ? ["sor", "Hareket şu an durdu", "Telefonun pil tasarrufu açık ya da pil sınırın altında. Şarja takınca sürer."] : ["iyi", "Hareket açık", ""]);
  if (k.tur === "sahne" && k.sahne.hava === "oto") l.push(!k.sahne.sehir ? ["sor", "Şehir seçilmedi", "Hava açık gösterilir. Duvar sekmesinden şehrini seç."] : d.hava ? ["iyi", k.sahne.sehir + " havası geliyor", d.hava + " · " + saatYaz(d.havaZ)] : ["sor", "Hava alınamadı", "İnternet yoksa açık hava gösterilir, bağlantı gelince yenilenir."]);
  l.push(n ? ["iyi", "Ana ekranda " + n + " kutu var", ""] : ["sor", "Ana ekranda kutu yok", K.kutu.length ? "Kutuyu açıp “Ana ekrana ekle”ye dokun." : "Kutular sekmesinde bir kutu yap."]); return l;
}
const SSS = [
  ["“Ana ekrana ekle” bir şey yapmıyor", "Ana ekranda boş bir yere basılı tut, “Widget'lar”ı aç, Tatlı Ekran'ı bul ve kutuyu sürükle. Xiaomi, Redmi ve POCO'da önce telefonun Ayarlar'ında bu uygulamanın izinlerinden “Ana ekran kısayolları”nı aç. Ana ekran düzeni kilitliyse kilidi kaldır."],
  ["Kutu ekledim, ana ekranda göremiyorum", "Kutu genellikle ilk boş yere konur; öteki sayfalara bak. Sayfalar doluysa telefon eklemez."],
  ["Kutu eski bilgiyi gösteriyor", "Pil kutusu yaklaşık 15 dakikada bir, takvim ve geri sayım gece yarısı yenilenir. Hiç yenilenmiyorsa telefonun pil ayarında bu uygulamaya “Kısıtlama yok” ver."],
  ["Duvar kâğıdı değişmedi", "Açılan ekranda “Duvar kâğıdını ayarla”ya, sonra “Ana ekran”a dokunman gerekir. Telefonun teması duvar kâğıdını geri alıyorsa temayı değiştirdikten sonra yeniden kur."],
  ["Kilit ekranında görünmüyor", "Bazı telefonlar hareketli duvar kâğıdını yalnız ana ekranda gösterir. Bunu değiştiren bir ayar yoktur."],
  ["Duvar kâğıdı hareket etmiyor", "Pil tasarrufu açıkken durur. “Pil ve hareket” sayfasından sınırı değiştirebilirsin."],
  ["Kutunun boyunu değiştirmek istiyorum", "Ana ekranda kutuya basılı tut, bırak, kenarındaki noktalardan çek. Bazı ana ekranlar boy değiştirmeye izin vermez."]
];
const yardimS = () => ikiS(ust("Yardım"), `<div class="kart denet">${denetle().map(x => `<div class="den ${x[0]}">${ik(x[0] === "iyi" ? "tamam" : "bilgi")}<span><b>${kac(x[1])}</b>${x[2] ? `<small>${kac(x[2])}</small>` : ""}</span></div>`).join("")}</div>`, `<h2 class="bs ilk2">Sık takılınan yerler</h2><div class="kart sss">${SSS.map(x => `<details><summary>${x[0]}</summary><p>${x[1]}</p></details>`).join("")}</div>`);

// ---- renk takımları: tek dokunuşla uyumlu dört renk [ad, yazı, vurgu, zemin, ikinci zemin, uyduğu manzaralar]
const RENKT = [
  ["Gece mavisi", "#FFFFFF", "#F2B035", "#243B55", "#5B4B8A", "dag gecesehir uzay"], ["Deniz", "#FFFFFF", "#FFD98A", "#0E6E8C", "#2BB3A3", "deniz sahil akvaryum"], ["Orman", "#FFFFFF", "#CFE8B8", "#1D3B2A", "#4C7A55", "orman kir"], ["Gün batımı", "#FFFFFF", "#FFE0A8", "#7A2E4E", "#E5733D", "gunbatimi balon guz"],
  ["Kuzey ışığı", "#FFFFFF", "#8CF0C8", "#0F2A3D", "#2A5C6E", "kutup"], ["Neon", "#FFFFFF", "#35D6F0", "#1A0838", "#8A2C8C", "retro"], ["Bahar", "#5A3A4A", "#C2436B", "#FFE9EF", "#F6D3DC", "bahar"], ["Kar", "#1F2F44", "#1F6FB2", "#F4F8FC", "#CFDDEA", "kis"],
  ["Kâğıt", "#1F2A37", "#8A5A3C", "#F3EFE4", "#E0D4BC", "ebru"], ["Şehir", "#FFFFFF", "#FFC978", "#2B3440", "#5D6B7A", "sehir geometrik"], ["Siyah", "#FFFFFF", "#F08A5D", "#000000", "#2B2B2B", ""], ["Kiraz", "#FFFFFF", "#FFD1DC", "#8C1F3B", "#C2436B", ""]
];
const renkA = ["yazi", "vurgu", "z1", "z2"], rtAyni = (k, t) => renkA.every((a, i) => k[a] === t[i + 1]);
const rtUygun = () => K.duvar.tur === "sahne" ? RENKT.findIndex(t => t[5].split(" ").includes(K.duvar.sahne.manzara)) : -1;
function rtS(k) {
  if (k.t === "foto") return ""; const u = rtUygun(), l = RENKT.map((t, i) => i).sort((a, b) => (b === u) - (a === u));
  return `<h2 class="bs">Renk takımı</h2><div class="rts">${l.map(i => { const t = RENKT[i], s = rtAyni(k, t); return `<button data-a="rtsec" data-n="${k.i}" data-v="${i}" class="${s ? "sec" : ""}" aria-pressed="${s}"><i style="background:linear-gradient(135deg,${t[3]} 50%,${t[4]} 50%)"><b style="color:${t[1]}">A</b><u style="background:${t[2]}"></u></i><span>${i === u ? "Manzarana uyan" : t[0]}</span></button>`; }).join("")}</div>${K.kutu.length > 1 ? `<button class="iki genis" data-a="rthepsi" data-v="${k.i}">Bu renkleri bütün kutulara ver</button>` : ""}`;
}
/** Kutuların önceki hâlini saklar, işi yapar, "Geri al" şeridi çıkarır. */
function kutuIs(is, soz) { const e = JSON.stringify(K.kutu); is(); kutuDeg(); ciz(); serit(soz, "Geri al", () => { K.kutu = JSON.parse(e); kutuDeg(); ciz(); }); }
/** Silinen kutunun fotoğrafları, geri alınabilsin diye uygulama kapanana dek saklanır. */
const cop = () => S.cop || [];

// ---- hazır günler: tarihi hiç değişmeyenler her yıl, anneler ve babalar günü sıradaki tarihle
const iki2 = n => (n < 10 ? "0" : "") + n;
/** Ayın n'inci pazarı; geçtiyse gelecek yılınki. */
function pazar(ay, n, s) { s = s || new Date(); const b = y => { const g = new Date(y, ay - 1, 1).getDay(), d = 1 + (7 - g) % 7 + (n - 1) * 7; return y + "-" + iki2(ay) + "-" + iki2(d); }, bu = b(s.getFullYear()), simdi = s.getFullYear() + "-" + iki2(s.getMonth() + 1) + "-" + iki2(s.getDate()); return bu >= simdi ? bu : b(s.getFullYear() + 1); }
const GUNLER = [["Yılbaşı", "01-01"], ["23 Nisan", "04-23"], ["19 Mayıs", "05-19"], ["30 Ağustos", "08-30"], ["29 Ekim", "10-29"], ["Anneler Günü", () => pazar(5, 2)], ["Babalar Günü", () => pazar(6, 3)], ["Sevgililer Günü", "02-14"], ["Öğretmenler Günü", "11-24"]];
/** Sabit günün sıradaki tarihi: her yıl yinelendiği için bu yılki yeter. */
const gunBul = i => { const g = GUNLER[i][1]; return typeof g === "function" ? { ad: GUNLER[i][0], gun: g(), heryil: false } : { ad: GUNLER[i][0], gun: new Date().getFullYear() + "-" + g, heryil: true }; };
const gunlerS = k => cipler("gunsec", GUNLER.map((g, i) => [i, g[0]]), -1, true).replace(/data-v/g, `data-n="${k.i}" data-v`).replace(/ aria-pressed="false"/g, "");

// ---- kutu listesi: ana ekrandakiler önce, çoksa türe göre süzme
function kutuListe(l) {
  const say = i => l.filter(x => x.d === i).length, tur = Object.keys(TUR).filter(t => K.kutu.some(k => k.t === t)), suz = K.kutu.length > 6 && tur.length > 1; if (!tur.includes(S.ks)) S.ks = "";
  const g = K.kutu.filter(k => !suz || !S.ks || k.t === S.ks).map((k, n) => [k, n]).sort((a, b) => !!say(b[0].i) - !!say(a[0].i) || a[1] - b[1]).map(x => x[0]);
  return (suz ? cipler("ksuz", [["", "Hepsi"]].concat(tur.map(t => [t, TUR[t]])), S.ks, true) : "") + `<div class="kliste">${g.map(k => kartR("kac", k, kutuAd(k), say(k.i) ? "Ana ekranda" + (say(k.i) > 1 ? " " + say(k.i) + " tane" : "") : "Ana ekranda değil", `data-v="${k.i}"`)).join("")}</div>`;
}
/** Kutu önizlemesinin arkası: manzaran ya da düz geçiş. */
const vitrinA = () => S.dt === "video" ? "" : `<img class="vark" data-u="veri/duvar?g=360&y=720&dk=-1&s=${S.sur || 0}&d=${encodeURIComponent(JSON.stringify(K.duvar))}" alt="" hidden>`;

// ---- günü izle: önizlemede 24 saati hızla geçirir
let gunZ = 0;
function gunDur() { clearInterval(gunZ); gunZ = 0; const b = $("#gunb"); if (b) b.lastChild.textContent = "Günü izle"; }
function gunIzle() {
  if (gunZ) { gunDur(); return; } let n = 0; S.dk = 0; const adim = () => { const e = $("#d_dk"); if (!e || n > 48 || document.hidden) { gunDur(); if (e) { S.dk = null; e.value = simdiDk(); $("#d_dk_o").textContent = dkYaz(simdiDk()); onizle(); } return; } S.dk = Math.min(1430, n++ * 30); e.value = S.dk; $("#d_dk_o").textContent = dkYaz(S.dk); onizle(); };
  gunZ = setInterval(adim, 300); adim(); $("#gunb").lastChild.textContent = "Durdur";
}

Object.assign(EK_EYLEM, {
  ilkkapat: () => { K.ilk = true; kaydet(); ciz(); serit("Yardım sayfası Daha sekmesinde durur"); }, ilkkur: () => EK_EYLEM.ilkgit(".dkurb"), ilksehir: () => { EK_EYLEM.ilkgit("#d_il"); const e = $("#d_il"); if (e) e.focus(); }, ilkkutu: () => sekmeAc("kutu"),
  ilkgit: s => { const e = $(s); if (e) e.scrollIntoView({ block: "center", behavior: "smooth" }); },
  havayeni: () => { S.havaB = true; yerel("havaBak"); clearTimeout(S.havaT); S.havaT = setTimeout(() => window.havaGeldi(false), 25000); ciz(); },
  rtsec: d => { const t = RENKT[d.v]; kutuIs(() => { const k = kutu(d.n); renkA.forEach((a, i) => { k[a] = t[i + 1]; }); }, t[0] + " renkleri verildi"); },
  rthepsi: d => sor("Bütün kutular bu renklere geçsin mi?", "Geçsin", () => kutuIs(() => { const k = kutu(d.v); for (const x of K.kutu) if (x.t !== "foto") for (const a of renkA) x[a] = k[a]; }, "Bütün kutular değişti"), "Fotoğraf kutuları değişmez. Ana ekrandaki kutuların da rengi değişir."),
  gunsec: d => { const k = kutu(d.n), g = gunBul(d.v); if (k.t === "liste") { if (k.liste.length >= 10) { serit("En çok 10 gün eklenir"); return; } if (k.liste.some(o => o.ad === g.ad)) { serit(g.ad + " zaten listede"); return; } kutuIs(() => k.liste.push(g), g.ad + " eklendi"); } else kutuIs(() => { k.baslik = g.ad; k.gun = g.gun; k.heryil = g.heryil; }, g.ad + " seçildi"); },
  ksuz: d => { S.ks = d.v; ciz(); }, gunizle: gunIzle,
  lsil: d => kutuIs(() => { kutu(d.v).liste.splice(Number(d.n), 1); }, "Gün çıkarıldı")
});
/** Tablet çevrilince önizleme yeni yöne uyar. */
let yatikS = yatikMi(); window.addEventListener("resize", () => { const y = yatikMi(); if (y === yatikS) return; yatikS = y; if (S.sekme === "duvar" && !S.yol.length && !S.pencere && !yaziyor()) ciz(); });

// ---- arayüz 4: tasarımın tamamını geri alma ve yaklaşan günler
const tasarimAnlik = () => JSON.stringify([K.duvar, K.kutu, S.dt]);
function tasarimGeri(e) { const v = JSON.parse(e); K.duvar = v[0]; K.kutu = v[1]; S.dt = v[2]; S.sur = (S.sur || 0) + 1; duvarDeg(); kutuDeg(); ciz(); }
function tasarimIs(is, soz) { const e = tasarimAnlik(); is(); S.sur = (S.sur || 0) + 1; duvarDeg(); ciz(); serit(soz, "Geri al", () => tasarimGeri(e)); }
/** Geri sayım ve liste kutularındaki günler: [ad, kalan, kutu, tarih]; yakın olan önce, geçenler sonda, aynı ad ve gün bir kez. */
function gunTopla() {
  const v = new Set(), l = []; for (const k of K.kutu) for (const o of k.t === "geri" ? [{ ad: k.baslik || kutuAd(k), gun: k.gun, heryil: k.heryil }] : k.t === "liste" ? k.liste : []) { const n = kalan(o.gun, o.heryil), a = o.ad.trim() || "Adsız gün", s = a + "|" + n; if (n == null || v.has(s)) continue; v.add(s); l.push([a, n, k.i]); }
  return l.sort((a, b) => (a[1] < 0) - (b[1] < 0) || (a[1] < 0 ? b[1] - a[1] : a[1] - b[1]) || a[0].localeCompare(b[0], "tr"));
}
const gunK = n => n === 0 ? "Bugün" : n === 1 ? "Yarın" : n > 0 ? n.toLocaleString("tr") + " gün" : (-n).toLocaleString("tr") + " gün önce";
const gunT = n => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).toLocaleDateString("tr", { day: "numeric", month: "long", year: "numeric", weekday: "long" }); };
function gunlerSy() {
  const l = gunTopla(); return ust("Yaklaşan günler") + (l.length ? `<div class="grp">${l.map(x => `<button class="sat gnl" data-a="kac" data-v="${x[2]}"><span><b>${kac(x[0])}</b><small>${gunT(x[1])}</small></span><i>${gunK(x[1])}</i></button>`).join("")}</div>${l.some(x => x[1] >= 0) ? '<button class="iki genis" data-a="gunpaylas">Listeyi paylaş</button>' : ""}<button class="iki genis" data-a="gunyeni">Yeni geri sayım</button><p class="not">Günler, geri sayım kutularından gelir. Dokununca kutusu açılır.</p>` : bos("takvim", "Henüz gün yok", "Doğum günü, tatil ya da sınav için geri sayım kutusu yap; hepsi burada sıralanır.", '<button class="ana" data-a="gunyeni">Geri sayım yap</button>'));
}
Object.assign(EK_EYLEM, {
  gunyeni: () => { if (K.kutu.length >= 40) { serit("En çok 40 kutu tasarlanır. Birini sil."); return; } sayfaAc("kutu", { i: kutuEkle(HAZIR.geri[0], "geri").i }); },
  gunpaylas: () => { const m = gunTopla().filter(x => x[1] >= 0).slice(0, 30).map(x => x[0] + ": " + (x[1] === 0 ? "bugün" : x[1] === 1 ? "yarın" : gunK(x[1]) + " kaldı")).join("\n"); yerel("paylas", m); }
});
/** Şu ankinden başka bir manzara seçer ve şeritte gösterir. */
EK_EYLEM.rastgele = () => { const l = MANZARA.filter(m => m[0] !== K.duvar.sahne.manzara), m = l[Math.floor(Math.random() * l.length)]; tasarimIs(() => { K.duvar.sahne.manzara = m[0]; }, m[1] + " seçildi"); const s = $("#mser .sec"); if (s) $("#mser").scrollLeft = s.offsetLeft - 40; };
