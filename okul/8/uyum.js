"use strict";
/* Takıldığı yere göre çalışma: günlük konu kaydı, alıştırmanın kendini ayarlaması, "Sana göre" kartı, büyüklere haftalık özet, günün oyun önerisi.
   Kayıt K.bilgi.ders içinde: h {"2027-01-05": {"carpbol/kalan": [doğru, yanlış]}} (35 gün), s {"carpbol/kalan": art arda doğru}. Anahtar: matematikte konu/tür, hazır sorularda konu.
   Çocuğa sayı, puan, "zayıf" sözü gösterilmez; büyükler özeti yalnız nereye birlikte bakılacağını söyler. */
const HFGUN = 35, HFTOP = 3;
const hfAd = a => { const [i, t] = String(a).split("/"), k = konuBul(i); if (!k) return ""; if (k.s) return t ? "" : k.d + ": " + (k.d === "İngilizce" ? k.ad.split(": ")[0] : k.ad); const u = MATU[i].find(x => x[0] === t); return u ? u[1] : ""; };
function hfB() { const b = drB(); if (!duzNesne(b.h)) b.h = {}; if (!duzNesne(b.s)) b.s = {}; return b; }
/** Bir sorunun ilk cevabı. Ders oyunları da buraya yazar. */
function hfYaz(a, dogru) { if (!hfAd(a)) return; const b = hfB(), g = bugun(); if (!duzNesne(b.h[g])) b.h[g] = {}; const x = Array.isArray(b.h[g][a]) ? b.h[g][a] : [0, 0]; b.h[g][a] = [drSay(x[0]) + (dogru ? 1 : 0), drSay(x[1]) + (dogru ? 0 : 1)]; b.s[a] = dogru ? Math.min(9, drSay(b.s[a]) + 1) : 0; }
/** Son n günün toplamı: {anahtar: [doğru, yanlış]} */
function hfTopla(n) { const b = hfB(), bas = gunYaz(gunEkle(new Date(), 1 - n)), son = bugun(), t = {}; for (const g in b.h) if (g >= bas && g <= son && duzNesne(b.h[g])) for (const a in b.h[g]) { const x = b.h[g][a]; if (!Array.isArray(x) || !hfAd(a)) continue; const y = t[a] || (t[a] = [0, 0]); y[0] += drSay(x[0]); y[1] += drSay(x[1]); } return t; }
GTEMIZ.push(() => { if (!duzNesne(K.bilgi.ders) || K.bilgi.ders.h == null) return; const b = hfB(), es = gunYaz(gunEkle(new Date(), -HFGUN)); for (const g in b.h) if (!gunCoz(g) || g < es || !duzNesne(b.h[g])) delete b.h[g]; for (const a in b.s) if (!hfAd(a)) delete b.s[a]; });
/** Son 14 günde takıldıkları; art arda üç kez bildiği artık listede değildir. */
function hfTakil(n) { const t = hfTopla(n || 14), s = hfB().s; return Object.keys(t).filter(a => t[a][1] >= 2 && t[a][1] / (t[a][0] + t[a][1]) >= .34 && drSay(s[a]) < 3).sort((x, y) => t[y][1] - t[x][1] || t[x][0] - t[y][0]); }

// ---- alıştırma kendini ayarlar ----
/** Yanlışta sıradaki soru aynı türün daha kolayı olur; üst üste üç doğruda kalanlar bir basamak zorlaşır. Tekrar soruları değişmez. */
function hfAyar(t, q, dogru) {
  if (t.tur !== "konu" || !MATU[q.i]) return; if (!duzNesne(t.sv)) t.sv = {}; const a = q.i + "/" + q.q, son = t.sv[a] || drSeviye(a);
  const sir = j => { for (; j < t.l.length; j++) if (!t.l[j].tekrar && !t.l[j].yine) return j; return -1; };
  if (!dogru) { t.ard = 0; t.sv[a] = Math.max(1, son - 1); const j = sir(t.no + 1); if (j < 0 || t.kol >= 3) return; const y = soruYap(q.i, q.q, t.sv[a]); if (y) { y.kolay = true; t.l[j] = y; t.kol = (t.kol || 0) + 1; } return; }
  t.ard = (t.ard || 0) + 1; if (t.ard < 3) return; t.ard = 0; for (let j = t.no + 1; j < t.l.length; j++) { const x = t.l[j]; if (x.tekrar || x.yine || x.kolay) continue; const b = x.i + "/" + x.q; t.sv[b] = Math.min(3, (t.sv[b] || drSeviye(b)) + 1); const y = soruYap(x.i, x.q, t.sv[b]); if (y) t.l[j] = y; }
}

