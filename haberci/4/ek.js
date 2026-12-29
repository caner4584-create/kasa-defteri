"use strict";
/* Haber defteri, sesli okuma, konu paketleri, söz kurma, Resmî Gazete nöbeti, 7 günlük sayaç. */
/** Yeni kabuk mu (1.2 ve sonrası): sesli okuma, sessiz saat, parantezli kural ve Resmî Gazete Android tarafını ister. */
const YENIK = yerelVar("okuBasla");
Object.assign(IK, {
  defter: "M6 2h13v20H6a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zm0 15a2 2 0 0 0-1 .300V19a1 1 0 0 0 1 1h11v-3zM8 6v2h8V6zm0 4v2h6v-2z", hoparlor: "M3 9v6h4l5 5V4L7 9zm13.500 3A4.500 4.500 0 0 0 14 8v8a4.500 4.500 0 0 0 2.500-4zM14 3.200v2.100a7 7 0 0 1 0 13.400v2.100a9 9 0 0 0 0-17.600z",
  ileri: "M6 18l8.500-6L6 6zm10-12v12h2V6z", geris: "M6 6h2v12H6zm3.500 6 8.500 6V6z", takvim: "M7 1h2v3h6V1h2v3h4v18H3V4h4zM5 9v11h14V9zm3 3h3v3H8z", dikkat: "M12 2 1 21h22zm-1 7h2v6h-2zm0 8h2v2h-2z", kutu: "M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z", devlet: "M12 1 2 6v2h20V6zM4 10v7h3v-7zm6 0v7h4v-7zm7 0v7h3v-7zM2 19v3h20v-3z", suzgec: "M3 5h18v2l-7 7v6l-4-2v-4L3 7z"
});
const kis = (s, n) => { s = String(s); return s.length > n ? s.slice(0, n - 1).trim() + "…" : s; };

