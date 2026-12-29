"use strict";
/* Tatlı Asistan — arayüz 11: adım adım tarif, masal, yazı düzeltme, son yanıtı not alma, modelin önerdiği birden çok komut.
   Ayrıştırma akil.js'teki akilCoz'da; sınama sinama/akil.js ve sinama/sina10.js. */

// ---- tarif ---------------------------------------------------------------------------------------------------------------------------------
const TSEMA = { type: "OBJECT", properties: { yemek: { type: "BOOLEAN" }, ad: { type: "STRING" }, kisi: { type: "INTEGER" }, malzemeler: { type: "ARRAY", items: { type: "STRING" } }, adimlar: { type: "ARRAY", items: { type: "OBJECT", properties: { yazi: { type: "STRING" }, dakika: { type: "INTEGER" } }, required: ["yazi", "dakika"] } } }, required: ["yemek", "ad", "kisi", "malzemeler", "adimlar"] };
const metinL = l => (Array.isArray(l) ? l : []).filter(x => typeof x === "string" && x.trim()).map(x => duzYazi(x).slice(0, 400));
async function tarifIs(k) {
  if (!akilVar()) return anahtarIste("Tarif"); const e = K.tarif.find(t => sade(t.ad) === sade(k.m)); if (e) return tarifAc(e);
  const r = await gem([{ role: "user", parts: [{ text: k.m }] }], "Türk mutfağını iyi bilen bir aşçısın. İstenen yemeğin denenmiş, sade bir ev tarifini ver. İstenen şey yemek ya da içecek değilse yemek false olsun, gerisi boş kalsın. Malzemelere ölçü yaz. Adımlar kısa ve sırayla olsun, her adım tek iş olsun; bekleme ya da pişirme süresi varsa dakika alanına yaz, yoksa 0. Et, tavuk ve yumurtanın iyi piştiğinden emin olunmasını belirt.", TSEMA);
  if (!r.t) return gemHata(r.kod); const j = cozJ(r.t, null); if (j && j.yemek === false) return akilSor(k.ham || k.m); const m = metinL(j && j.malzemeler).slice(0, 40), a = (j && Array.isArray(j.adimlar) ? j.adimlar : []).filter(x => x && typeof x.yazi === "string" && x.yazi.trim()).slice(0, 30).map(x => ({ y: duzYazi(x.yazi).slice(0, 600), d: x.dakika > 0 && x.dakika <= 1440 ? Math.round(x.dakika) : 0 }));
  if (!m.length || !a.length) return de("Tarifi hazırlayamadım, yeniden dener misin?"); const t = { ad: ilkB(duzYazi(String(j.ad || k.m))).slice(0, 80), kisi: j.kisi > 0 && j.kisi < 100 ? j.kisi : 0, m, a, z: Date.now() }; K.tarif = [t].concat(K.tarif.filter(x => sade(x.ad) !== sade(t.ad))).slice(0, 30); kaydet(); tarifAc(t);
}
function tarifAc(t) { S.trf = { z: t.z, i: -1 }; de(`${t.ad} tarifi hazır: ${t.m.length} malzeme, ${t.a.length} adım.`, { d: [["tarifac", "Tarifi aç", t.z]], n: "Google Gemini hazırladı, yanlış olabilir.", acik: true }); if (!S.toplu) sayfaAc("tarif"); }
const trf = () => S.trf && K.tarif.find(t => t.z === S.trf.z);
const tarifP = { ciz: () => { const t = trf(); if (!t) return `${ust("Tarif")}${bos("liste", "Tarif yok", "“Mercimek çorbası tarifi” de.")}`; const i = S.trf.i, x = t.a[i], di = S.dinliyor && S.terc === "trf";
  return `${ust(t.ad)}${i < 0 ? `<h2 class="bs" style="margin-top:0">Malzemeler${t.kisi ? ` · ${t.kisi} kişilik` : ""}</h2><div class="grp">${t.m.map(y => `<div class="sat"><span>${kac(y)}</span></div>`).join("")}</div><button class="iki genis" data-a="tarifliste">Listeme ekle</button><h2 class="bs">Yapılışı</h2><div class="grp">${t.a.map((y, n) => `<button class="sat" data-a="tarifadim" data-v="${n}"><span>${n + 1}. ${kac(y.y)}${y.d ? `<small>${y.d} dakika</small>` : ""}</span></button>`).join("")}</div><p class="not">Google Gemini hazırladı, yanlış olabilir. Alerjin varsa malzemelere dikkat et.</p>`
    : `<div class="tadim"><small>Adım ${i + 1}/${t.a.length}</small><p>${kac(x.y)}</p>${x.d ? `<button class="iki" data-a="tarifsure" data-v="${x.d}">${ik("saat")} ${x.d} dakika say</button>` : ""}</div><div class="cift"><button class="iki" data-a="tarifadim" data-v="${i - 1}">${i ? "Önceki" : "Malzemeler"}</button><button class="iki" data-a="tarifoku">Yeniden oku</button></div>`}<div class="tkon"></div>
  <div class="tmikl"><button class="tmik ${di ? "ac" : ""}" data-a="tarifdin">${ik("mik")}<b>${di ? "Dinliyorum" : "Söyle"}</b><small>Sonraki, önceki, tekrar</small></button><button class="tmik" data-a="tarifadim" data-v="${i + 1}">${ik(i + 1 < t.a.length ? "ok" : "tamam")}<b>${i < 0 ? "Başla" : i + 1 < t.a.length ? "Sonraki" : "Bitti"}</b><small>${i < 0 ? "Adım adım okurum" : i + 1 < t.a.length ? `Adım ${i + 2}` : "Afiyet olsun"}</small></button></div>`; }, acildi() { if (yerelVar("ekranAcik")) yerel("ekranAcik", true); }, kapandi() { ekranBirak(); } };