// ---- çocuğa: "Biraz bunun üstünde duralım" ----
/** Takıldığı türe uygun oyun ve anlatım kartı */
const HFOY = { "carpbol/tablo": "carpim", "carpbol/es": "carpim", "carpbol/kat": "carptab", "carpbol/iki": "altalta", "carpbol/bol": "vagon", "carpbol/kalan": "vagon", "problem/paylas": "vagon", "topcik/topla": "altalta", "topcik/cikar": "altalta", "saat/oku": "saat", "saat/dijital": "vapur", "saat/sure": "vapur", "para/ustu": "bakkal", "para/topla": "bakkal", kesir: "kesirp", esanlam: "eszit", yazim: "dinleyaz", yer: "", ulkem: "haritabul", school: "ingkel", class: "ingkel", personal: "ingkel", family: "ingkel", farm: "ingkel", city: "ingkel" };
const HFKART = { "carpbol/kalan": 4, "carpbol/bol": 3, "carpbol/iki": 2, "carpbol/yuz": 1, "saat/dijital": 2, "saat/birim": 3 };
const hfOyun = a => { const id = HFOY[a] || HFOY[a.split("/")[0]]; return id && oyunBul(id) && acikMi(id) ? id : ""; };
function hfKart() {
  const l = hfTakil(); if (!l.length) return ""; const a = l[0], i = a.split("/")[0], o = hfOyun(a);
  return `<div class="kart hfk"><small>Sana göre</small><h2>${kac(hfAd(a))}</h2><p class="not">Bunun üstünde biraz duralım. Kolaydan başlıyoruz.</p><button class="ana genis" data-a="hfcalis">Birlikte çalışalım</button><div class="sira"><button class="iki" data-a="hfkart" data-v="${i}" data-n="${HFKART[a] || 0}">Kartına bak</button>${o ? `<button class="iki" data-a="oyunac" data-v="${o}">${kac(oyunBul(o).ad)}</button>` : ""}</div></div>`;
}
/** Takıldığı türden kolaydan zora dört soru, varsa ikinci konudan iki, en iyi bildiğinden iki. */
function hfSorular() {
  const l = hfTakil().slice(0, 2), t = hfTopla(14), r = [], ekle = (a, n, sv) => { const [i, q] = a.split("/"), v = r.map(x => x.i + x.q); for (let j = 0; j < n; j++) { const k = konuBul(i), ad = q || konudanSec(k, v); v.push(i + ad); const s = soruYap(i, ad, q ? Math.min(3, sv + (j > 1 ? 1 : 0)) : 0); if (s) r.push(s); } };
  if (!l.length) return r; ekle(l[0], 4, 1); const iyi = Object.keys(t).filter(a => !l.includes(a) && t[a][0] >= 2 && t[a][1] === 0).sort((x, y) => t[y][0] - t[x][0])[0]; if (iyi) ekle(iyi, 1, 1); if (l[1]) ekle(l[1], 2, 1); while (r.length < 6) ekle(l[0], 1, 2); return r;
}
Object.assign(EYLEM, {
  hfcalis: () => { if (drKapali()) return; const l = hfSorular(); if (!l.length) { serit("Şimdilik takıldığın bir yer yok"); ciz(); return; } turAc({ tur: "konu", ad: "Sana göre", konu: l[0].i, uyum: 1, l }); },
  hfkart: d => { drK(d.v); sayfaAc("drkonu", { id: d.v, n: Math.min(Number(d.n) || 0, konuBul(d.v).k.length - 1) }); }
});

