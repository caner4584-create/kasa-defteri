"use strict";
/* Ailece alıştırma (kişiye göre sonuç, yanılınanlar yeniden sorulur) ve büyükler için sade ekran. */
Object.assign(IK, { aile: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM9 13c-3.500 0-8 1.700-8 4.500V20h16v-2.500C17 14.700 12.500 13 9 13zm8 0c-.4 0-.8 0-1.300.1 1.900 1 3.300 2.400 3.300 4.400V20h4v-2.500c0-2.500-3.300-4.500-6-4.500z", goz: "M12 5C6.500 5 2.700 9 1 12c1.700 3 5.500 7 11 7s9.300-4 11-7c-1.700-3-5.500-7-11-7zm0 11.500a4.500 4.500 0 1 1 0-9 4.500 4.500 0 0 1 0 9zm0-2.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" });

/* Yeni örnekler. Hepsi uydurma; adresler .example. Sona eklenir: kişilerin yanıldığı sorular sıra numarasıyla saklanır. */
SINAV.push(
  ["HGS bakiyeniz yetersiz, cezalı geçişiniz var. Hemen ödeyin: hgs-odeme.example", true, "Geçiş borcuna mesajdaki bağlantıdan değil, PTT'nin ya da bankanın uygulamasından bak."],
  ["Öğretmeniniz: Yarın gezi var, çocuğun yanına su ve şapka koyar mısınız?", false, "Para, bilgi ya da bağlantı istemiyor. Kuşkun varsa okulu ara."],
  ["Oğlunuz kaza yaptı, ameliyat parası lazım. Telefonu kapatmayın.", true, "“Kapatma” demelerinin nedeni oğlunu aramanı önlemek. Kapat, oğlunu kendin ara."],
  ["Kira için konuştuğumuz gibi pazar günü evi birlikte gezelim, parayı sözleşmede verirsiniz.", false, "Evi görmeden para istemiyor. Sözleşmeden önce tapuya ve kimliğe yine de bak."],
  ["Aboneliğiniz yenilenemedi. Kartınızı 12 saat içinde güncelleyin: film-uyelik.example", true, "Az süre verip kart bilgisi istiyor. Üyeliğine uygulamanın kendisinden bak."],
  ["Bankamızın kampanyasına uygulamamızdaki Kampanyalar bölümünden katılabilirsiniz.", false, "Bağlantı vermiyor, kendi açacağın uygulamayı gösteriyor."],
  ["Çekilişten telefon kazandınız! Yalnız 99 TL kargo ücretini yatırın.", true, "Katılmadığın çekilişten ödül çıkmaz. Ödül için önce para istenmez."],
  ["Merhaba, ilandaki ürün duruyor mu? Yakındaysanız elden alıp öderim.", false, "Olağan bir alıcı sorusu. Kalabalık bir yerde buluş, ödemeyi görmeden ürünü verme."],
  ["Ürününüzü aldım, para hesabınıza geçsin diye şu sayfaya kart bilginizi yazın: guvenli-satis.example", true, "Para almak için kart numarası, son tarih ya da kod gerekmez. IBAN yeter."],
  ["Adınıza icra dosyası açıldı. Dosyayı görmek için ekteki uygulamayı kurun.", true, "Resmî dosya uygulama kurdurarak gösterilmez. e-Devlet'e kendin girip bak."],
  ["Suyunuz bu akşam 20.00-23.00 arası mahalle çalışması nedeniyle kesik olacaktır.", false, "Yalnız haber veriyor. Ödeme ya da bilgi istemiyor."],
  ["Teyze ben torunun, sesim nezleden değişti. Kimseye söyleme, bana biraz para yolla.", true, "“Kimseye söyleme” en belirgin işaret. Torununu kendi numarasından ara."]
);

// ---- ailece alıştırma ----------------------------------------------------------------------------------------------------------------
/** K.aile: [{i, ad, son: [{z, d, n}], yan: [soru sırası]}]. Yalnız bu telefonda ve yedekte durur. */
const EN_AILE = 8, tamS = (v, en) => Number.isInteger(v) && v >= 0 && v <= en;
const aileDuz = l => { const g = {}; return (Array.isArray(l) ? l : []).filter(x => duzNesne(x) && typeof x.i === "string" && /^[a-z0-9]{1,20}$/.test(x.i) && typeof x.ad === "string" && x.ad.trim() && !g[x.i] && (g[x.i] = 1)).slice(0, EN_AILE).map(x => ({ i: x.i, ad: x.ad.trim().slice(0, 30), son: (Array.isArray(x.son) ? x.son : []).filter(s => duzNesne(s) && typeof s.z === "number" && tamS(s.n, 100) && s.n > 0 && tamS(s.d, s.n)).slice(0, 20).map(s => ({ z: s.z, d: s.d, n: s.n })), yan: Array.from(new Set((Array.isArray(x.yan) ? x.yan : []).filter(n => tamS(n, SINAV.length - 1)))) })); };
const kisiBul = i => K.aile.find(x => x.i === i);
/** Soruları seçer: önce kişinin yanıldıkları (en çok yarısı), sonra ötekiler; tuzak ve olağan karışık. */
function soruSec(yan) {
  const kar = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, y = kar(yan || []).slice(0, SORU / 2), k = kar(SINAV.map((x, i) => i).filter(i => !y.includes(i)));
  const olagan = k.filter(i => !SINAV[i][1]).slice(0, Math.max(0, 3 - y.filter(i => !SINAV[i][1]).length)); return kar(y.concat(olagan, k.filter(i => !olagan.includes(i))).slice(0, SORU));
}
function sinavBasla(kim) { const x = kisiBul(kim); S.sinav = { sira: soruSec(x ? x.yan : []), i: 0, d: 0, c: null, kim: x ? x.i : "", yan: [] }; $("#ekran").scrollTop = 0; if (ustSayfa() && ustSayfa().ad === "sinav") ciz(); else sayfaAc("sinav"); }
/** Yanıt verildi: kişinin "yanıldıkları" listesi hemen yenilenir, yarıda bırakılsa da kaybolmaz. */
function sinavYaz(v, no, dogru) { if (!dogru) v.yan.push(no); const x = kisiBul(v.kim); if (!x) return; x.yan = x.yan.filter(n => n !== no); if (!dogru) x.yan.push(no); kaydet(); }
function sinavBitti(v) { const x = kisiBul(v.kim); if (x) { x.son = [{ z: Date.now(), d: v.d, n: v.sira.length }].concat(x.son).slice(0, 20); kaydet(); } else if (v.d > K.enIyi) { K.enIyi = v.d; kaydet(); } }
const sinavSonS = v => { const n = v.sira.length, x = kisiBul(v.kim), o = x && x.son[1]; return `${x ? `<p class="not"><b>${kac(x.ad)}</b>${o ? " · bir önceki " + o.d + " / " + o.n : " · ilk deneme"}</p>` : ""}${v.yan.length ? `<h2 class="bs">Yanıldıkların</h2><div class="grp">${v.yan.map(i => `<div class="ynl"><p>${kac(SINAV[i][0])}</p><b class="${SINAV[i][1] ? "tz" : "gr"}">${SINAV[i][1] ? "Tuzaktı" : "Olağandı"}</b><small>${kac(SINAV[i][2])}</small></div>`).join("")}</div>${x ? '<p class="not">Bunlar bir sonraki denemede yeniden sorulur.</p>' : ""}` : n ? '<p class="not">Hiç yanılmadın.</p>' : ""}`; };
const aileS = () => ust("Ailece alıştırma", K.aile.length && K.aile.length < EN_AILE ? yuv("aileekle", "arti", "Kişi ekle") : "") + (K.aile.length ? `<p class="not">Kim deneyecekse onun adına dokun, telefonu eline ver.</p>${K.aile.map(x => { const s = x.son[0]; return `<div class="kart akis"><div class="aks"><h2>${kac(x.ad)}</h2>${yuv("ailesil", "cop", x.ad + " kişisini çıkar", `data-v="${x.i}"`)}</div><p>${s ? `Son sonuç <b>${s.d} / ${s.n}</b>, ${tarihYaz(s.z)}` : "Henüz denemedi."}${x.yan.length ? `<br>${x.yan.length} soruda yanıldı, yeniden sorulacak.` : ""}</p>${x.son.length > 1 ? `<div class="akc" role="img" aria-label="Eskiden yeniye: ${x.son.slice(0, 8).reverse().map(s => s.d + " / " + s.n).join(", ")}">${x.son.slice(0, 8).reverse().map(s => `<span><i style="height:${Math.round(4 + 32 * s.d / s.n)}px"></i><small>${s.d}</small></span>`).join("")}</div>` : ""}<button class="ana genis" data-a="ailebas" data-v="${x.i}">${s ? "Yeniden dene" : "Başla"}</button></div>`; }).join("")}` : bos("aile", "Kim deneyecek?", "Evdekileri ekle. Her biri " + SORU + " örnek mesaja bakıp tuzak mı değil mi der, yanıldığı mesajlar sonra yeniden sorulur.", '<button class="ana" data-a="aileekle">Kişi ekle</button>')) + `<p class="dip">Mesajların hepsi uydurmadır. Adlar ve sonuçlar yalnız bu telefonda ve yedeğinde durur.</p>`;
const aileOzet = () => { if (!K.aile.length) return "Her kişinin sonucu ayrı tutulur, yanıldığı yeniden sorulur"; const n = K.aile.filter(x => x.son.length).length; return K.aile.length + " kişi" + (n ? ", " + n + " kişi denedi" : ""); };

// ---- sade ekran -------------------------------------------------------------------------------------------------------------------------
const sadeMi = () => K.ayar.sade === true;
/** Sade ekranda alttaki sekmeler gizlenir, yazılar büyür. */
const sadeUygula = () => document.documentElement.classList.toggle("sade", sadeMi());
const sadeYakin = () => K.yakin.map((x, i) => `<button class="sdb ykb" data-a="yakinara" data-v="${i}">${ik("telefon")}<span><b>${kac(x.ad)}</b><small>Ara, ona sor</small></span></button>`).join("");
const sadeAna = () => ust("Tuzak Avcısı") + guncelKart() + `<button class="sdb kz" data-a="sayfa" data-v="ariyor">${ik("telefon")}<span><b>Biri arıyor, para istiyor</b><small>Ne yapacağını göster</small></span></button><button class="sdb mv" data-a="sadepano">${ik("ara")}<span><b>Mesaj geldi, bak</b><small>Önce mesaja uzun bas, Kopyala'ya dokun. Sonra buraya dokun</small></span></button>${sadeYakin() || `<button class="sdb ykb" data-a="yakinekle">${ik("kisi")}<span><b>Yakınını ekle</b><small>Tek dokunuşla aramak için</small></span></button>`}<button class="sdb ykb" data-a="ara112">${ik("telefon")}<span><b>112</b><small>Polis, ambulans, itfaiye</small></span></button><div class="kart sdk"><p>Polis, savcı ve banka <b>telefonda para, altın, şifre ya da kod istemez.</b></p></div><button class="bag tek" data-a="sadekapat">Sade ekrandan çık</button>`;
/** Sade ekranın sonucu: tek yargı, tek iş. Bütün ayrıntı bir dokunuş ötede. */
function sadeSonuc(y, bas) {
  const k = y.d === "kirmizi" || y.d === "sari", alt = y.d === "kirmizi" ? "Bir şeye dokunma, para gönderme. Mesajı sil." : y.d === "sari" ? "Bir şey yapmadan önce bir yakınına sor." : y.d === "yesil" ? "Adres resmî görünüyor. Yine de şifreni ve gelen kodu kimseye söyleme." : "Bu, güvenli demek değil. Senden para ya da bilgi isteniyorsa önce bir yakınına sor.";
  return ust("Sonuç") + `<div class="durum ${y.d} sdd" role="status">${ik(DURUM[y.d][0])}<div><h2>${kac(bas)}</h2><p>${alt}</p></div></div>${sadeYakin()}<button class="sdb ${k ? "mv" : "ykb"}" data-a="sayfa" data-v="sor">${ik("paylas")}<span><b>Yakınına mesajı gönder</b><small>Hazır yazı açılır, göndermeyi sen yaparsın</small></span></button>${k ? `<button class="sdb ykb" data-a="neyap">${ik("yardim")}<span><b>Çoktan dokundum</b><small>Şimdi ne yapmalıyım?</small></span></button>` : ""}<button class="bag tek" data-a="sadeayr">Ayrıntıyı göster</button>`;
}
const sadeS = () => ust("Sade ekran") + `<div class="kart"><p>Büyükler için: açılınca tek ekranda birkaç büyük düğme görünür. Menü ve ayarlar gizlenir.</p><ul class="mad sdm"><li><b>Biri arıyor:</b> üç adımda ne yapacağı</li><li><b>Mesaj geldi:</b> kopyaladığı mesajı tek dokunuşla denetler, sonucu bir cümleyle söyler</li><li><b>Yakınları:</b> tek dokunuşla arama ekranı</li></ul></div><h2 class="bs">Aranacak yakınlar</h2><div class="grp">${satir("sayfa", "kisi", K.yakin.length ? K.yakin.map(x => x.ad).join(", ") : "Önce yakın ekle", K.yakin.length ? "Değiştirmek için dokun" : "Büyük düğmeyle bu kişiler aranır", 'data-v="yakin"')}</div><button class="ana genis" data-a="sadeac">Sade ekranı aç</button><p class="dip">En alttaki “Sade ekrandan çık” ile eski haline döner. Kayıtlarına bir şey olmaz.</p>`;

const AILE_EYLEM = {
  aileekle: () => pencere("aile", `<h2>Kim deneyecek?</h2><form id="g_aile">${alan("f_aad", "Adı", "", 'maxlength="30" enterkeyhint="done" placeholder="Örnek: Babaanne"')}<div class="cift"><button type="button" class="iki" data-a="kapat">Vazgeç</button><button class="ana">Ekle</button></div></form>`),
  ailebas: d => sinavBasla(d.v), sinavyine: () => sinavBasla(S.sinav && S.sinav.kim),
  ailesil: d => { const x = kisiBul(d.v); if (!x) return; sor(x.ad + " çıkarılsın mı?", "Çıkar", () => { const i = K.aile.indexOf(x); K.aile.splice(i, 1); kaydet(); ciz(); serit("Çıkarıldı", "Geri al", () => { if (!kisiBul(x.i) && K.aile.length < EN_AILE) { K.aile.splice(i, 0, x); kaydet(); ciz(); } }); }, "Sonuçları da silinir."); },
  sadeac: () => { K.ayar.sade = true; kaydet(); sadeUygula(); S.yol = []; S.sekme = "ana"; S.kay = {}; ciz(); serit("Sade ekran açıldı"); },
  sadekapat: () => sor("Sade ekrandan çıkılsın mı?", "Çık", () => { K.ayar.sade = false; kaydet(); sadeUygula(); S.yol = []; S.sekme = "ana"; S.kay = {}; ciz(); }, "Bütün menüler geri gelir."),
  sadepano: () => { const m = yerel("panoOku"); if (m) { S.metin = ""; bak(m); } else pencere("sadeyok", '<h2>Önce mesajı kopyala</h2><ol class="yap sdy"><li>Mesaja parmağını basılı tut.</li><li>Kopyala\'ya dokun.</li><li>Buraya dönüp düğmeye yeniden dokun.</li></ol><button class="ana genis" data-a="kapat">Tamam</button>'); },
  sadeayr: () => { S.sadeAyr = S.son; $("#ekran").scrollTop = 0; ciz(); }
};
const AILE_GONDER = { g_aile: () => { const a = deger("f_aad").replace(/\s+/g, " ").trim(); if (!a) { serit("Adını yaz"); return; } if (K.aile.length >= EN_AILE) { serit("En çok " + EN_AILE + " kişi eklenir"); return; } if (K.aile.some(x => sade(x.ad) === sade(a))) { serit("Bu ad zaten var"); return; } K.aile.push({ i: "k" + Date.now().toString(36), ad: a.slice(0, 30), son: [], yan: [] }); kaydet(); pencereKapat(); ciz(); } };
const AILE_SAYFA = { aile: { ciz: aileS }, sade: { ciz: sadeS } };
