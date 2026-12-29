"use strict";
/* Tatlı Podcast — arayüz 9 ekleri: vakte göre bölüm, biteceği saat, konudan konuya atlama, sayfalarda arama, grup düzenleme, indirilenlerin yeri,
   bütün notları paylaşma, takip temizliği, rastgele bölüm, geri almalar. uyg.js'ten önce yüklenir; oradaki adları ancak çağrılınca kullanır. */

const YENILIK9 = ["“Vaktim var”: Dinle sayfasında kaç dakikan olduğunu seç, o süreye sığan bölümleri göstereyim.", "Çalarken ve sırada saat kaçta biteceği yazar.", "Konuları olan bölümlerde önceki ve sonraki konuya tek dokunuşla atla.", "Takip, Kaydettiklerin ve Geçmiş sayfalarında arama kutusu var.", "Gruplarını yeniden adlandırabilir, birden çok podcast'i tek seferde ekleyebilirsin (Takip › üç nokta › Gruplar).", "İndirilenleri büyüklüğe ya da tarihe göre dizebilir, hangi podcast ne kadar yer tutuyor görebilirsin.", "Uzun süredir bölüm çıkarmayan podcast'leri topluca takipten çıkarabilirsin.", "Bütün yer imlerini ve notlarını tek yazı olarak paylaşabilirsin.", "Sıradan, kayıtlardan ya da indirilenlerden yanlışlıkla çıkardığın bölümü geri alabilirsin."];

// ---- vaktim var: süreye sığan bölümler -----------------------------------------------------------------------------
const VAKIT = [10, 20, 30, 45, 60, 90], gercekHiz = b => cvAcik(b.pod) ? 1 : hizi(b) || 1;
/** Bölümün kalanı, seçili hızla kaç saniye sürer; süresi bilinmiyorsa 0. */
const kalanS = b => sureS(b) ? Math.max(0, sureS(b) - konumMs(b) / 1000) / gercekHiz(b) : 0;
/** Yarım kalanlar, inenler, kaydedilenler, sıradakiler ve takip edilenlerin son bölümleri; her bölüm bir kez, dinlenenler ve çalan dışarıda. */
function vakitAday() {
  const v = new Set([S.d.id]), l = [], al = b => { if (b && b.id && !v.has(b.id) && !bitti(b) && kalanS(b) >= 60) { v.add(b.id); l.push(b); } }, agsiz = navigator.onLine === false;
  if (!agsiz) for (const b of cozJ(yerel("gecmis"), [])) if (b && b.id && KON[b.id] && yarimMi(b)) al(b);
  for (const x of S.indir) if (x.durum === "tamam") al(x.b); if (agsiz) return l;
  for (const b of Q.liste.slice(1).concat(K.kayitli)) al(b); for (const t of K.takip) for (const b of sonlar(t)) al(b); return l;
}
/** Süreye sığanlar: önce yarım kalanlar, sonra süreyi en çok dolduranlar. */
const vakitSec = (l, dk) => l.filter(b => kalanS(b) <= dk * 60 + 30).sort((a, b) => yarimMi(b) - yarimMi(a) || kalanS(b) - kalanS(a) || b.t - a.t);
/** Süreyi birkaç bölümle doldurur (en çok 10). */
function vakitDoldur(l, dk) { let k = dk * 60 + 30; const y = []; for (const b of l) if (y.length < 10 && kalanS(b) <= k) { y.push(b); k -= kalanS(b); } return y; }
function vakitAc() {
  const dk = S.vakit || 30, l = vakitSec(vakitAday(), dk), d = vakitDoldur(l, dk); S.vakitL = d;
  pencere("vakit", `<h2>Ne kadar vaktin var?</h2><div class="cip">${VAKIT.map(x => `<button data-a="vakitdk" data-d="${x}"${x === dk ? ' class="sec" aria-pressed="true"' : ""}>${x === 60 ? "1 saat" : x === 90 ? "1,5 saat" : x + " dk"}</button>`).join("")}</div>
    ${navigator.onLine === false ? "<p>İnternet yok; yalnız indirdiklerin arasından seçtim.</p>" : ""}${l.length ? `${d.length > 1 ? `<button class="iki" data-a="vakitdoldur">${d.length} bölümle doldur (${sureYaz(d.reduce((t, b) => t + kalanS(b), 0))})</button>` : ""}${l.slice(0, 12).map(b => { BM.set(b.id, b); return `<button class="ps" data-a="vakitcal" data-id="${b.id}">${kp(b.kapak, b.podAd, 120)}<span><b>${e(b.ad)}</b><small>${e(b.podAd)} · ${sureYaz(kalanS(b))}${yarimMi(b) ? " kaldı" : ""}${inen(b.id) && inen(b.id).durum === "tamam" ? " · indirildi" : ""}</small></span></button>`; }).join("")}` : "<p>Bu süreye sığan, dinlemediğin bölüm bulunamadı. Daha uzun bir süre seç. Süresi yazmayan bölümler sayılmaz.</p>"}`);
}
const vakitDug = () => K.takip.length || S.indir.length ? `<div class="cip"><button data-a="vakit">Vaktim var, ne dinlesem?</button></div>` : "";