// ---- büyüklere: bu hafta nerede takıldı ----
/** Evde, ders gibi olmadan yapılacak küçük iş */
const HFEV = { "carpbol/kalan": "14 fındığı 4 tabağa eşit paylaştırın, artanı birlikte sayın.", "carpbol/bol": "Bir avuç düğmeyi eşit gruplara ayırıp her grupta kaç tane olduğunu sorun.", "carpbol/tablo": "Takıldığı bir çarpımı seçip gün içinde iki üç kez sorun; hepsini birden değil.", "saat/sure": "Çizgi film başlarken ve biterken saate bakıp kaç dakika geçtiğini birlikte bulun.", "saat/oku": "Evdeki kollu saate bakıp sofraya oturduğunuz saati ona okutun.", "saat/dijital": "Aynı anı kollu saatten ve telefondan okuyup karşılaştırın.", "para/ustu": "Alışverişte para üstünü kasadan önce onun hesaplamasını isteyin.", "topcik/cikar": "Onluk bozmayı bir onluk demet çubuk ya da kürdanla gösterin.",
  sayilar: "Kapı numarası, sayfa numarası gibi üç basamaklı sayıları okutun; hangi rakam kaç eder, konuşun.", ritmik: "Merdiven çıkarken üçer, dörder, altışar sayın.", kesir: "Ekmeği ya da elmayı eş parçalara bölüp “dörtte biri hangisi?” diye sorun.", saat: "Gün içinde saati ona sorun.", olcme: "Masayı, kalemi, kapıyı metreyle birlikte ölçün.", para: "Bozuk paraları birlikte sayın.", topcik: "Bir fişteki iki fiyatı alt alta yazıp toplayın.", carpbol: "Yumurta kolisi, tabak dizisi gibi sıralı şeyleri çarpmayla sayın.", esitlik: "“7 artı kaç, 12 eder?” gibi boşluklu sorular sorun.", problem: "Soruyu kendi sözleriyle anlatmasını isteyin; hesabı sonra yapsın.", geometri: "Evde küp, silindir ve küreye benzeyen eşyalar arayın.", tablo: "Ailede en sevilen meyveyi sorup birlikte çetele tutun.",
  esanlam: "Yolda bir kelime söyleyin, eşini ya da zıddını bulsun.", yazim: "Alışveriş listesini ona yazdırın.", nokta: "Bir paragrafı noktalarda durarak sesli okuyun.", metin: "Okuduğu sayfayı size bir iki cümleyle anlatsın.", deyim: "Gün içinde bir deyim kullanıp ne demek istediğinizi sorun.", cumle: "Üç kelime verin, onlarla bir cümle kursun.", mecaz: "“Soğuk davrandı” gibi bir sözün gerçek anlamını konuşun.", mektup: "Bir akrabaya kısa bir not yazdırın.", bilim: "Merak ettiği bir şeyi seçip nasıl araştıracağını konuşun.", canli: "Bir bitkiyi ya da hayvanı birlikte birkaç gün gözleyin.", yer: "Yolda toplanan iki taşı karşılaştırın.", madde: "Evdeki eşyaları sert, yumuşak, esnek diye ayırın.", hareket: "Salıncakta itme ve çekmeyi konuşun.", elektrik: "Evde elektrikle çalışan aletleri sayın; prize dokunmadan.", toprak: "Saksıdaki toprağa birlikte bakın: içinde neler var?", yasam: "Çöpleri birlikte ayırın.", okulum: "Okulda bugün en çok neyi sevdiğini sorun.", guven: "Kaybolursa ne yapacağını kısaca konuşun.", aile: "Aile büyüklerinden bir anı dinleyin.", ulkem: "Haritada gördüğünüz bir şehri birlikte bulun.", doga: "Kısa bir yürüyüşte doğada ne değişmiş, bakın.", sanat: "Bir türküyü ya da resmi birlikte seçip konuşun." };
