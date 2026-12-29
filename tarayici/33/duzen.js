"use strict";
/* Tatlı Tarayıcı — düzen: sıralama ve görünüm, arşiv, belge paketleri, verilen kopyalar, belgedeki numaralar.
   Kayıt alanları: b.arsiv (1), b.verilen [{z, kime}], D.paketler [{id, ad, l: [{ad, id}]}], D.ayar.sira, D.ayar.gorunum. Hepsi telefonda durur. */

// ------------------------------------------------------------------ sıralama ve görünüm
const SIRALAR = [["yeni", "Son değişen üstte", "saat"], ["tarama", "Son taranan üstte", "kamera"], ["tarih", "Belgenin tarihi", "takvim"], ["ad", "Ada göre", "harf"], ["boyut", "En çok yer kaplayan", "kayit"]];
const belgeBayt = b => b.sayfalar.reduce((t, s) => t + (s.b || (s.w || 1700) * (s.h || 2400) * .16) * (s.o ? 2.4 : 1.1), 0);
/** Sıralamanın baktığı an: "tarih"te fatura tarihi (yoksa tarandığı gün), "tarama"da tarandığı, ötekilerde son değiştiği gün. */
function siraZaman(b) { if (D.ayar.sira === "tarih") { const z = b.bilgi ? tarihSayi(b.bilgi.tarih) : NaN; return Number.isFinite(z) ? z : b.olusma; } return D.ayar.sira === "tarama" ? b.olusma : b.guncel; }
function belgeSirala(l) {
  const s = D.ayar.sira, a = s === "boyut" ? new Map(l.map(b => [b, belgeBayt(b)])) : null;
  return l.sort((x, y) => (y.sabit ? 1 : 0) - (x.sabit ? 1 : 0) || (s === "ad" ? x.ad.localeCompare(y.ad, "tr", {numeric: true}) : a ? a.get(y) - a.get(x) : siraZaman(y) - siraZaman(x)));
}
/** Uzun listede araya konan ay başlığı ("Aralık 2026"); ada ve boyuta göre sıralamada, kısa listede yoktur. */
function ayBasligi(l, i) {
  if (l.length < 8 || D.ayar.sira === "ad" || D.ayar.sira === "boyut") return "";
  const ad = b => { if (b.sabit) return "Başa sabitlenenler"; const d = new Date(siraZaman(b)); return AYLAR[d.getMonth()] + " " + d.getFullYear(); }, bu = ad(l[i]);
  return i && ad(l[i - 1]) === bu ? "" : `<h2 class="ayb">${bu}</h2>`;
}
function siraSayfasi() {
  sayfaAc(`<h3>Liste görünümü</h3><div class="sekme2">${[["izgara", "Büyük resim"], ["liste", "Sıkışık liste"]].map(([k, ad]) => `<button class="${(D.ayar.gorunum === "liste" ? "liste" : "izgara") === k ? "secili" : ""}" data-a="gorunum" data-g="${k}">${ad}</button>`).join("")}</div>
    <label>Sıralama</label>${SIRALAR.map(([k, ad, ik]) => `<button class="secim" data-a="siraya" data-s="${k}" aria-pressed="${D.ayar.sira === k}">${svg(ik)}<span style="flex:1">${ad}</span>${D.ayar.sira === k ? svg("tamam") : ""}</button>`).join("")}`);
}