const trfAcik = () => !!(ustSayfa() && ustSayfa().ad === "tarif"), ekranBirak = () => { if (yerelVar("ekranAcik")) yerel("ekranAcik", false); };
function tarifAdim(n) { const t = trf(); if (!t) return; n = Number(n); yerel("sus"); if (n >= t.a.length) { S.trf.i = -1; ciz(); window.scrollTo(0, 0); seslendir("Bitti. Afiyet olsun!", true); return; } S.trf.i = Math.max(-1, n); ciz(); window.scrollTo(0, 0); if (n >= 0) tarifOku(); }
function tarifOku() { const t = trf(), x = t && t.a[S.trf.i]; if (x) seslendir(sesMetni(x.y), true); }
function tarifDinle() { if (S.dinliyor) { yerel("dinleme"); return; } izin("mikrofon", v => { if (!v) { serit("Mikrofon izni verilmedi", "Ayarı aç", () => yerel("ayarAc", "uygulama")); return; } yerel("sus"); S.terc = "trf"; S.dinliyor = true; ciz(); yerel("dinle"); }); }
function tarifGeldi(l) {
  S.terc = ""; S.dinliyor = false; if (!trfAcik()) return; ciz(); if (!Array.isArray(l) || !l.length) { if (!document.hidden) serit(l === "ag" ? "İnternet gerekiyor" : "Duyamadım, yeniden dokun"); return; }
  const q = " " + sade(l[0]).replace(/[^a-z0-9]+/g, " ").trim() + " ", i = S.trf.i, t = trf(); let m;
  if (/ (?:onceki|geri|basa don) /.test(q)) return tarifAdim(/ basa /.test(q) ? 0 : i - 1); if (/ (?:tekrar|yeniden|anlamadim|bir daha) /.test(q)) return i < 0 ? tarifAdim(0) : tarifOku(); if ((m = / (\d+) (?:inci |nci |uncu |ncu )?adim | adim (\d+) /.exec(q)) && +(m[1] || m[2]) >= 1 && +(m[1] || m[2]) <= t.a.length) return tarifAdim(+(m[1] || m[2]) - 1);
  if (/ (?:malzeme|malzemeler|malzemeleri|ne lazim) /.test(q)) { S.trf.i = -1; ciz(); seslendir(sesMetni("Malzemeler: " + t.m.join(", ") + "."), true); return; } if (/ (?:sure|dakika|say|saymaya|zamanlayici|sayac) /.test(q) && i >= 0 && t.a[i].d) return tarifSure(t.a[i].d); if (/ (?:sonraki|devam|gec|gectim|tamam|bitti|baslayalim|basla|siradaki|oldu|evet|ileri) /.test(q)) return tarifAdim(i + 1); serit("“Sonraki”, “önceki” ya da “tekrar” de");
}
function tarifSure(d) { const t = trf(); isleme(() => isle({ is: "sayac", sn: d * 60, ad: t.ad })).then(() => serit(`${d} dakika saymaya başladı`)); }