const hfEv = a => HFEV[a] || HFEV[a.split("/")[0]] || "Bu temadan üç kelime seçip resmini çizdirin, altına İngilizcesini yazsın.";
function haftaOzet() {
  const t = hfTopla(7), l = Object.keys(t), d = l.reduce((a, x) => a + t[x][0], 0), y = l.reduce((a, x) => a + t[x][1], 0), tk = hfTakil(7).slice(0, HFTOP), s = hfB().s, top = l.filter(a => t[a][1] >= 2 && drSay(s[a]) >= 3).slice(0, 3);
  if (!l.length) return `<div class="kart hafo"><h2>Bu hafta nerede takıldı?</h2><p class="not">Son 7 günde ders sorusu çözmedi. Günün Görevi’ni yapınca burada kısa bir özet çıkar.</p></div>`;
  const yan = drB().y.filter(x => duzNesne(x) && typeof x.s === "string" && x.g >= gunYaz(gunEkle(new Date(), -6)));
  return `<div class="kart hafo"><h2>Bu hafta nerede takıldı?</h2><p>Son 7 günde ${d + y} ders sorusu cevapladı, ${d} tanesini ilk seferde bildi.</p>${tk.length ? tk.map(a => { const o = yan.filter(x => x.i === a.split("/")[0] && (!a.includes("/") || x.q === a.split("/")[1])).pop(); return `<div class="hafs"><b>${kac(hfAd(a))}</b><small>${t[a][0] + t[a][1]} sorunun ${t[a][1]} tanesinde takıldı</small>${o ? `<p class="hafor">${kac(o.s)}<br>Cevabı: ${kac(o.v || "-")} · Doğrusu: ${kac(o.c || "")}</p>` : ""}<p>${kac(hfEv(a))}</p></div>`; }).join("") : `<p>${d + y < 8 ? "Bir şey söylemek için soru sayısı daha az." : "Belirgin bir takılma görünmüyor."}</p>`}${top.length ? `<p><b>Toparladığı:</b> ${top.map(a => kac(hfAd(a))).join(", ")}</p>` : ""}<p class="not">Uygulama takıldığı konuyu ona daha sık, daha kolayından başlayarak sorar. Bu bir not ya da ölçüm değildir.</p></div>`;
}

// ---- oyunlar sayfası: günün önerisi ----
/** Gün boyunca aynı kalır (K.bilgi.oneri {g, id, n}). Önce takıldığı konunun oyunu, sonra hiç oynamadığı ya da uzun süredir oynamadığı. */
function onSec() {
  const g = bugun(), e = K.bilgi.oneri, l = OYUNLAR.filter(o => acikMi(o.id)); if (duzNesne(e) && e.g === g && l.some(o => o.id === e.id)) return e; if (l.length < 2) return null;
  const son = {}; K.iz.forEach(x => { if (x && typeof x.ne === "string") son[x.ne] = x.g; }); const dun = duzNesne(e) ? e.id : "", gun = Math.round(gunCoz(g) / GUN), aday = f => l.filter(o => o.id !== dun && f(o));
  let id = gun % 2 ? hfTakil().map(hfOyun).find(x => x && x !== dun && OYUNLAR.some(o => o.id === x)) : "", n = id ? "t" : "";
  if (!id) { let a = aday(o => !son[o.id]); n = "y"; if (!a.length) { n = "u"; const s = aday(() => true).sort((x, y) => son[x.id] < son[y.id] ? -1 : 1); a = s.slice(0, 5); } id = a[gun * 7 % a.length].id; }
  return K.bilgi.oneri = { g, id, n };
}
function onKart() { const e = onSec(); if (!e) return ""; const o = oyunBul(e.id), oy = K.iz.some(x => x && x.g === e.g && x.ne === e.id); return `<div class="onw"><button class="onk" data-a="oyunac" data-v="${o.id}"><span class="onr" style="background:${o.renk}">${resim(o.resim)}</span><span><small>${oy ? "Bugün oynadın, eline sağlık" : "Bugünün önerisi"}</small><b>${kac(o.ad)}</b><i>${kac({ t: "Çalıştığın konuya iyi gelir", y: "Bunu daha denemedin", u: "Uzun zamandır oynamadın" }[e.n] || o.alt)}</i></span></button></div>`; }