// ------------------------------------------------------------------ arşiv
/** Arşive kaldırılabilecek eski belgeler: o yıl ya da öncesinde, 30 günden eski taranmış; ödenmemiş fatura, süresi izlenen ve başa sabitlenen belge kalır. */
function arsivAday(yil) {
  const acik = acikFaturalar(), sinir = Date.now() - 30 * 864e5;
  return D.belgeler.filter(b => !b.arsiv && !b.sabit && !(b.sonTarih && !b.sonTarih.tamam) && !acik.includes(b) && b.olusma < sinir && new Date(b.olusma).getFullYear() <= yil);
}
function arsivle(l, ac) {
  l = l.filter(b => !!b.arsiv !== ac); if (!l.length) return tost(ac ? "Seçilenler zaten arşivde." : "Seçilenler arşivde değil.");
  for (const b of l) if (ac) b.arsiv = 1; else delete b.arsiv;
  simdiKaydet(); ciz();
  tost((l.length > 1 ? l.length + " belge" : `"${l[0].ad}"`) + (ac ? " arşive kaldırıldı. Aramada yine çıkar." : " listeye geri alındı."), () => { for (const b of l) if (ac) delete b.arsiv; else b.arsiv = 1; simdiKaydet(); ciz(); tost("Geri alındı."); });
}
function arsivSayfasi() {
  const n = D.belgeler.filter(b => b.arsiv).length, y = new Date().getFullYear(), l = [y - 1, y - 2].map(k => [k, arsivAday(k).length]).filter((x, i, a) => x[1] && !(i && x[1] === a[0][1]));
  sayfaAc(`<h3>Arşiv</h3><div class="not" style="margin-top:0">Arşivdeki belge ana listede durmaz ama silinmez: aramada, fatura toplamlarında ve yedekte yine vardır.</div>
    ${n ? secim("arsivac", "kutu", `Arşivi aç (${n})`, "Listenin üstündeki “Arşiv” süzgeciyle de açılır") : `<div class="bilgi">Arşiv boş. Bir belgeyi basılı tutup seç, üstteki kutu düğmesine dokun; ya da belge menüsünden kaldır.</div>`}
    ${l.map(([k, s]) => `<button class="secim" data-a="arsivyil" data-y="${k}">${svg("takvim")}<span>${k} ve öncesini arşive kaldır (${s})<small>Ödenmemiş fatura, süresi izlenen ve başa sabitlediğin belgeler listede kalır</small></span></button>`).join("")}`);
}
/** Ocak ve Şubat'ta, geçen yıldan 10'dan çok belge listede duruyorsa ana ekranda bir kez önerir. */
function arsivKarti() {
  const d = new Date(), y = d.getFullYear(); if (d.getMonth() > 1 || S.klasor || S.suz || D.ayar.arsivSor === y) return ""; const n = arsivAday(y - 1).length; if (n < 10) return "";
  return `<div class="odeme yedekh"><span><b>${y - 1} belgelerini arşive kaldıralım mı?</b><small>${n} belge listeden çıkar, silinmez; aramada yine bulunur.</small></span><button data-a="arsivyil" data-y="${y - 1}">${svg("kutu")}Arşivle</button><button class="ikinci" data-a="arsivsus">Gerek yok</button></div>`;
}