// ---- defter -------------------------------------------------------------------------------------------------------------------
/** [{i, b, s, a, z: haberin saati, k: saklandığı an, m: söz, n: not}] · ayrı dosyada durur (defter.json). Haberin metni alınmaz. */
let DEFTER = []; const EN_DEFTER = 2000;
function defterDuz(l) { const g = {}; return (Array.isArray(l) ? l : []).filter(x => duzNesne(x) && typeof x.b === "string" && x.b && typeof x.i === "string" && !g[x.i] && (g[x.i] = 1)).slice(0, EN_DEFTER).map(x => Object.assign({ i: x.i, b: x.b.slice(0, 400), s: String(x.s || "").slice(0, 80), a: /^https:\/\//.test(x.a) ? x.a : "", z: Number(x.z) || 0, k: Number(x.k) || 0, m: String(x.m || "").slice(0, 160), n: String(x.n || "").slice(0, 2000) }, typeof x.e === "string" && x.e.trim() ? { e: x.e.trim().slice(0, 24) } : null)); }
const defterOku = () => { DEFTER = defterDuz(cozJ(yerel("okuAd", "defter"), [])); };
const defterYaz = () => { if (yerel("yazAd", "defter", JSON.stringify(DEFTER)) === false) serit("Kaydedilemedi. Telefonda yer kalmamış olabilir."); };
const defterde = i => DEFTER.find(x => x.i === i);
function defterEkle(h) {
  if (defterde(h.i)) return; if (DEFTER.length >= EN_DEFTER) { serit("Defter dolu. Yer açmak için eski bir kaydı sil"); return; }
  DEFTER.unshift({ i: h.i, b: h.b, s: h.s, a: h.a, z: h.z, k: Date.now(), m: nobet(h.n) ? nobet(h.n).m : "", n: "" }); defterYaz();
}
/** Önceki yılların bugünü. */
const yilBugun = z => { const b = new Date(z); return DEFTER.filter(x => { const d = new Date(x.z); return d.getDate() === b.getDate() && d.getMonth() === b.getMonth() && d.getFullYear() < b.getFullYear(); }).sort((x, y) => y.z - x.z); };
const defSat = x => `<button class="sat def" data-a="sayfa" data-v="defk" data-p='${kac(JSON.stringify({ i: x.i }))}'><span><b>${kac(x.b)}</b><small>${x.e ? `<u>${kac(x.e)}</u> ` : ""}${x.s ? kac(x.s) + " · " : ""}${tarihYaz(x.z, true)}${x.n ? `<br><i>${kac(kis(x.n, 90))}</i>` : ""}</small></span></button>`;
function defterListe() {
  const a = sade(S.defAra || ""), l = DEFTER.filter(x => (!S.defEt || x.e === S.defEt) && (!a || a.split(/\s+/).every(w => sade([x.b, x.s, x.m, x.n, x.e || "", tarihYaz(x.z, true)].join(" ")).includes(w)))).sort((x, y) => y.k - x.k), g = S.defCok || 60;
  if (!l.length) return `<p class="not">${S.defAra ? `“${kac(S.defAra)}” defterde yok.` : "Bu etikette kayıt yok."}</p>`; let ay = "", y = "";
  for (const x of l.slice(0, g)) { const d = new Date(x.k).toLocaleDateString("tr-TR", { month: "long", year: "numeric" }); if (d !== ay) { y += (ay ? "</div>" : "") + `<h2 class="gunb">${kac(d)}</h2><div class="grp">`; ay = d; } y += defSat(x); }
  return y + "</div>" + (l.length > g ? '<button class="bag tek" data-a="defcok">Daha eskiler</button>' : "");
}
function defterS() {
  const y = yilBugun(Date.now());
  if (S.defEt && !etiketler().includes(S.defEt)) S.defEt = "";
  return ust("Haber defteri", (DEFTER.length ? yuv("defpay", "paylas", "Defteri paylaş") : "") + yuv("defyaz", "arti", "Kendin ekle")) + (!DEFTER.length ? bos("defter", "Defter boş", "Saklamak istediğin haberin sağındaki üç çizgiye, sonra “Deftere kaydet”e dokun. Altına kendi notunu yazabilirsin.", '<button class="ana" data-a="sekme" data-v="haber">Haberlere git</button>')
    : `<div class="ara">${ik("ara")}<input id="f_def" type="search" value="${kac(S.defAra || "")}" placeholder="Başlık, site ya da notta ara" aria-label="Defterde ara" autocomplete="off"></div>${defSuz()}${y.length && !S.defAra && !S.defEt ? `<div class="kart gyil"><h2>${new Date().getFullYear() - new Date(y[0].z).getFullYear() === 1 ? "Geçen yıl bugün" : "Yıllar önce bugün"}</h2>${y.slice(0, 5).map(defSat).join("")}</div>` : ""}<div id="t_def">${defterListe()}</div><p class="dip">${DEFTER.length} kayıt, yalnız bu telefonda ve yedeğinde durur.<br>Haberin yazısı saklanmaz. Site haberi kaldırırsa bağlantı açılmayabilir.</p>`);
}
function defKayit(p) {
  const x = defterde(p.i); if (!x) return ust("Kayıt") + bos("defter", "Bu kayıt silinmiş", "");
  return ust("Kayıt", yuv("paylas", "paylas", "Paylaş", `data-b="${kac(x.b)}" data-u="${kac(x.a)}"`)) + `<h2 class="bash secilir">${kac(x.b)}</h2><p class="not">${x.s ? kac(x.s) + " · " : ""}${tarihYaz(x.z, true)} ${saatYaz(x.z)}${x.m ? "<br>Nöbet: " + kac(x.m) : ""}</p>${x.a ? `<button class="ana genis" data-a="defgit" data-u="${kac(x.a)}">Habere git</button>` : ""}
  <label class="alan"><span>Notum</span><textarea id="f_not" data-i="${kac(x.i)}" rows="5" maxlength="2000" placeholder="Neden sakladın, ne oldu?">${kac(x.n)}</textarea></label><label class="alan"><span>Etiket (istersen)</span><input id="f_et" data-i="${kac(x.i)}" value="${kac(x.e || "")}" maxlength="24" autocomplete="off" list="l_et" placeholder="Örnek: okul"></label><datalist id="l_et">${etiketler().map(e => `<option value="${kac(e)}">`).join("")}</datalist><button class="iki genis" data-a="defsil" data-v="${kac(x.i)}">Defterden sil</button>`;
}

// ---- sesli okuma -------------------------------------------------------------------------------------------------------------
const OKUHIZ = [[.8, "Yavaş"], [1, "Normal"], [1.2, "Hızlı"], [1.5, "Çok hızlı"]];
const okuHal = () => S.okuH || (S.okuH = cozJ(yerel("okuHal"), {}));
const okuCubuk = () => { const h = YENIK ? okuHal() : {}; return `<div id="t_oku">${h.acik ? `<div class="kart okc"><p role="status"><small>Okunuyor · ${h.i + 1} / ${h.n}</small>${kac(kis(h.b, 160))}</p><div class="okd">${[["once", "geris", "Önceki"], ["tekrar", "yenile", "Tekrar oku"], ["dur", "stop", "Durdur"], ["gec", "ileri", "Sonraki"]].map(x => `<button data-a="okukomut" data-v="${x[0]}">${ik(x[1])}<span>${x[2]}</span></button>`).join("")}</div></div>` : ""}</div>`; };
function okuYenile() { const e = $("#t_oku"); if (e) e.outerHTML = okuCubuk(); }
window.okuDurum = h => {
  S.okuH = h || {}; okuYenile(); const m = { sesyok: "Telefonda Türkçe konuşma sesi yok. Telefon ayarlarında “Metin okuma” bölümünden Türkçe sesi indir.", bos: "Okunacak haber yok", mesgul: "Şu an başka bir ses var. Bitince yeniden dene" }[S.okuH.neden]; if (m) serit(m);
};
/** Haberleri okutur: önce okunmamışlar, hepsi okunduysa listenin başı. */
function okut(l) { if (!l.length) { serit("Okunacak haber yok"); return; } if (yerel("okuBasla", JSON.stringify(l.slice(0, 60).map(h => ({ b: h.b, s: h.s, say: h.say, m: h.m || (nobet(h.n) ? nobetAd(nobet(h.n)) : "") }))), K.okuHiz) !== true) serit("Okuma başlatılamadı"); }

// ---- söz kuralı ----------------------------------------------------------------------------------------------------------------
/** Kutulardan nöbet sözü: hepsi · "tam" · (bir OR iki) · -hariç. */
function sozKur(d) {
  const t = s => String(s || "").replace(/["()|]/g, " ").replace(/\s+/g, " ").trim(), par = s => String(s || "").split(",").map(t).filter(Boolean), oz = x => /\s/.test(x) ? `"${x}"` : x;
  const v = par(d.ya).map(oz), y = [t(d.hepsi).replace(/(^|\s)-+/g, "$1"), t(d.tam) ? `"${t(d.tam)}"` : "", v.length > 1 ? `(${v.join(" OR ")})` : v[0] || ""].concat(par(d.yok).map(x => "-" + oz(x.replace(/^-+/, "")))); return y.filter(Boolean).join(" ");
}
/** Nöbetin ekranda görünen adı: "ya da" kuralları Türkçe yazılır. */
const nobetAd = n => n.et || n.m.replace(/\sOR\s/g, " ya da ").replace(/[()]/g, "").replace(/(^|\s)-("[^"]*"|\S+)/g, "$1").replace(/["]/g, "").replace(/\s+/g, " ").trim() || n.m;
/** Kuralın ekrandaki yazılışı. */
const kuralS = m => m.split('"').map((x, i) => i % 2 ? x : x.replace(/ OR /g, " ya da ")).join('"');
const kurD = () => S.kur || (S.kur = { hepsi: "", tam: "", ya: "", yok: "" });
const kurOn = () => { const m = sozKur(kurD()), p = kurD(); return m ? (!p.hepsi.trim() && !p.tam.trim() && !p.ya.trim() ? '<p class="not uyari">Yalnız istemediğin sözle nöbet tutulmaz. Üstteki kutulardan birini de doldur.</p>' : m.length > 160 ? '<p class="not uyari">Söz çok uzun oldu, biraz kısalt.</p>' : `<p class="not">Aranacak: <b class="secilir">${kac(kuralS(m))}</b></p>`) : '<p class="not">En az bir kutuyu doldur.</p>'; };
const kurYaz = x => { kurD()[x.id.slice(2)] = x.value; $("#t_kur").innerHTML = kurOn(); };
const kurS = p => ust(p && p.i ? "Sözü değiştir" : "Ayrıntılı nöbet") + `<form id="g_kur" data-i="${kac(p && p.i || "")}"><div class="kart">${alan("k_hepsi", "Bunların hepsi geçsin", kurD().hepsi, 'maxlength="100" placeholder="Örnek: manisa yangın"')}${alan("k_tam", "Tam olarak bu söz, ek almadan", kurD().tam, 'maxlength="80" placeholder="Örnek: resmi tatil"')}${alan("k_ya", "Ya da: bunlardan biri yeter (virgülle ayır)", kurD().ya, 'maxlength="100" placeholder="Örnek: üzüm, zeytin"')}${alan("k_yok", "Hariç: bunlar geçmesin (virgülle ayır)", kurD().yok, 'maxlength="100" placeholder="Örnek: telefon, puan durumu"')}</div><div id="t_kur">${kurOn()}</div><button class="ana genis">${p && p.i ? "Değiştir" : "Nöbeti başlat"}</button></form>`;

// ---- konu paketleri --------------------------------------------------------------------------------------------------------------
/** [ad, ikon, [[söz, ek ayar]]]. ozet: yalnız sabah özetinde. esik: en az kaç site. */
const PAKET = [
  ["Manisa", "konum", [["Manisa", { esik: 3 }], ["Manisa elektrik kesintisi"], ["Manisa yangın"], ["Manisa (trafik OR kaza)", { eski: "Manisa trafik" }], ["Manisa (konser OR tiyatro OR festival)", { ozet: true, eski: "Manisa festival" }]]],
  ["Hava uyarısı", "gunes", [['meteoroloji ("sarı kod" OR "turuncu kod" OR "kırmızı kod")', { eski: "meteoroloji uyarı", esik: 2 }], ["Manisa meteoroloji"], ["kar tatili", { esik: 2 }], ["fırtına uyarısı", { esik: 2 }], ["zirai don uyarısı"]]],
  ["Deprem", "dikkat", [["deprem büyüklüğünde", { esik: 5 }], ["Manisa deprem"], ["Ege deprem", { esik: 3 }], ["Kandilli açıklama", { ozet: true }]]],
  ["Resmî tatil", "takvim", [['"resmi tatil"', { esik: 2 }], ["idari izin", { esik: 2 }], ["bayram tatili kaç gün", { ozet: true }], ["okullar tatil", { esik: 2 }]]],
  ["Okul", "defter", [["MEB takvim", { ozet: true }], ["ara tatil okul", { esik: 2 }], ["bursluluk sınavı", { ozet: true }], ["LGS başvuru", { ozet: true }]]],
  ["Spor", "yildiz", [["Manisa FK"], ["milli takım maç", { esik: 5 }], ["Süper Lig -\"puan durumu\"", { esik: 5, ozet: true }], ["filenin sultanları", { esik: 3 }], ["Avrupa Ligi Türk takımı", { ozet: true }]]],
  ["Teknoloji", "kutu", [["yerli otomobil", { ozet: true }], ["Android güncelleme", { ozet: true }], ["WhatsApp yeni özellik", { ozet: true }], ["siber güvenlik uyarı", { esik: 2 }], ["dolandırıcılık uyarısı emniyet", { ozet: true }]]],
  ["Bilim ve uzay", "ara", [["gökyüzü (tutulma OR meteor)", { ozet: true, eski: "gökyüzü tutulma" }], ["Türk astronot", { ozet: true }], ["arkeoloji kazı", { ozet: true }], ["bilim insanları keşfetti", { ozet: true }], ["TÜBİTAK", { ozet: true, esik: 2 }]]],
  ["Kültür", "gazete", [["yeni müze açıldı", { ozet: true }], ["UNESCO Türkiye", { ozet: true }], ["film festivali", { ozet: true }], ["kitap fuarı", { ozet: true }]]],
  ["Doğa", "gunes", [["orman yangını", { esik: 3 }], ["baraj doluluk", { ozet: true }], ["yaban hayatı fotokapan", { ozet: true }], ["Spil Dağı"]]]
];
const paketSoz = x => !YENIK && x[1] && x[1].eski || x[0];
const nobetteMi = m => K.nobet.some(n => sade(n.m) === sade(m));
const paketS = () => ust("Konu paketleri") + `<p class="not">Bir konu seç, içinden istediklerini işaretle. Hepsi sonradan değişir.</p><div class="grp">${PAKET.map((p, i) => satir("sayfa", p[1], p[0], p[2].map(x => nobetAd({ m: paketSoz(x) })).slice(0, 3).join(", ") + "…", `data-v="paket" data-p='${JSON.stringify({ i })}'`)).join("")}</div>`;
function paketTek(p) {
  const x = PAKET[p.i] || PAKET[0], kal = EN_NOBET - K.nobet.length; if (!S.pks || S.pks.i !== p.i) S.pks = { i: p.i, s: {} };
  return ust(x[0]) + `<div class="grp">${x[2].map((s, j) => { const m = paketSoz(s), v = nobetteMi(m), a = s[1] || {}; return anahtar("p_" + j, nobetAd({ m }), v ? "Zaten nöbette" : [a.ozet ? "Sabah özetinde gelir" : a.esik ? "En az " + a.esik + " site yazınca bildirilir" : "Çıkınca bildirilir", /-"/.test(m) ? "puan durumu hariç" : ""].filter(Boolean).join(", "), v || S.pks.s[j]).replace("<input", `<input data-d="paket" data-j="${j}" ${v ? "disabled" : ""}`); }).join("")}</div>
  <button class="ana genis" data-a="paketekle">Seçilenleri nöbete ekle</button><p class="not">${kal > 0 ? `${kal} nöbet yeri kaldı. Toplam ${EN_NOBET} nöbet tutulur.` : "Nöbet yeri kalmadı. Eklemek için birini sil."}</p>`;
}

// ---- Resmî Gazete ---------------------------------------------------------------------------------------------------------------
const gazeteS = () => ust("Resmî Gazete nöbeti") + `<div class="kart"><p>Yazdığın söz günlük Resmî Gazete'nin başlıklarında geçince haber gelir.</p><form id="g_rg" class="ekle">${alan("f_rg", "Söz", "", 'maxlength="80" enterkeyhint="done" placeholder="Örnek: resmi tatil"')}<button class="ana">Ekle</button></form>${cipler("rgornek", [["Manisa", "Manisa"], ["ilkokul ya da ilköğretim", "ilkokul"], ["resmi tatil", "resmi tatil"], ["orman", "orman"]], "")}</div>
  <div class="kart"><ul class="mad"><li>Günün başlık listesi resmigazete.gov.tr'den iner, sözün telefonda aranır. Siteye ne aradığın gönderilmez.</li><li><b>Yalnız başlıklara bakılır.</b> Kararın içinde geçen söz bulunmaz, ilân bölümü aranmaz.</li><li>Günde birkaç kez bakılır. Resmî işlerinde gazetenin kendisine de bak.</li></ul></div>`;
const rgMi = n => !!n && n.tur === "gazete";
/** Adresteki sayı tarihi: …/20261228-1.htm */
const rgGun = a => { const x = /\/(\d{4})(\d\d)(\d\d)(M\d)?/.exec(a || ""); return x ? tarihYaz(new Date(+x[1], x[2] - 1, +x[3])) + (x[4] ? " (mükerrer)" : "") : ""; };

// ---- 7 gün ------------------------------------------------------------------------------------------------------------------------
function yediS(l) {
  if (!Array.isArray(l) || l.length !== 7) return ""; const t = l.reduce((a, x) => a + x, 0), en = Math.max(1, ...l), ad = i => new Date(Date.now() - (6 - i) * GUN).toLocaleDateString("tr-TR", { weekday: "short" });
  return `<h2 class="bs">Son 7 gün: ${t} haber</h2><div class="kart yedi" role="img" aria-label="${kac(l.map((x, i) => ad(i) + " " + x).join(", "))}">${l.map((x, i) => `<div><small>${x}</small><i style="height:${Math.round(4 + 56 * x / en)}px"${i === 6 ? ' class="bug"' : ""}></i><small>${i === 6 ? "Bugün" : kac(ad(i))}</small></div>`).join("")}</div>`;
}
const yediT = l => Array.isArray(l) ? l.reduce((a, x) => a + x, 0) : 0;