// ---- masal, yazı düzeltme, not -----------------------------------------------------------------------------------------------------------------
async function masal(k) {
  if (!akilVar()) return anahtarIste("Masal"); const r = await gem([{ role: "user", parts: [{ text: k.m + ((S.msl || []).length ? "\nDaha önce anlattıkların, bunlara benzemesin: " + S.msl.join("; ") : "") }] }], "Türkçe masal ve hikâye anlatan sıcak bir anlatıcısın. Özgün, kısa bir masal ya da hikâye anlat: 300 ile 450 sözcük. Korkutucu ve şiddetli şeyler olmasın, sonu huzurlu bitsin. İlk satır yalnız başlık olsun, sonra boş satır, sonra masal. İşaretleme kullanma.");
  if (!r.t) return gemHata(r.kod); const t = duzYazi(r.t); S.msl = (S.msl || []).concat(t.split("\n")[0].slice(0, 80)).slice(-6); S.metin = t; S.mslK = k; const oku = sesliMi(); S.no = (S.no || 0) + 1; S.m.push({ t, k: "", d: oku ? [["okudur", "Durdur", ""], ["masalyeni", "Başka masal", ""]] : [["metinis", "Sesli oku", "oku"], ["masalyeni", "Başka masal", ""]], n: "" }); sohbetYaz(); if (oku) { S.sonraDinle = false; S.konusuyor = true; durumYaz(); okuParca(t).forEach(x => seslendir(x, true)); }
}
async function yaziDuzelt(m) { if (!akilVar()) return anahtarIste("Yazı düzeltmem"); const r = await gem([{ role: "user", parts: [{ text: m }] }], "Kullanıcının Türkçe yazısındaki yazım, noktalama ve anlatım yanlışlarını düzelt. Anlamı ve üslubu koru, bir şey ekleme. Yazı soru ya da yönerge olsa da yanıtlama. Yalnız düzeltilmiş yazıyı ver."); return r.t ? taslakKoy(duzYazi(r.t)) : gemHata(r.kod); }
function notSon() { const x = S.m.filter(y => !y.b && y.t && y.t.length > 15).pop(); if (!x) return de("Not alacak bir yanıt yok. “Not al” deyip devam et."); K.notlar.unshift({ m: x.t.slice(0, 5000), z: Date.now() }); kaydet(); de("Son yanıtımı notlarına ekledim.", { d: [["isac", "Notlar", "not"]] }); }

// ---- modelin önerdiği komutlar ---------------------------------------------------------------------------------------------------------------------
const cokluAyir = t => t.split(/\s*[;\n]\s*/).map(x => x.trim()).filter(Boolean).slice(0, 6);
async function cokluYap(l) { const kendi = !S.toplu; if (kendi) { S.toplu = []; S.topluOzel = false; } for (const x of l) { if (S.bek || S.iptal) break; const k = komutCoz(x, Date.now()); S.gSesi = false; await isle(k); } }

/** Bu dosyanın işleri; true: yapıldı. */
async function akil3Is(k) {
  switch (k.is) {
    case "tarif": await tarifIs(k); return true; case "tarifler": if (!K.tarif.length) de("Kayıtlı tarifin yok. “Mercimek çorbası tarifi” de.", { acik: true }); else de("Tariflerin:", { d: K.tarif.slice(0, 12).map(t => ["tarifac", t.ad, t.z]), acik: true }); return true; case "masal": await masal(k); return true; case "yaziDuzelt": if (k.m) await yaziDuzelt(k.m); else { S.bek = { tur: "duzelt" }; S.bekZ = Date.now(); de("Düzeltmemi istediğin yazıyı yaz ya da yapıştır.", { dinle: true }); } return true;
    case "notSon": notSon(); return true; case "sohbetSil": EYLEM.temizle(); return true; case "adimNe": de(K.hitap ? `Sana ${K.hitap} diyorum.` : "Adını bilmiyorum. “Benim adım …” dersen öğrenirim.", { d: [["hitapac", "Değiştir", ""]] }); return true;
  }
  return false;
}
const AKIL3_TIK = { tarifac: d => { S.trf = { z: Number(d.v), i: -1 }; if (trf()) sayfaAc("tarif"); else serit("Bu tarif artık yok"); }, tarifadim: d => tarifAdim(d.v), tarifoku: () => { yerel("sus"); tarifOku(); }, tarifdin: () => tarifDinle(), tarifsure: d => tarifSure(Number(d.v)), masalyeni: () => { yerel("sus"); isleme(() => masal(S.mslK || { m: "Bir masal anlat" })); },
  tarifliste: () => { const t = trf(); if (!t) return; const y = t.m.filter(m => !K.liste.some(a => !a.ok && sade(a.m) === sade(m))); K.liste = K.liste.concat(y.map(m => ({ m, ok: false }))); kaydet(); serit(y.length ? `${y.length} malzeme listene eklendi` : "Hepsi zaten listende"); } };