// ------------------------------------------------------------------ belgedeki numaralar (IBAN, telefon, e-posta, adres, abone no)
/** IBAN sağlaması (mod 97). */
function ibanDogru(t) { if (!/^TR\d{24}$/.test(t)) return false; const s = t.slice(4) + "2927" + t.slice(2, 4); let k = 0; for (const c of s) k = (k * 10 + +c) % 97; return k === 1; }
/** Okunan yazıdaki numaralar: [{tur, deger, goster, ac}]. Kimlik numarası (11 hane) bilerek alınmaz; IBAN yalnız sağlaması tutuyorsa kopyalanır (süpheli: 1). */
function belgeNumaralari(metin) {
  const l = [], var_ = new Set(), ekle = o => { const k = o.tur + o.deger; if (!var_.has(k)) { var_.add(k); l.push(o); } }; let m = String(metin || "").replace(/\u00a0/g, " ");
  // yazı okuma IBAN'da O/0, I/1, S/5, B/8 karıştırır: harfler rakama çevrilip sağlamaya bakılır
  m = m.replace(/(^|[^A-Za-z0-9])[TI]R ?([0-9OoIlSB](?: ?[0-9OoIlSB]){23})(?![0-9A-Za-z])/g, (_, on, x) => { const d = "TR" + x.replace(/ /g, "").replace(/[Oo]/g, "0").replace(/[Il]/g, "1").replace(/S/g, "5").replace(/B/g, "8"), ok = ibanDogru(d);
    ekle({tur: "IBAN", deger: d, goster: d.replace(/(.{4})(?=.)/g, "$1 "), supheli: ok ? 0 : 1}); return on + " "; });
  let q; const eposta = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g; while ((q = eposta.exec(m))) ekle({tur: "E-posta", deger: q[0].toLowerCase(), ac: "mailto:" + q[0].toLowerCase()}); m = m.replace(eposta, " ");
  const web = /(?:https?:\/\/|www\.)[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+(?:\/[A-Za-z0-9_\-./?=&%]*)?/gi; while ((q = web.exec(m))) { const a = q[0].replace(/[.,]+$/, ""); ekle({tur: "Adres", deger: a, ac: /^http/i.test(a) ? a : "https://" + a}); } m = m.replace(web, " ");
  const no = /((?:abone|tesisat|m[üu][şs]teri|s[öo]zle[şs]me(?: hesap)?|hizmet|poli[çc]e|dosya|takip|referans|kargo takip|seri)\s*(?:no|numaras[ıi]))\.?\s*[:.]?\s*([A-Z]{0,3}\d[\d\-\/]{3,24})(?!\d)/gi;
  const duz = m.replace(/İ/g, "I"); while ((q = no.exec(duz))) { const ad = q[1].toLocaleLowerCase("tr").replace(/\s+/g, " ").replace(/numaras[ıi]/, "no"), d = q[2].replace(/[\-\/]+$/, ""); if (!/^[1-9]\d{10}$/.test(d)) ekle({tur: ad[0].toLocaleUpperCase("tr") + ad.slice(1), deger: d}); }
  const tel = /(?:^|[^\d.,\/-])((?:\+?90[ .]?)?\(?0?[2-58]\d{2}\)?[ .-]?\d{3}[ .-]?\d{2}[ .-]?\d{2}|444[ .-]?\d[ .-]?\d{3}|444[ .-]?\d{2}[ .-]?\d{2})(?![\d.,\/-]*\d)/gm;
  while ((q = tel.exec(m))) { let d = q[1].replace(/\D/g, ""); if (!/^444\d{4}$/.test(d)) { d = d.replace(/^90(?=\d{10}$)/, "").replace(/^0/, ""); if (d.length !== 10 || !/[ (+.\-]|^0/.test(q[1])) continue; d = "0" + d; }
    ekle({tur: "Telefon", deger: d, goster: d.length === 7 ? d.replace(/(\d{3})(\d)(\d{3})/, "$1 $2 $3") : d.replace(/(\d{4})(\d{3})(\d{2})(\d{2})/, "$1 $2 $3 $4"), ac: "tel:" + d}); }
  return l.slice(0, 40);
}
const belgeNo = b => belgeNumaralari(b.sayfalar.map(s => s.metin || "").join("\n"));
function numaraSayfasi() {
  const l = T.no = belgeNo(belge(S.belge));
  sayfaAc(`<h3>Belgedeki numaralar</h3>${l.length ? l.map((x, j) => `<div class="odeme"><span style="flex:1;min-width:0"><small>${e(x.tur)}</small><b class="nodeger">${e(x.goster || x.deger)}</b>${x.supheli ? `<small class="kotu">Bir hanesi yanlış okunmuş; belgeden bak</small>` : ""}</span>${x.supheli ? "" : `<button data-a="nokopya" data-j="${j}" aria-label="${e(x.tur)} kopyala">${svg("kopya")}Kopyala</button>`}${x.ac ? `<button class="ikinci" data-a="noac" data-j="${j}">${x.tur === "Telefon" ? "Ara" : x.tur === "E-posta" ? "Yaz" : "Aç"}</button>` : ""}</div>`).join("") : `<div class="bilgi" style="margin-top:0">Okunan yazıda IBAN, telefon, e-posta, internet adresi ya da abone numarası bulunamadı.</div>`}
    <div class="not">Okunan yazıdan bulundu; para göndermeden önce belgeyle karşılaştır. IBAN'ın sağlama hanesi denetlenir. Kimlik numarası bilerek gösterilmez.</div>`);
}

// ------------------------------------------------------------------ verilen kopyalar
const verilenDuzelt = l => (Array.isArray(l) ? l : []).filter(v => v && typeof v.kime === "string" && v.kime.trim() && +v.z > 0).map(v => ({z: +v.z, kime: v.kime.trim().slice(0, 80)})).sort((a, b) => b.z - a.z).slice(0, 50);
function verilenEkle(b, kime, z) { b.verilen = verilenDuzelt((b.verilen || []).concat([{z: z || Date.now(), kime}])); simdiKaydet(); }
/** Bir belgenin kopyası kime verildi; id yoksa bütün belgelerinki. */
function verilenSayfasi() {
  const b = belge(S.belge), l = b.verilen || [];
  sayfaAc(`<h3>Kopyası kime verildi?</h3>${l.map((v, j) => `<div class="odeme"><span><b>${e(v.kime)}</b><small>${tarihYaz(v.z)}</small></span><button class="ikinci" data-a="verilensil" data-j="${j}" aria-label="${e(v.kime)} kaydını sil">Sil</button></div>`).join("") || `<div class="not" style="margin-top:0">Kimlik, tapu, ruhsat gibi belgelerin kopyasını kime verdiğini yaz; sonradan hatırlarsın.</div>`}
    <label>Kime, ne için?</label><input type="text" id="f_vk" maxlength="80" placeholder="Ör. Banka, kredi başvurusu"><label>Ne zaman?</label><input type="date" id="f_vz" value="${gunDeger(new Date())}" max="${gunDeger(new Date())}">
    <div class="dugmeler"><button class="dugme ana genis" data-a="verilenekle">Ekle</button></div>`);
}
function verilenlerSayfasi() {
  const l = D.belgeler.flatMap(b => (b.verilen || []).map(v => ({b, v}))).sort((x, y) => y.v.z - x.v.z);
  sayfaAc(`<h3>Verilen kopyalar</h3>${l.slice(0, 200).map(({b, v}) => `<div class="odeme" data-a="mac" data-id="${b.id}"><span><b>${e(v.kime)}</b><small>${e(b.ad)} · ${tarihYaz(v.z)}</small></span>${svg("ileri")}</div>`).join("") || `<div class="bilgi" style="margin-top:0">Henüz kayıt yok. Belge menüsü › <b>Kopyası kime verildi?</b> Filigranlı PDF paylaşınca da kendiliğinden yazılır.</div>`}`);
}

// ------------------------------------------------------------------ belge paketleri
const PAKET_HAZIR = [["Araç dosyası", ["Ruhsat", "Trafik sigortası", "Kasko", "Muayene"]], ["Ev dosyası", ["Tapu ya da kira sözleşmesi", "Deprem sigortası", "Aidat makbuzu"]], ["Kimlik dosyası", ["Kimlik", "Ehliyet", "Pasaport"]], ["Boş paket", []]];
const paketDuzelt = l => (Array.isArray(l) ? l : []).filter(p => p && KIMLIK_KALIP.test(String(p.id))).map(p => ({id: String(p.id), ad: String(p.ad || "Paket").slice(0, 40), l: (Array.isArray(p.l) ? p.l : []).filter(x => x && String(x.ad || "").trim()).map(x => ({ad: String(x.ad).trim().slice(0, 60), id: KIMLIK_KALIP.test(String(x.id || "")) ? String(x.id) : ""})).slice(0, 30)})).slice(0, 40);
const paket = id => (D.paketler || []).find(p => p.id === id);
const paketDolu = p => p.l.map(x => x.id && belge(x.id)).filter(Boolean);
/** Maddeye uyan belge önerisi: maddenin sözcükleri belge adında, son tarih türünde ya da etiketinde geçiyor mu. */
function paketOner(ad) {
  const kel = aramaSade(ad).split(/\s+/).filter(k => k.length > 3 && k !== "sigortasi"), puan = b => { const t = aramaSade([b.ad, b.sonTarih ? b.sonTarih.tur : "", (b.etiket || []).join(" ")].join(" ")); return kel.filter(k => t.includes(k)).length; };
  return D.belgeler.map(b => [b, puan(b)]).sort((x, y) => y[1] - x[1] || y[0].guncel - x[0].guncel);
}
function paketlerSayfasi() {
  const l = D.paketler || [];
  sayfaAc(`<h3>Belge paketleri</h3><div class="not" style="margin-top:0">Bir iş için gereken belgeleri listele; tarananı yerine koy, eksiği gör, hepsini tek PDF gönder.</div>
    ${l.map(p => { const n = paketDolu(p).length; return `<button class="secim" data-a="paketac" data-id="${p.id}">${svg(n && n === p.l.length ? "tamam" : "evrak")}<span>${e(p.ad)}<small>${p.l.length ? n === p.l.length ? "Tamam · " + n + " belge" : `${p.l.length - n} eksik · ${n} hazır` : "Madde yok"}</small></span></button>`; }).join("")}
    <label>Yeni paket</label><div class="cipler sarili">${PAKET_HAZIR.map(([ad], j) => `<button class="cip" data-a="paketyeni" data-j="${j}">${svg("arti")}${ad}</button>`).join("")}</div>`);
}
function paketSayfasi(id) {
  const p = paket(id); if (!p) return paketlerSayfasi(); T.paket = id; const dolu = paketDolu(p), eksik = p.l.length - dolu.length;
  sayfaAc(`<h3>${e(p.ad)}</h3>${p.l.length ? `<div class="not" style="margin:0 0 10px">${eksik ? eksik + " belge eksik." : "Bütün belgeler hazır."}</div>` : ""}
    ${p.l.map((x, j) => { const b = x.id && belge(x.id), cop = !b && x.id && D.cop.some(c => c.id === x.id), g = b && b.sonTarih && !b.sonTarih.tamam ? kalanGun(b.sonTarih.tarih) : NaN;
      return `<div class="odeme ${b ? g < 0 ? "gecik" : g <= 30 ? "yakin" : "" : ""}"><span data-a="paketsec" data-j="${j}" style="flex:1;min-width:0"><b>${b ? "✓ " : ""}${e(x.ad)}</b><small>${b ? e(b.ad) + (g < 0 ? " · süresi bitmiş" : g <= 30 ? " · " + g + " gün kaldı" : "") : cop ? "Belgesi çöp kutusunda" : x.id ? "Belgesi kaldırılmış; yeniden seç" : "Eksik · belge seçmek için dokun"}</small></span><button class="ikinci" data-a="paketmaddesil" data-j="${j}" aria-label="${e(x.ad)} maddesini çıkar">Çıkar</button></div>`; }).join("")}
    <div class="ara-satir" style="margin-top:12px"><input type="text" id="f_pm" maxlength="60" aria-label="Yeni madde" placeholder="Madde ekle: Ör. Fotoğraf"><button class="dugme kucuk" data-a="paketmadde">Ekle</button></div>
    ${dolu.length ? `<div class="dugmeler"><button class="dugme ana genis" data-a="paketpdf">${svg("paylas")}Tek PDF gönder (${dolu.length} belge)</button></div>` : ""}
    <div class="dugmeler"><button class="dugme" data-a="paketad" style="flex:1">${svg("kalem")}Adını değiştir</button><button class="dugme" data-a="paketsil" style="flex:1">${svg("sil")}Paketi sil</button></div><div class="not">Paketi silmek belgeleri silmez.</div>`);
}
function paketSecSayfasi(j) {
  const p = paket(T.paket), x = p && p.l[j]; if (!x) return paketlerSayfasi(); T.paketM = j;
  sayfaAc(`<h3>${e(x.ad)}: hangi belge?</h3>${x.id ? secim("paketbosalt", "sol", "Belgeyi çıkar", "Madde eksik olarak kalır") : ""}<div class="ara-satir"><input class="ara" id="f_para" placeholder="Belge ara…" aria-label="Belge ara"></div><div id="paketl">${paketBelgeListesi("")}</div>`);
}
function paketBelgeListesi(ara) {
  const p = paket(T.paket), x = p.l[T.paketM], l = paketOner(x.ad).filter(([b]) => !ara || belgedeAra(b, ara) !== null);
  return l.slice(0, 60).map(([b, n]) => `<button class="secim" data-a="paketkoy" data-id="${b.id}">${svg(n && !ara ? "yildiz" : "belge")}<span>${e(b.ad)}<small>${n && !ara ? "Uyuyor olabilir · " : ""}${b.sayfalar.length} sayfa · ${tarihYaz(b.guncel)}</small></span></button>`).join("") || `<div class="not">${D.belgeler.length ? "Aramaya uyan belge yok." : "Henüz belge yok; önce tara."}</div>`;
}

// ------------------------------------------------------------------ sayfayı yeniden çek
/** Tarama bitince: yeni çekilen sayfa(lar) eskisinin sırasına girer, eskisi çöp kutusuna gider. Hiç çekilmediyse eski sayfa olduğu gibi kalır. */
function sayfaDegistir() {
  const d = T.degis; T.degis = null; const b = d && belge(d.id); if (!b || !b.sayfalar.includes(d.s)) return false;
  const yeni = b.sayfalar.filter(s => !d.eski.includes(s)); if (!yeni.length) return false;
  b.sayfalar = b.sayfalar.filter(s => !yeni.includes(s)); b.sayfalar.splice(b.sayfalar.indexOf(d.s) + 1, 0, ...yeni);
  const bilgi = b.bilgi ? JSON.parse(JSON.stringify(b.bilgi)) : null, verildi = b.verildi;
  sayfalariSil(b, [d.s]); if (bilgi) { b.bilgi = bilgi; if (verildi) b.verildi = verildi; }          // aynı kâğıt: "ödendi", vade gibi işaretler kalır
  simdiKaydet(); tost("Sayfa yenilendi; eskisi çöp kutusunda.", T.tostGeri); return true;
}
const DUZEN_EYLEM = {
  syeniden: () => { const b = belge(S.belge), s = b.sayfalar[T.secili]; sayfaKapat(); taramaBasla("canli", b.id); T.degis = {id: b.id, s, eski: b.sayfalar.slice()}; },
  sira: () => siraSayfasi(), siraya: d => { D.ayar.sira = d.s; kaydet(); sayfaKapat(); ciz(); tost((SIRALAR.find(x => x[0] === d.s) || SIRALAR[0])[1] + "."); }, gorunum: d => { D.ayar.gorunum = d.g; kaydet(); ciz(); siraSayfasi(); },
  arsiv: () => arsivSayfasi(), arsivac: () => { sayfaKapat(); S.ekran = "liste"; S.klasor = ""; S.ara = ""; S.suz = "arsiv"; ciz(); window.scrollTo(0, 0); }, arsivsus: () => { D.ayar.arsivSor = new Date().getFullYear(); simdiKaydet(); ciz(); },
  arsivyil: d => { sayfaKapat(); D.ayar.arsivSor = new Date().getFullYear(); arsivle(arsivAday(+d.y), true); },
  barsiv: () => { const b = belge(S.belge), ac = !b.arsiv; sayfaKapat(); arsivle([b], ac); },
  secarsiv: () => { const l = D.belgeler.filter(b => S.secim.has(b.id)); if (!l.length) return; S.secim = null; arsivle(l, l.some(b => !b.arsiv)); },
  numaralar: () => numaraSayfasi(), nokopya: d => { const x = T.no[+d.j]; if (yerel("kopyala", x.deger) || (navigator.clipboard && navigator.clipboard.writeText(x.deger))) tost(x.tur + " kopyalandı."); }, noac: d => EYLEM.qrac({u: T.no[+d.j].ac}),
  verilen: () => verilenSayfasi(), verilenler: () => verilenlerSayfasi(),
  verilenekle: () => { const v = $("#f_vk").value.trim(), z = odemeGunuOku("#f_vz"); if (!v) return tost("Kime verdiğini yaz."); if (!z) return tost("Gün bugün ya da daha eski olmalı."); verilenEkle(belge(S.belge), v, z); ciz(); verilenSayfasi(); },
  verilensil: d => { const b = belge(S.belge), once = b.verilen.slice(); b.verilen.splice(+d.j, 1); if (!b.verilen.length) delete b.verilen; simdiKaydet(); ciz(); verilenSayfasi(); tost("Kayıt silindi.", () => { b.verilen = once; simdiKaydet(); ciz(); if (!$("#sayfa").hidden && $("#f_vk")) verilenSayfasi(); }); },
  paketler: () => paketlerSayfasi(), paketac: d => paketSayfasi(d.id),
  paketyeni: d => { const h = PAKET_HAZIR[+d.j], p = {id: "p" + kimlik().replace(/[^a-z0-9]/g, ""), ad: h[1].length ? h[0] : "Yeni paket", l: h[1].map(ad => ({ad, id: ""}))}; D.paketler = (D.paketler || []).concat([p]); simdiKaydet(); T.paket = p.id; if (h[1].length) paketSayfasi(p.id); else DUZEN_EYLEM.paketad(); },
  paketad: () => { const p = paket(T.paket); sayfaAc(`<h3>Paketin adı</h3><input type="text" id="f_pa" maxlength="40" value="${e(p.ad)}"><div class="dugmeler"><button class="dugme ana genis" data-a="paketadkaydet">Kaydet</button></div>`); },
  paketadkaydet: () => { const v = $("#f_pa").value.trim(); if (!v) return tost("Bir ad yaz."); paket(T.paket).ad = v; simdiKaydet(); paketSayfasi(T.paket); },
  paketmadde: () => { const v = $("#f_pm").value.trim(), p = paket(T.paket); if (!v) return tost("Madde adını yaz."); if (p.l.length >= 30) return tost("Bir pakette en çok 30 madde olur."); p.l.push({ad: v, id: ""}); simdiKaydet(); paketSayfasi(p.id); },
  paketmaddesil: d => { const p = paket(T.paket), [x] = p.l.splice(+d.j, 1); simdiKaydet(); paketSayfasi(p.id); tost(`"${x.ad}" çıkarıldı.`, () => { p.l.splice(+d.j, 0, x); simdiKaydet(); if (!$("#sayfa").hidden) paketSayfasi(p.id); }); },
  paketsec: d => paketSecSayfasi(+d.j), paketbosalt: () => { paket(T.paket).l[T.paketM].id = ""; simdiKaydet(); paketSayfasi(T.paket); },
  paketkoy: d => { paket(T.paket).l[T.paketM].id = d.id; simdiKaydet(); paketSayfasi(T.paket); },
  paketpdf: () => { const p = paket(T.paket), l = [...new Set(paketDolu(p))]; if (l.length) tekPdf(l, p.ad); },
  paketsil: () => { const p = paket(T.paket), i = D.paketler.indexOf(p); D.paketler.splice(i, 1); simdiKaydet(); paketlerSayfasi(); tost(`"${p.ad}" silindi.`, () => { D.paketler.splice(i, 0, p); simdiKaydet(); if (!$("#sayfa").hidden) paketlerSayfasi(); }); },
  // son tarih formu: var olan tarihe (yoksa bugüne) yıl ekler
  styil: d => { const t = tarihDuzelt($("#f_st").value.trim()), z = t ? tarihSayi(t) : NaN, s = Number.isFinite(z) ? new Date(z) : new Date(), g = s.getDate(); s.setFullYear(s.getFullYear() + +d.n); if (s.getDate() !== g) s.setDate(0);
    $("#f_st").value = String(s.getDate()).padStart(2, "0") + "." + String(s.getMonth() + 1).padStart(2, "0") + "." + s.getFullYear(); const k = $("#f_tamam"); if (k) k.checked = false; },
};
document.addEventListener("input", ev => { if (ev.target.id === "f_para") $("#paketl").innerHTML = paketBelgeListesi(aramaSade(ev.target.value.trim())); });