// ---- biteceği saat -----------------------------------------------------------------------------------------------------
const saatKac = ms => { const t = new Date(ms); return String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0"); };
const biterYaz = (k, top) => top > k && caliyor() ? "Biter " + saatKac(Date.now() + (top - k) / (S.d.hiz || 1)) : "";
/** Sıranın tamamı şimdi çalarsa ne zaman biter; süresi yazmayan varsa boş. */
function siraBiter() { const l = Q.liste; if (l.length < 2 || l.some(b => !sureS(b))) return ""; return "Hepsi " + saatKac(Date.now() + l.reduce((t, b) => t + kalanS(b), 0) * 1000) + " gibi biter"; }

// ---- konudan konuya --------------------------------------------------------------------------------------------------------
/** yon -1: konunun başı (başındaysa önceki konu), 1: sonraki konu. */
function konuAtla(yon) {
  const l = S.konu || [], sn = simdiki() / 1000; if (!l.length) return; let i = 0; l.forEach((x, n) => { if (sn >= x.t) i = n; });
  const h = yon > 0 ? l[i + 1] : sn - l[i].t > 5 || !i ? l[i] : l[i - 1]; if (!h) { serit("Bu son konu"); return; } A.an({ t: h.t }); serit(h.ad);
}

// ---- sayfalarda arama --------------------------------------------------------------------------------------------------------
const araKutu = (id, yer, v) => `<div class="ara sar">${ik("ara")}<input id="${id}" type="search" autocomplete="off" placeholder="${yer}" value="${e(v || "")}" aria-label="${yer}"></div>`;
const uyarMi = (q, ...m) => { const s = sade(q || "").split(/\s+/).filter(Boolean), y = sade(m.join(" ")); return s.every(x => y.includes(x)); };
document.addEventListener("input", v => {
  const t = v.target; if (t.id !== "f_sayfa" && t.id !== "f_tara") return; const g = gorunen(); if (t.id === "f_tara") S.takAra = t.value; else if (g) g.ara = t.value;
  clearTimeout(S.sayZ); S.sayZ = setTimeout(() => { if (gorunen() === g && !S.pencere) ciz(); }, 200);
});

// ---- gruplar ---------------------------------------------------------------------------------------------------------------------
function grupListe() { const l = gruplar(); pencere("gruplar", `<h2>Gruplar</h2>${l.length ? "" : "<p>Podcast'lerini ayır: Araba, Sabah, Tarih… Grubu Dinle ve Takip sayfasının üstünden seçersin.</p>"}${l.map(g => `<button class="sat" data-a="grupduz" data-g="${e(g)}"><span><b>${e(g)}</b><small>${K.takip.filter(t => t.grup === g).length} podcast</small></span></button>`).join("")}<button class="ana" data-a="grupduz" data-g="">Yeni grup</button>`); }
function grupDuzen(g) {
  S.grupE = g; const l = K.takip.slice().sort((a, b) => (b.grup === g && !!g) - (a.grup === g && !!g) || a.ad.localeCompare(b.ad, "tr")); S.grupT = l.map(t => t.id);
  pencere("grupduz", `<h2>${g ? "Grubu düzenle" : "Yeni grup"}</h2><input id="f_gad" class="yz" maxlength="30" autocomplete="off" placeholder="Araba, Sabah, Tarih…" aria-label="Grup adı" value="${e(g)}"><p>Bir podcast tek grupta olabilir.</p>${l.map((t, i) => anahtar("f_gt" + i, e(t.ad), t.grup && t.grup !== g ? "Şu an: " + e(t.grup) : "", !!g && t.grup === g)).join("")}<button class="ana" data-a="grupkay">Kaydet</button>${g ? '<button class="iki" data-a="grupsil">Grubu sil</button>' : ""}`);
}
/** Grup değişikliğini uygular, geri alınabilir. */
function grupUygula(f, soz) {
  const eski = K.takip.map(t => [t.id, t.grup]), son = () => { kaydet(); ciz(); if (S.pencere === "gruplar") grupListe(); }; f(); son();
  serit(soz, "Geri al", () => { for (const x of eski) { const t = takip(x[0]); if (t) { if (x[1]) t.grup = x[1]; else delete t.grup; } } son(); });
}
function grupKaydet() {
  const ad = $("#f_gad").value.replace(/\s+/g, " ").trim().slice(0, 30), g = S.grupE, sec = new Set(S.grupT.filter((id, i) => $("#f_gt" + i).checked));
  if (!ad) { serit("Gruba bir ad yaz"); return; } if (!sec.size) { serit("En az bir podcast seç"); return; } if (ad !== g && gruplar().some(x => x !== g && sade(x) === sade(ad))) { serit("Bu adda bir grup zaten var"); return; }
  if (g && S.grup === g) S.grup = ad; grupListe(); grupUygula(() => { for (const t of K.takip) if (sec.has(t.id)) t.grup = ad; else if (g && t.grup === g) delete t.grup; }, g ? "Grup kaydedildi" : ad + " grubu eklendi"); grupListe();
}

// ---- indirilenler: sıra ve yer ---------------------------------------------------------------------------------------------------------
const INSIRA = [["", "Son inen önce"], ["eski", "Eski bölüm önce"], ["buyuk", "Büyük dosya önce"], ["pod", "Podcast'e göre"]];
const inDiz = l => { const f = { eski: (a, b) => a.b.t - b.b.t, buyuk: (a, b) => (b.boyut || 0) - (a.boyut || 0), pod: (a, b) => String(a.b.podAd).localeCompare(String(b.b.podAd), "tr") || b.b.t - a.b.t }[S.inSira]; return f ? l.slice().sort(f) : l; };
function inYer() {
  const m = new Map(); for (const x of S.indir) if (x.b && x.durum === "tamam") { const y = m.get(x.b.pod) || { b: x.b, n: 0, t: 0, d: 0 }; y.n++; y.t += x.boyut || 0; if (bitti(x.b)) y.d++; m.set(x.b.pod, y); }
  return Array.from(m.values()).sort((a, b) => b.t - a.t);
}
function inYerAc() {
  const l = inYer(), en = l.length ? l[0].t || 1 : 1;
  pencere("inyer", `<h2>Ne kadar yer tutuyor?</h2>${l.length ? l.map(y => `<div class="iy"><div><b>${e(y.b.podAd)}</b><small>${y.n} bölüm, ${mb(y.t)}${y.d ? ` · ${y.d} tanesi dinlendi` : ""}</small><span><i style="width:${Math.max(2, Math.round(100 * y.t / en))}%"></i></span></div><button class="yu" data-a="inpodsor" data-p="${y.b.pod}" aria-label="${e(y.b.podAd)} indirilenlerini sil">${ik("carpi")}</button></div>`).join("") : "<p>İnmiş bölüm yok.</p>"}`);
}

// ---- notlar, temizlik, rastgele -----------------------------------------------------------------------------------------------------------
/** Bütün yer imleri, bölüm bölüm. */
function tumNotlar() {
  const m = new Map(); for (const x of K.im) { if (!m.has(x.b.id)) m.set(x.b.id, []); m.get(x.b.id).push(x); }
  return Array.from(m.values()).map(l => l[0].b.podAd + "\n" + l[0].b.ad + "\n" + l.slice().sort((a, b) => a.t - b.t).map(x => saat(x.t) + "  " + (x.n || "(notsuz)")).join("\n")).join("\n\n");
}
const SESSIZ_GUN = 180;
/** Altı aydır bölüm çıkarmayanlar; bölüm listesi hiç gelmemiş olanlar bilinmediği için sayılmaz. */
const sessizler = () => K.takip.map(t => ({ t, z: sonlar(t).reduce((m, b) => Math.max(m, b.t || 0), 0) })).filter(x => x.z > 0 && Date.now() - x.z > SESSIZ_GUN * GUN).sort((a, b) => a.z - b.z);
function temizlikAc() {
  const l = sessizler(); S.tzL = l.map(x => x.t.id);
  pencere("temizlik", `<h2>Uzun süredir sessiz olanlar</h2>${l.length ? `<p>Altı aydır yeni bölüm çıkarmadılar. Takipten çıkarmak istediklerini seç.</p>${l.map((x, i) => anahtar("f_tz" + i, e(x.t.ad), "Son bölüm: " + tarihYaz(x.z), false)).join("")}<button class="ana" data-a="tzcikar">Seçilenleri takipten çıkar</button>` : "<p>Takip ettiğin podcast'lerin hepsi son altı ayda bölüm çıkarmış.</p>"}`);
}
function rastgeleCal() {
  const p = gorunen().p, v = podVeri(p.id), l = v ? v.bolum.filter(b => !bitti(b) && b.id !== S.d.id) : []; pencereKapat(); if (!l.length) { serit("Dinlemediğin bölüm kalmadı"); return; }
  const b = l[Math.floor(Math.random() * l.length)]; cal(b); serit(b.ad);
}

const EK4 = {
  vakit: vakitAc, vakitdk: d => { S.vakit = Number(d.d); vakitAc(); }, vakitcal: d => { const b = BM.get(d.id); pencereKapat(); if (b) cal(b); }, vakitdoldur: () => { const l = S.vakitL || []; pencereKapat(); if (!l.length) return; if (mesgul()) { topluSira(l); return; } cal(l[0]); if (l.length > 1) topluSira(l.slice(1)); },
  konuatla: d => konuAtla(Number(d.n)), gruplar: grupListe, grupduz: d => grupDuzen(d.g || ""), grupkay: grupKaydet, grupsil: () => { const g = S.grupE; grupListe(); if (S.grup === g) S.grup = ""; grupUygula(() => { for (const t of K.takip) if (t.grup === g) delete t.grup; }, g + " grubu silindi. Podcast'lerin takipte duruyor"); },
  inyer: inYerAc, inpodsor: d => { const y = inYer().find(x => x.b.pod === d.p); if (y) pencere("inpod", `<h2>${e(y.b.podAd)}: ${y.n} bölüm silinsin mi?</h2><p>${mb(y.t)} yer açılır. Kaldığın yerler durur; bölümleri yeniden indirebilirsin.</p><button class="ana" data-a="inpodsil" data-p="${y.b.pod}">Sil</button><button class="iki" data-a="inyer">Vazgeç</button>`); },
  inpodsil: d => { let n = 0; for (const x of S.indir.slice()) if (x.b && x.b.pod === d.p && x.durum === "tamam" && !(x.id === S.d.id && mesgul())) { yerel("indirSil", x.id); n++; } indirOku(); pencereKapat(); ciz(); serit(n + " bölüm silindi"); },
  tumnotlar: () => yerel("paylas", tumNotlar()), temizlik: temizlikAc, rastgele: rastgeleCal,
  tzcikar: () => { const v = new Set(S.tzL.filter((id, i) => $("#f_tz" + i).checked)); if (!v.size) { serit("Önce seç"); return; } const eski = K.takip.slice(); K.takip = K.takip.filter(t => !v.has(t.id)); pencereKapat(); takipBitti(); serit(v.size + " podcast takipten çıkarıldı", "Geri al", () => { K.takip = eski.concat(K.takip.filter(t => !eski.some(x => x.id === t.id))); takipBitti(); }); }
};
document.addEventListener("change", v => { if (v.target.id === "f_insira") { S.inSira = v.target.value; pencereKapat(); ciz(); } });
