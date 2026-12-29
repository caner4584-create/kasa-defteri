"use strict";
/* Tatlı Cüzdan — arayüz. Veri ve hesaplar veri.js'te. */

const $ = s => document.querySelector(s);
const e = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const S = {fetiket: "", ft1: "", ft2: "", fmin: "", fmax: "", gelismis: false, fkat: "", fhesap: "", sekme: "ozet", ay: ayAnahtar(Date.now()), tur: "tumu", arama: "", acik: {}, gorunum: "liste", gun: 0, donem: "ay", arka: 0};
let F = null;                      // açık formun durumu

const SEKMELER = [["ozet", "Özet", "yuva"], ["islemler", "İşlemler", "liste"], ["planli", "Sabitler", "takvim"], ["analiz", "Analiz", "grafik"], ["daha", "Daha", "nokta"]];
let _donus = null;                 // açık formdan başka sayfaya geçildiyse dönülecek form; iç içe geçişte öncekiler .ust'ta durur
const donusKoy = () => { F.ust = _donus; _donus = F; };
const donusAl = () => { F = _donus; _donus = F.ust || null; delete F.ust; };
/** Kayıt/silme bitti: altta bekleyen form varsa ona döner (yazılanlar kaybolmasın), yoksa kapatır. İşlemi bu arada silinmiş form atlanır. */
function donVeyaKapat() {
  while (_donus && _donus.tip === "islem" && _donus.asil && !D.islemler.includes(_donus.asil)) _donus = _donus.ust || null;
  if (_donus) EYLEM.formadon(); else sayfaKapat();
}
// Simge yardımcıları: ki = kategori dairesi, hi = hesap dairesi, mi = menü karesi, kim = yazı içi küçük simge
const ki = (k, sinif) => { const r = k.renk || katRenk(k.id), i = k.ikon || "";
  return i.startsWith("i:") ? `<div class="ki ${sinif || ""}" style="--r:${r}">${svg(i.slice(2))}</div>` : `<div class="ki emoji ${sinif || ""}" style="--rs:${saydam(r, .2)}">${e(i || "•")}</div>`; };
const hRenk = h => h.renk || HESAP_RENK[h.tur] || "#8D99AE";
const hi = (h, sinif) => `<div class="ki ${sinif || ""}" style="--r:${hRenk(h)}">${svg(HESAP_IKON[h.tur] || "cuzdan")}</div>`;
/** Banka kartı görünümünde hesap: hesabın renginden degrade, kartta çip ve son dört hane. */
function banknot(h, buyuk) {
  const b = hesapBakiye(h.id), r = hRenk(h), son4 = (h.ad.match(/(\d{4})\s*$/) || [])[1], kd = h.tur === "kart" ? kartDurumu(h) : null;
  const ad = h.ad.replace(/\s*·?\s*\d{4}\s*$/, "");
  return `<div class="bn ${buyuk ? "buyuk" : ""}" data-a="hesapdetay" data-id="${h.id}" style="--r:${r};--r2:${karistir(r, "#0B1020", .45)}">
    <div class="bn-ust"><span>${e(ad)}</span>${h.tur === "kart" ? '<i class="bn-cip"></i>' : `<span class="bn-ik">${svg(HESAP_IKON[h.tur] || "cuzdan")}</span>`}</div>
    <div class="bn-alt"><small>${h.tur === "kart" ? "Borç" : "Bakiye"}</small><b>${h.tur === "kart" ? para(Math.max(0, -b)) : (b < 0 ? "−" : "") + para(Math.abs(b))}</b>
      ${buyuk && kd && h.limit > 0 ? `<div class="bn-cubuk"><i style="width:${Math.min(100, kd.borc / h.limit * 100)}%"></i></div><small>Kalan limit ${para(kd.limitKalan)}</small>` : ""}</div>
    ${son4 ? `<em>•••• ${son4}</em>` : ""}</div>`;
}
const mi = (ad, renk) => `<div class="ki kare" style="--r:${renk};--rs:${saydam(renk, .16)}">${svg(ad)}</div>`;
const kim = k => (k.ikon || "").startsWith("i:") ? svg(k.ikon.slice(2)) : e(k.ikon || "") + " ";

/** dugme/is verilirse kutuda bir düğme çıkar (örn. "Geri al") ve kutu daha uzun durur. */
function tost(m, dugme, is) {
  const t = $("#tost"); t.textContent = m; t.hidden = false; t.classList.toggle("dugmeli", !!dugme);
  if (dugme) { const b = document.createElement("button"); b.textContent = dugme; b.onclick = ev => { ev.stopPropagation(); t.hidden = true; is(); guncelDene(); }; t.appendChild(b); }
  clearTimeout(tost._z); tost._z = setTimeout(() => { t.hidden = true; guncelDene(); }, dugme ? 7000 : Math.max(2600, m.length * 55));
}
/** Siler, ekranı yeniler, "Geri al" düğmesi gösterir. */
function silVeSor(l, m, sonra) {
  islemleriSil(l); sonra(); tost(m, "Geri al", () => { const n = silinenGeriAl(l.map(i => i.id)); sonra(); tost(n ? (n === 1 ? "İşlem geri geldi." : n + " işlem geri geldi.") : "Geri alınamadı."); });
}

// ---------------------------------------------------------------- çizim
/** Sığmayan tutarı "92.4…" diye kesmek yerine küçültür; en küçük boyda da sığmıyorsa satıra böler. */
function sigdir(kok) {
  const l = [].filter.call(kok.querySelectorAll(".kh b,.kutu b,.buyuk,.bn-alt b"), x => x.scrollWidth > x.clientWidth + 1 && x.clientWidth > 0)
    .map(x => [x, parseFloat(getComputedStyle(x).fontSize), x.clientWidth / x.scrollWidth]);
  const dar = l.filter(([x, boy, oran]) => boy * oran < 12 && x.closest(".uclu")).map(x => x[0].closest(".uclu"));      // üç kutu yan yana okunmuyorsa alt alta
  for (const u of dar) u.classList.add("altalta");
  for (const [x, boy, oran] of l) { if (dar.includes(x.closest(".uclu"))) continue; x.style.fontSize = Math.max(10.5, Math.floor(boy * oran * 2 - .5) / 2) + "px"; if (x.scrollWidth > x.clientWidth + 1) { x.style.whiteSpace = "normal"; x.style.overflowWrap = "anywhere"; } }
}
function ciz() {
  temaUygula(); if (S.sekme !== "islemler" && S.secim) { S.secim = null; setTimeout(guncelDene, 0); } document.body.classList.toggle("secim-var", !!S.secim);
  $("#alt").innerHTML = SEKMELER.map(s => `<button data-a="sekme" data-s="${s[0]}" class="${S.sekme === s[0] ? "secili" : ""}"><i>${svg(s[2])}</i>${s[1]}</button>`).join("");
  $("#uyg").innerHTML = ({ozet, islemler, planli, analiz, daha})[S.sekme]();
  document.body.classList.toggle("ozet-ekrani", S.sekme === "ozet"); document.body.classList.toggle("genis", S.sekme !== "islemler");
  sigdir($("#uyg")); canlandir();
}

const aySec = () => { const y = S.sekme === "analiz" && S.donem === "yil"; return `<div class="aysec"><button data-a="ay" data-n="${y ? -12 : -1}" aria-label="${y ? "Önceki yıl" : "Önceki ay"}">❮</button><span>${y ? S.ay.slice(0, 4) : ayAdi(S.ay)}</span><button data-a="ay" data-n="${y ? 12 : 1}" aria-label="${y ? "Sonraki yıl" : "Sonraki ay"}">❯</button></div>`; };
const ust = baslik => `<div class="ust"><h1>${baslik}</h1>${aySec()}</div>`;

function islemSatiri(i) {
  const tr = i.t === "transfer", k = tr ? null : kat(i.kat);
  const baslik = tr ? hesap(i.hesap).ad + " → " + hesap(i.hedef).ad : (i.isyeri || i.not || k.ad);
  const alt = (tr ? "Transfer" + (i.not ? " · " + i.not : "") : k.ad + (i.alt ? " › " + i.alt : "") + " · " + hesap(i.hesap).ad) + ((i.etiket || []).length ? " · " + i.etiket.map(x => "#" + x).join(" ") : "");
  const d = new Date(i.zaman);
  const isaret = i.t === "gelir" ? "+" : i.t === "gider" ? "−" : "";
  const tutar = tlMi(i) ? para(i.tutar) : _pf.format(i.tutar) + " " + i.pb;
  return `<div class="satir${S.secim && S.secim.has(i.id) ? " secili" : ""}" data-a="duzenle" data-id="${i.id}">${tr ? `<div class="ki" style="--r:var(--transfer)">${svg("aktar")}</div>` : ki(k)}
    <div class="orta"><b>${e(baslik)}${i.kaynak === "sms" ? '<span class="rozet">SMS</span>' : i.planId ? '<span class="rozet">sabit</span>' : ""}${i.taksit ? `<span class="rozet">${i.taksit.sira}/${i.taksit.toplam}${i.grupTutar && i.kaynak === "sms" ? " oto" : ""}</span>` : ""}${i.yeni ? '<span class="rozet sari">yeni</span>' : ""}${i.fis ? '<span class="rozet">fiş</span>' : ""}${i.ek ? '<span class="rozet">not</span>' : ""}${i.doviz ? `<span class="rozet">${_pf.format(i.doviz.tutar)} ${i.doviz.pb}</span>` : ""}</b><small>${e(alt)}</small></div>
    <div class="sag ${i.t}">${isaret}${tutar}<small>${d.toLocaleTimeString("tr-TR", {hour: "2-digit", minute: "2-digit"})}</small></div></div>`;
}

function planSatiri(x, k, dugmeli) {
  const p = x.p, tk = planTaksit(p, k);
  const gl = p.t === "gelir";
  const durum = x.durum === "odendi" ? `<span class="rozet yesil">${gl ? "geldi" : "ödendi"}</span>`
    : x.durum === "gecikti" ? `<span class="rozet kirmizi">${-x.kalanGun} gün gecikti</span>`
    : `<span class="rozet ${x.kalanGun <= 3 ? "sari" : ""}">${x.kalanGun === 0 ? "bugün" : x.kalanGun + " gün"}</span>`;
  return `<div class="satir"><div data-a="planduzenle" data-id="${p.id}">${ki(kat(p.kat))}</div>
    <div class="orta" data-a="planduzenle" data-id="${p.id}"><b>${e(p.ad)}${durum}${p.yeniTutar ? '<span class="rozet sari">fiyat değişti</span>' : ""}</b>
      <small>${p.tek ? "Tek seferlik · son ödeme " + p.gun + " " + AYLAR[+p.bas.slice(5) - 1] : (x.ay && x.durum === "gecikti" ? AYLAR[+x.ay.slice(5) - 1] + " ayından kaldı · " : "") + (planHer(p) > 1 ? HER_AD[p.her] + ", " + p.gun + " " + AYLAR[+(x.ay || k).slice(5) - 1] : "Her ayın " + p.gun + ". günü")} · ${e(hesap(p.hesap).ad)}${p.tek ? "" : tk ? " · taksit " + tk.sira + "/" + tk.toplam : p.t === "gider" ? " · yılda " + kisa(x.tutar * 12 / planHer(p)) : ""}${p.sonraki && p.sonraki.ay > k ? ` · <b>${AYLAR[+p.sonraki.ay.slice(5) - 1]} ayından itibaren ${kisa(p.sonraki.tutar)}</b>` : ""}</small></div>
    <div class="sag ${p.t}">${para(x.odeme ? x.odeme.tutar : x.tutar)}
      ${dugmeli ? (x.odeme ? `<small><button class="dugme kucuk" data-a="plangeri" data-id="${p.id}">Geri al</button></small>`
                           : `<small><button class="dugme kucuk ana" data-a="planode" data-id="${p.id}" data-k="${x.ay || ""}">${gl ? "Geldi" : "Ödendi"}</button> <button class="dugme kucuk" data-a="planatla" data-id="${p.id}" data-k="${x.ay || ""}">Atla</button></small>`) : ""}</div></div>`;
}

function butceSatiri(b) {
  const top = b.id === "_toplam", k = top ? null : kat(b.id);
  const renk = b.oran >= 1 ? "var(--gider)" : b.oran >= .8 ? "var(--uyari)" : top ? "var(--vurgu)" : katRenk(k.id);
  return `<div class="satir">${top ? `<div class="ki kare">${svg("hedef")}</div>` : ki(k)}<div class="orta"><b>${top ? "Toplam bütçe" : e(k.ad)}${b.oran >= 1 ? `<span class="rozet kirmizi">${kisa(b.harcanan - b.limit)} aşıldı</span>` : ""}</b>
    <div class="cubuk"><i style="width:${Math.min(100, b.oran * 100)}%;background:${renk}"></i></div></div>
    <div class="sag ${b.oran >= 1 ? "gider" : ""}">${kisa(b.harcanan)}<small>/ ${kisa(b.limit)}${b.devir > 0 ? ` <span title="geçen aydan devreden">(+${kisa(b.devir)})</span>` : ""}</small></div></div>`;
}

// ---- grafikler (SVG) ----
function halka(dokum, toplam, bosMetin) {
  if (!dokum.length) return bos("pasta", bosMetin || "Bu ayda gider yok.");
  const r = 58, c = 2 * Math.PI * r; let ofs = 0;
  const liste = dokum.length > 6 ? [...dokum.slice(0, 5), {id: null, tutar: dokum.slice(5).reduce((t, o) => t + o.tutar, 0)}] : dokum;
  const renk = o => o.id ? katRenk(o.id) : "#8D99AE";
  const dilim = liste.map(o => { const u = o.tutar / toplam * c; const s = `<circle r="${r}" cx="80" cy="80" fill="none" stroke="${renk(o)}" stroke-width="18" stroke-dasharray="${Math.max(u - 2.5, .5)} ${c}" stroke-dashoffset="${-ofs}" transform="rotate(-90 80 80)"/>`; ofs += u; return s; }).join("");
  const efs = liste.map(o => `<div ${o.id ? `data-a="katdetay" data-id="${o.id}"` : ""}><i style="background:${renk(o)}"></i><span>${o.id ? e(kat(o.id).ad) : "Diğerleri"}</span><b>${kisa(o.tutar)}</b><em>%${Math.round(o.tutar / toplam * 100)}</em></div>`).join("");
  return `<div class="grafikli" style="display:flex;align-items:center"><svg class="grafik" viewBox="0 0 160 160" style="flex:0 0 112px;width:112px"><circle r="${r}" cx="80" cy="80" fill="none" class="s-zemin" stroke-width="18"/>${dilim}
    <text x="80" y="74" text-anchor="middle">Toplam</text><text x="80" y="93" text-anchor="middle" class="g-yazi" style="font-size:15px;font-weight:700">${kisa(toplam)}</text></svg>
    <div class="dilimler">${efs}</div></div>`;
}

function sutunlar(seri) {
  const enCok = Math.max(1, ...seri.map(s => Math.max(s.gelir, s.gider))), G = 320, Y2 = 112, gen = G / seri.length;
  const izgara = [.25, .5, .75, 1].map(o => `<line x1="0" y1="${130 - o * Y2}" x2="${G}" y2="${130 - o * Y2}" class="g-cizgi" stroke-dasharray="2 4"/>`).join("");
  const b = seri.map((s, j) => {
    const x = j * gen + gen / 2, hg = s.gelir / enCok * Y2, hd = s.gider / enCok * Y2, sec = s.ay === S.ay;
    return `${sec ? `<rect x="${x - gen / 2 + 3}" y="6" width="${gen - 6}" height="146" rx="10" class="g-zemin" opacity=".6"/>` : ""}
      <rect x="${x - 12}" y="${130 - hg}" width="10" height="${Math.max(hg, s.gelir ? 2 : 0)}" rx="4" class="g-gelir"/><rect x="${x + 2}" y="${130 - hd}" width="10" height="${Math.max(hd, s.gider ? 2 : 0)}" rx="4" class="g-gider"/>
      <text x="${x}" y="146" text-anchor="middle" ${sec ? 'class="g-yazi" style="font-weight:600"' : ""}>${AYLAR[+s.ay.slice(5) - 1].slice(0, 3)}</text>`;
  }).join("");
  return `<svg class="grafik" viewBox="0 0 ${G} 152">${izgara}<line x1="0" y1="130" x2="${G}" y2="130" class="g-cizgi"/>${b}<text x="0" y="14">${kisa(enCok)}</text></svg>
    <div class="efsane"><div><i style="background:var(--gelir)"></i>Gelir</div><div><i style="background:var(--gider)"></i>Gider</div></div>`;
}

function cizgiler(bu, onceki) {
  const enCok = Math.max(1, ...bu.filter(v => v != null), ...onceki.filter(v => v != null)), G = 320, Y2 = 104, n = Math.max(bu.length, onceki.length, 2);
  const nokta = (v, j) => [(j / (n - 1) * G), (118 - v / enCok * Y2)];
  const yol = d => { let s = ""; d.forEach((v, j) => { if (v != null) { const p = nokta(v, j); s += (s ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); } }); return s; };
  const dolu = bu.map((v, j) => v == null ? null : j).filter(j => j != null), son = dolu.length ? dolu[dolu.length - 1] : -1;
  const alan = son > 0 ? `<path d="${yol(bu)}L${nokta(0, son)[0].toFixed(1)} 118L0 118Z" fill="url(#alan)"/>` : "";
  const uc = son >= 0 ? nokta(bu[son], son) : null;
  return `<svg class="grafik" viewBox="0 0 ${G} 134"><defs><linearGradient id="alan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--gider);stop-opacity:.32"/><stop offset="1" style="stop-color:var(--gider);stop-opacity:0"/></linearGradient></defs>
    ${[.5, 1].map(o => `<line x1="0" y1="${118 - o * Y2}" x2="${G}" y2="${118 - o * Y2}" class="g-cizgi" stroke-dasharray="2 4"/>`).join("")}<line x1="0" y1="118" x2="${G}" y2="118" class="g-cizgi"/>
    ${alan}<path d="${yol(onceki)}" fill="none" class="s-solgun" stroke-width="1.8" stroke-dasharray="4 4" opacity=".7"/><path d="${yol(bu)}" fill="none" class="s-gider" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
    ${uc ? `<circle cx="${uc[0].toFixed(1)}" cy="${uc[1].toFixed(1)}" r="4.5" class="g-gider s-kart" stroke-width="2"/>` : ""}
    <text x="0" y="12">${kisa(enCok)}</text><text x="0" y="131">1</text><text x="${G}" y="131" text-anchor="end">${n}</text></svg>
    <div class="efsane"><div><i style="background:var(--gider)"></i>${ayAdi(S.ay)}</div><div><i style="background:var(--solgun)"></i>${ayAdi(ayKaydir(S.ay, -1))}</div></div>`;
}
const bos = (ikon, metin) => `<div class="bos"><div class="ki">${svg(ikon)}</div>${metin}</div>`;

/** Ayın günlük gider sütunları (özet ekranı). */
function gunlukSutun(k) {
  const n = aydakiGun(k), g = new Array(n).fill(0), bugun = ayAnahtar(Date.now()) === k ? new Date().getDate() : 0;
  for (const i of ayIslemleri(k)) if (i.t === "gider" && tlMi(i)) g[new Date(i.zaman).getDate() - 1] += i.tutar;
  // Tek bir büyük gün (kira günü gibi) öteki günleri ezmesin: ölçek ikinci en büyük güne göre kurulur, taşan sütun kırpılır.
  const sirali = [...g].sort((a, b) => b - a), G = 320, gen = G / n;
  const enCok = Math.max(1, sirali[1] > 0 && sirali[0] > sirali[1] * 2.2 ? sirali[1] * 1.5 : sirali[0]);
  for (let j = 0; j < n; j++) g[j] = Math.min(g[j], enCok);
  return `<svg class="grafik" viewBox="0 0 ${G} 64" style="margin-top:12px">${g.map((v, j) => `<rect x="${(j * gen + 1.5).toFixed(1)}" y="${(50 - Math.max(v / enCok * 46, 2)).toFixed(1)}" width="${(gen - 3).toFixed(1)}" height="${Math.max(v / enCok * 46, 2).toFixed(1)}" rx="${Math.min(3, (gen - 3) / 2).toFixed(1)}" class="${j + 1 === bugun ? "g-vurgu" : v ? "g-gider" : "g-zemin"}" ${v && j + 1 !== bugun ? 'opacity=".75"' : ""}/>`).join("")}
    <text x="0" y="62">1</text><text x="${G / 2}" y="62" text-anchor="middle">${Math.round(n / 2)}</text><text x="${G}" y="62" text-anchor="end">${n}</text></svg>`;
}
/** Haftanın günlerine göre gider. */
function haftaSutun(giderler) {
  const g = new Array(7).fill(0); for (const i of giderler) g[(new Date(i.zaman).getDay() + 6) % 7] += i.tutar;
  const enCok = Math.max(1, ...g), enJ = g.indexOf(Math.max(...g));
  return `<svg class="grafik" viewBox="0 0 320 118">${g.map((v, j) => { const x = j * 320 / 7 + 320 / 14, h = Math.max(v / enCok * 78, 3);
    return `<rect x="${x - 13}" y="${96 - h}" width="26" height="${h}" rx="8" class="${v && j === enJ ? "g-vurgu" : "g-zemin"}"/>${v ? `<text x="${x}" y="${90 - h}" text-anchor="middle" ${j === enJ ? 'class="g-yazi" style="font-weight:600"' : ""}>${_kf.format(Math.round(v))}</text>` : ""}<text x="${x}" y="112" text-anchor="middle">${["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"][j]}</text>`; }).join("")}</svg>`;
}
/** Tasarruf halkası: gelirin ne kadarı harcandı. */
function tasarrufHalka(o) {
  const r = 34, c = 2 * Math.PI * r, oran = o.gelir > 0 ? Math.min(1, o.gider / o.gelir) : (o.gider > 0 ? 1 : 0), tas = o.gelir > 0 ? Math.round(o.net / o.gelir * 100) : null;
  return `<div class="grafikli" style="display:flex;align-items:center"><svg class="grafik" viewBox="0 0 88 88" style="flex:0 0 92px;width:92px"><circle r="${r}" cx="44" cy="44" fill="none" stroke-width="9" style="stroke:var(--gelir)" opacity="${o.gelir > 0 ? .9 : .15}"/>
    <circle r="${r}" cx="44" cy="44" fill="none" stroke-width="9" stroke-linecap="round" class="s-gider" stroke-dasharray="${oran * c} ${c}" transform="rotate(-90 44 44)" opacity="${oran ? 1 : 0}"/>
    <text x="44" y="42" text-anchor="middle" style="font-size:8px">Tasarruf</text><text x="44" y="56" text-anchor="middle" class="g-yazi" style="font-size:14px;font-weight:700">${tas == null ? "—" : "%" + tas}</text></svg>
    <div class="dilimler"><div><i style="background:var(--gelir)"></i><span>Gelir</span><b>${para(o.gelir)}</b></div><div><i style="background:var(--gider)"></i><span>Gider</span><b>${para(o.gider)}</b></div>
      <div><i style="background:var(--solgun)"></i><span>Net</span><b class="${o.net < 0 ? "gider" : "gelir"}">${o.net < 0 ? "−" : "+"}${para(Math.abs(o.net))}</b></div></div></div>`;
}

// ---------------------------------------------------------------- ekranlar
const OZET_BOLUMLERI = [["tespit", "Tespitler"], ["hesap", "Hesaplar"], ["borc", "Borç ve alacak"], ["kart", "Kredi kartları"], ["bekleyen", "Bekleyen sabit ödemeler"], ["dagilim", "Harcama dağılımı"], ["butce", "Bütçeler"], ["hedef", "Birikim hedefleri"], ["son", "Son işlemler"]];
const gor = a => !(D.ayar.gizli || {})[a];
function ozet() {
  const o = ayOzeti(S.ay), il = ayIslemleri(S.ay), dokum = kategoriDokumu(il, "gider");
  const th = aySonuTahmini(S.ay), buAy = S.ay === ayAnahtar(Date.now());
  const planlar = ayPlanlari(S.ay), bekleyen = planlar.filter(x => x.durum !== "odendi");
  const butceler = butceDurumu(S.ay), son = [...il].sort((a, b) => b.zaman - a.zaman).slice(0, 5);
  const gecen = ayOzeti(ayKaydir(S.ay, -1)).gider, deg = gecen > 0 ? Math.round((o.gider / gecen - 1) * 100) : null;
  const bo = borcOzeti(), varlik = toplamVarlik(), ayKisa = AYLAR[+S.ay.slice(5) - 1];
  const apk = yerel("apkBekleyen"), hb = harcanabilir(S.ay), tb = butceler.find(b => b.id === "_toplam");
  const saat = new Date().getHours(), selam = saat < 6 ? "İyi geceler" : saat < 12 ? "Günaydın" : saat < 18 ? "İyi günler" : "İyi akşamlar";
  const hizli = (a, ikon, ad, renk, ek) => `<button class="hz" data-a="${a}" ${ek || ""}><i style="--r:${renk}">${svg(ikon)}</i>${ad}</button>`;
  const ic = gor("tespit") ? icgoruler(S.ay) : [];
  return `<div class="ust"><div><small class="solgun" style="font-size:13px">${selam}</small><h1>Tatlı Cüzdan</h1></div>${aySec()}</div>
  ${_bozuk ? '<div class="serit kirmizi"><span>Kayıt dosyası okunamadı; eski dosyaya dokunulmadı. Yedeğin varsa Daha → Yedekten geri yükle.</span><button class="dugme kucuk" data-a="sifirdanbasla">Sıfırdan başla</button></div>' : ""}
  <div class="kahraman">
    <div style="display:flex;justify-content:space-between;align-items:center"><small>Toplam varlık</small>${hb && buAy ? `<span class="hb ${hb.kalan < 0 ? "kotu" : ""}" data-a="hbbilgi">${hb.kalan >= 0 ? "Bugün " + kisa(Math.floor(hb.gunluk)) : "Sınır aşıldı"}</span>` : ""}</div>
    <div class="buyuk">${varlik < 0 ? "−" : ""}${para(Math.abs(varlik))}</div>
    <div class="kh"><div><i>${svg("asagi")}</i><span><small>${ayKisa} geliri</small><b>${para(o.gelir)}</b></span></div>
      <div><i>${svg("yukari")}</i><span><small>${ayKisa} gideri</small><b>${para(o.gider)}</b></span></div></div></div>
  <div class="hizlilar">${hizli("hizligider", "yukari", "Gider", "#EF5B6B")}${hizli("hizligelir", "asagi", "Gelir", "#34C77B")}${hizli("hizlitransfer", "aktar", "Transfer", "#5B8DEF")}${hizli("sekme", "takvim", "Sabitler", "#A07CF5", 'data-s="planli"')}</div>
  ${apk ? `<div class="serit" data-a="apkkur">${svg("indir")}<span><b>Yeni sürüm hazır</b> · kurmak için dokun</span>${svg("ileri")}</div>` : ""}
  ${yerel("bildirimErisimiVar") === false && !D.ayar.otoGizle ? `<div class="serit">${svg("simsek")}<span data-a="otomatik"><b>Otomatik okuma kapalı</b> · açmak için dokun</span><button class="dugme kucuk" data-a="otogizle">Gizle</button></div>` : ""}
  ${yenilikSeridi()}${baslarken()}${gozdenGecir()}${buAy ? (n => n ? `<div class="serit" data-a="ciftler">${svg("iade")}<span><b>${n} çift kayıt olabilir</b> · bakmak için dokun</span>${svg("ileri")}</div>` : "")(ciftKayitlar().length) : ""}${buAy ? (yilKarti() || yeniYilKarti()) + raporKarti() : ""}${yedekUyari()}
  ${buAy ? bekliyorSeridi() + garantiSeridi() + istekSeridi() : ""}${gor("bekleyen") && buAy ? gecikenKarti() : ""}
  <div class="kart" style="margin-top:14px">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div><small class="solgun">${ayAdi(S.ay)} harcaması</small>
      <div class="buyuk" style="font-size:28px">${para(o.gider)}</div></div>
      ${deg != null && o.gider > 0 && Math.abs(deg) >= 1 && !(buAy && new Date().getDate() < 8 && deg < 0) ? `<span class="rozet ${deg > 0 ? "kirmizi" : "yesil"}" style="font-size:12px;padding:5px 9px;border-radius:10px;margin-top:4px">${deg > 0 ? "▲" : "▼"} %${Math.abs(deg)}</span>` : ""}</div>
    ${o.gider > 0 ? gunlukSutun(S.ay) : `<div class="bos" style="padding:16px 4px 6px">${buAy ? "Bu ay henüz gider yok." : "Bu ayda gider yok."}${buAy ? '<br><span style="font-size:13.5px">Kartla harcama yapınca kendiliğinden eklenir ya da yukarıdaki Gider düğmesine dokun.</span>' : ""}</div>`}
    ${tb && buAy && haftalikButce() ? (hf => `<div style="margin-top:12px"><div style="display:flex;justify-content:space-between;font-size:12.5px"><span class="solgun">Bu hafta (${hf.gunSay}/${hf.haftaGun} gün)</span><span class="${hf.oran >= 1 ? "gider" : ""}">${kisa(hf.harcanan)} / ${kisa(hf.pay)}</span></div><div class="cubuk"><i style="width:${Math.min(100, hf.oran * 100)}%;background:${hf.oran >= 1 ? "var(--gider)" : hf.oran >= .8 ? "var(--uyari)" : "var(--gelir)"}"></i></div></div>`)(haftalikButce()) : ""}
    ${tb ? `<div style="margin-top:12px"><div style="display:flex;justify-content:space-between;font-size:12.5px"><span class="solgun">Aylık bütçe${tb.devir > 0 ? " (+" + kisa(tb.devir) + " devir)" : ""}</span><span class="${tb.oran >= 1 ? "gider" : ""}">${kisa(tb.harcanan)} / ${kisa(tb.limit)}</span></div><div class="cubuk"><i style="width:${Math.min(100, tb.oran * 100)}%;background:${tb.oran >= 1 ? "var(--gider)" : tb.oran >= .8 ? "var(--uyari)" : "var(--vurgu)"}"></i></div></div>` : ""}
    <div class="not">${hb && buAy ? (hb.kalan >= 0 ? `Ay sonuna ${hb.kalanGun} gün, kalan <b style="color:var(--yazi)">${kisa(hb.kalan)}</b>. ` : `${hb.kaynak === "butce" ? "Bütçeni" : "Gelirini"} <b class="gider">${kisa(-hb.kalan)}</b> ${hb.bekleyen > 0.5 ? (-hb.kalan > hb.bekleyen + .5 ? "aşıyorsun" : "aşacaksın") + ` (ödenmemiş ${kisa(hb.bekleyen)} sabit ödeme dahil). ` : "aştın. "}`) : ""}${th && o.gider > 0 ? `Ay sonu tahmini <b style="color:var(--yazi)">${kisa(th.tahmin)}</b>.` : o.gider > 0 ? `${il.filter(i => i.t === "gider").length} gider.` : ""}</div></div>
  ${ic.length ? `<h2>Tespitler</h2><div class="tespitler">${ic.map(x => `<div class="tsp" data-a="${x.eylem}" data-s="${x.veri || ""}" data-id="${x.veri || ""}">${mi(x.ikon, x.renk)}<p>${x.metin}</p></div>`).join("")}</div>` : ""}
  ${gor("hesap") ? `<h2>Hesaplar <a data-a="hesaplar">Tümü</a></h2>
  <div class="hesaplar">${D.hesaplar.map(h => banknot(h)).join("")}
    <div class="hk ekle" data-a="hesapyeni">${svg("arti")}Hesap ekle</div></div>` : ""}
  ${gor("borc") && bo.alacak + bo.borc > 0.5 ? `<div class="kart liste" style="margin-top:12px"><div class="satir" data-a="borclar">${mi("kisiler", "#5B8DEF")}<div class="orta"><b>Borç ve alacak</b><small>Alacak ${para(bo.alacak)} · borç ${para(bo.borc)}</small></div><div class="sag solgun">${svg("ileri")}</div></div></div>` : ""}
  ${gor("kart") ? kartlarKarti() : ""}
  ${buAy ? yaklasanSatiri() : ""}
  ${gor("bekleyen") && bekleyen.length ? `<h2>${bekleyen.every(x => x.p.t === "gelir") ? "Beklenen sabit gelirler" : "Bekleyen sabit ödemeler"} <a data-a="sekme" data-s="planli">Tümü</a></h2><div class="kart liste">${bekleyen.slice(0, 4).map(x => planSatiri(x, S.ay, true)).join("")}</div>` : ""}
  ${gor("dagilim") ? `<h2>Harcama dağılımı ${dokum.length ? '<a data-a="sekme" data-s="analiz">Analiz</a>' : ""}</h2><div class="kart">${halka(dokum, o.gider)}</div>` : ""}
  ${gor("butce") && butceler.filter(b => b.id !== "_toplam").length ? `<h2>Bütçeler <a data-a="butceler">Düzenle</a></h2><div class="kart liste">${butceler.filter(b => b.id !== "_toplam").slice(0, 4).map(butceSatiri).join("")}</div>` : ""}
  ${gor("hedef") && D.hedefler.length ? `<h2>Birikim hedefleri <a data-a="hedefler">Tümü</a></h2><div class="kart liste">${D.hedefler.slice(0, 3).map(hedefSatiri).join("")}</div>` : ""}
  ${gor("son") ? `<h2>Son işlemler ${son.length ? '<a data-a="sekme" data-s="islemler">Tümü</a>' : ""}</h2><div class="kart liste">${son.length ? son.map(islemSatiri).join("") : bos("cuzdan", "Henüz işlem yok.<br>Yukarıdaki Gider ya da Gelir düğmesiyle ilk işlemini ekle.")}</div>` : ""}`;
}

/** Takvimin altında: harcama yapılmayan günler. */
function harcamasizYazi(k) {
  const r = harcamasizGunler(k); if (!r || r.gun < 3) return ""; const bu = k === ayAnahtar(Date.now());
  return `<div class="not">${r.sayi ? `${bu ? "Bu ay" : ayAdi(k) + " ayında"} ${r.gun} günün <b style="color:var(--yazi)">${r.sayi} gününde</b> hiç harcama yok.${r.enUzun > 1 ? ` Üst üste en çok ${r.enUzun} gün.` : ""}${bu && r.seri > 1 ? ` Şu an ${r.seri} gündür harcamadın.` : ""}` : "Kayıtlı her günde harcama var."} Sabit ödemeler sayılmaz.</div>`;
}
/** Ay değişince ödenmemiş kalan sabit ödemeler (yalnız bir önceki ay). */
function gecikenKarti() {
  const l = gecikenler(); if (!l.length) return "";
  return `<h2>${AYLAR[+l[0].ay.slice(5) - 1]} ayından kalan <span>${l.length}</span></h2><div class="kart liste">${l.map(x => planSatiri(x, x.ay, true)).join("")}</div><div class="not">Ödediysen "Ödendi" de; o ay ödeme yoksa "Atla".</div>`;
}
/** Yıl dönümünde (25 Aralık – 20 Ocak): yeni tutarları yazma ve yeni yılın belli yükü. */
function yeniYilKarti() {
  const d = new Date(), y = d.getMonth() === 11 && d.getDate() >= 25 ? d.getFullYear() + 1 : d.getMonth() === 0 && d.getDate() <= 20 ? d.getFullYear() : 0;
  if (!y || D.ayar.yeniYilGoruldu === y || !D.planlar.some(p => p.aktif !== false && !p.tek)) return "";
  return `<div class="kart" style="margin-top:14px"><div style="display:flex;justify-content:space-between;align-items:center"><b>${y} hazırlığı</b><button class="dugme kucuk" data-a="yeniyilkapat">Kapat</button></div>
    <div class="not">Kira, aidat, maaş değişiyorsa yeni tutarları şimdiden yaz; ayı gelince kendiliğinden geçer.</div><div class="dugmeler"><button class="dugme ana" data-a="tutarlar" style="flex:1">Yeni tutarlar</button><button class="dugme" data-a="yilyuku" data-k="${y}" style="flex:1">${y} yılına bakış</button></div></div>`;
}
/** Özet ekranında tek satır: önümüzdeki 30 günde çıkacak para. Dokununca ayrıntı. */
function yaklasanSatiri() {
  const l = yaklasanlar(), cik = l.filter(x => x.yon === "cikis" && x.toplamaGirer); if (!cik.length) return "";
  const t = cik.reduce((a, x) => a + x.tutar, 0), gec = l.filter(x => x.gecikti).length, na = nakitAkisi();
  return `<div class="kart liste" style="margin-top:12px"><div class="satir" data-a="yaklasan">${mi("takvim", "#A07CF5")}<div class="orta"><b>Önümüzdeki 30 gün</b><small>${cik.length} ödeme${gec ? ` · <span class="gider">${gec} gecikmiş</span>` : ""} · ilki ${e(gunAyKisa(cik[0].vade))}${na.eksiTarih ? ` · <span class="gider">${e(gunAyKisa(na.eksiTarih))}'da para yetmeyebilir</span>` : ""}</small></div><div class="sag gider">${kisa(t)}</div></div></div>`;
}
const gunAyKisa = v => new Date(v).toLocaleDateString("tr-TR", {day: "numeric", month: "long"});
function yaklasanAc() {
  const l = yaklasanlar(), cik = l.filter(x => x.yon === "cikis" && x.toplamaGirer), gir = l.filter(x => x.yon === "giris");
  const ct = cik.reduce((a, x) => a + x.tutar, 0), gt = gir.reduce((a, x) => a + x.tutar, 0), na = nakitAkisi();
  const isaret = v => (v < 0 ? "−" : "") + kisa(Math.abs(v));
  const bugun = new Date().setHours(0, 0, 0, 0), ETK = {plan: "Sabit", kart: "Kart", taksit: "Taksit", borc: "Borç"};
  const gunler = {}; for (const x of l) (gunler[tarihDeger(x.vade)] = gunler[tarihDeger(x.vade)] || []).push(x);
  sayfaAc(baslik("Önümüzdeki 30 gün") + `<div class="uclu" style="grid-template-columns:1fr 1fr">
      <div class="kutu"><small>Çıkacak</small><b class="gider">${kisa(ct)}</b></div><div class="kutu"><small>Gelecek</small><b class="gelir">${kisa(gt)}</b></div></div>
    <div class="kart" style="margin-top:10px"><div style="display:flex;justify-content:space-between;font-size:14px"><span class="solgun">Hesaplarındaki para (kart hariç)</span><b>${isaret(na.simdi)}</b></div>
      <div style="display:flex;justify-content:space-between;font-size:14px;margin-top:6px"><span class="solgun">30 gün sonra tahmini</span><b class="${na.son < 0 ? "gider" : ""}">${isaret(na.son)}</b></div>
      ${na.eksiTarih ? `<div class="not gider" style="margin-top:8px">${e(gunAyKisa(na.eksiTarih))} civarı para yetmeyebilir (en düşük ${isaret(na.enDusuk)}). Bir ödemeyi öne/arkaya almayı ya da hesaplar arası aktarmayı düşün.</div>` : `<div class="not" style="margin-top:8px">En düşük ${isaret(na.enDusuk)} (${e(gunAyKisa(na.enDusukTarih))}). Günlük market, yakıt gibi değişken harcamalar tahmine girmez.</div>`}</div>
    ${Object.entries(gunler).map(([g, xs]) => { const kg = Math.round((new Date(g + "T00:00").getTime() - bugun) / 86400000);
      return `<h2 style="margin-top:14px">${e(gunAyKisa(xs[0].vade))} <span class="solgun" style="font-weight:500;font-size:13px">${kg < 0 ? -kg + " gün geçti" : kg === 0 ? "bugün" : kg === 1 ? "yarın" : kg + " gün sonra"}</span></h2>
      <div class="kart liste">${xs.map(x => `<div class="satir"><div class="orta"><b>${e(x.ad)}</b><small>${ETK[x.tur]}${x.gecikti ? ' · <span class="gider">gecikti</span>' : ""}${x.toplamaGirer ? "" : " · kart ekstresine yansır"}${x.tahmini ? " · şimdiye kadarki harcamayla; kesime kadar artabilir" : ""}</small></div><div class="sag ${x.yon === "giris" ? "gelir" : x.toplamaGirer ? "gider" : "solgun"}">${x.yon === "giris" ? "+" : "−"}${kisa(x.tutar)}</div></div>`).join("")}</div>`; }).join("") || '<div class="bos">Önümüzdeki 30 günde beklenen ödeme yok.</div>'}
    <div class="not">Sabit ödemeler, kart ekstreleri (kesilmiş olan ve 30 gün içinde ödenecek sıradaki), taksitler ve vadeli borç/alacaklar. Kart taksitleri ekstreyle ödendiği için toplama ayrıca eklenmez.</div>`);
}

/** Yeni ayın ilk 10 gününde geçen ayın raporu; kapatılınca o ay için bir daha çıkmaz. */
function raporKarti() {
  const bu = ayAnahtar(Date.now()), k = ayKaydir(bu, -1);
  if (new Date().getDate() > 10 || D.ayar.raporGoruldu === k) return "";
  const r = ayRaporu(k); if (!r) return "";
  const ad = AYLAR[+k.slice(5) - 1];
  return `<div class="kart" style="margin-top:14px"><div style="display:flex;justify-content:space-between;align-items:center"><b>${ad} raporu</b><button class="dugme kucuk" data-a="raporkapat">Kapat</button></div>
    <div class="uclu" style="margin-top:10px"><div class="kutu"><small>Gelir</small><b class="gelir">${kisa(r.o.gelir)}</b></div><div class="kutu"><small>Gider</small><b class="gider">${kisa(r.o.gider)}</b></div><div class="kutu"><small>Net</small><b class="${r.o.net < 0 ? "gider" : "gelir"}">${r.o.net < 0 ? "−" : "+"}${kisa(Math.abs(r.o.net))}</b></div></div>
    <div class="not">${r.degisim != null ? `Gider bir önceki aya göre <b class="${r.degisim > 0 ? "gider" : "gelir"}">${r.degisim > 0 ? "%" + r.degisim + " fazla" : "%" + -r.degisim + " az"}</b>. ` : ""}${r.ilk.length ? "En çok: " + r.ilk.map(x => e(kat(x.id).ad) + " " + kisa(x.tutar)).join(", ") + ". " : ""}${r.butceSay ? (r.asan.length ? `<b class="gider">${r.asan.length} bütçe aşıldı</b> (${r.asan.map(x => x.id === "_toplam" ? "toplam" : e(kat(x.id).ad)).join(", ")}).` : "Bütün bütçelerin içinde kaldın.") : ""}</div>
    <div class="dugmeler"><button class="dugme" data-a="kapanis" data-k="${k}" style="flex:1">Ay kapanışı</button><button class="dugme" data-a="raporgit" data-k="${k}" style="flex:1">Ayrıntılı analiz</button>${typeof Y.resimPaylas === "function" ? `<button class="dugme" data-a="raporresim" data-k="${k}">${svg("paylas")}Paylaş</button>` : ""}</div></div>`;
}
/** Ocak ayında geçen yılın özeti için kart. */
function yilKarti() {
  const d = new Date(), y = d.getFullYear() - 1; if (d.getMonth() > 0 || D.ayar.yilGoruldu === y) return ""; const r = yilOzeti(y); if (!r) return "";
  return `<div class="kart" style="margin-top:14px"><div style="display:flex;justify-content:space-between;align-items:center"><b>${y} nasıl geçti?</b><button class="dugme kucuk" data-a="yilkapat">Kapat</button></div>
    <div class="not">${para(r.gider)} harcadın${r.kat.length ? `, en çok ${e(kat(r.kat[0].id).ad)}` : ""}. ${r.eksik ? `Kayıtların ${AYLAR[+r.ilkAy.slice(5) - 1]} ayından başlıyor.` : ""}</div><div class="dugmeler"><button class="dugme ana" data-a="yilozet" data-k="${y}" style="flex:1">Yılın özetini gör</button></div></div>`;
}
/** 30'dan çok işlem varken hiç yedek alınmadıysa ya da son yedek 30 günü geçtiyse hatırlatır. */
function yedekUyari() {
  const gun = D.ayar.sonYedek ? Math.floor((Date.now() - D.ayar.sonYedek) / 86400000) : null;
  if (D.ayar.otoYedek || D.islemler.length < 30 || (gun != null && gun < 30) || (D.ayar.yedekErtele && Date.now() < D.ayar.yedekErtele)) return "";
  return `<div class="serit">${svg("kayit")}<span><b>${gun == null ? "Henüz yedek almadın" : "Son yedek " + gun + " gün önce"}</b></span><button class="dugme kucuk ana" data-a="yedek">Yedek al</button><button class="dugme kucuk" data-a="yedekertele">Sonra</button></div>`;
}
/** İlk kullanım rehberi: henüz işlem yokken üç adım. */
function baslarken() {
  if (D.ayar.basladi || D.islemler.length) return "";
  const adim = (tamam, a, baslik, alt) => `<div class="satir" data-a="${a}" data-s="planli"><div class="ki kare" style="${tamam ? "--r:#34C77B;--rs:rgba(52,199,123,.16)" : ""}">${svg(tamam ? "tamam" : "ileri")}</div><div class="orta"><b>${baslik}</b><small style="white-space:normal">${alt}</small></div></div>`;
  return `<div class="kart liste" style="margin-top:14px"><div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0 4px"><b>Başlarken</b><button class="dugme kucuk" data-a="basladi">Gizle</button></div>
    ${adim(D.hesaplar.some(h => +h.bas), "hesaplar", "Hesaplarındaki parayı gir", "Nakit, banka ve kart bakiyeni yaz; toplam varlığın doğru görünsün.")}
    ${adim(D.planlar.length > 0, "sekme", "Sabit ödemelerini ekle", "Kira, kredi taksiti, fatura, abonelik. Vadesi gelince hatırlatılır.")}
    ${adim(yerel("bildirimErisimiVar") === true, "otomatik", "Otomatik okumayı aç", "Banka mesajlarındaki harcamalar kendiliğinden eklensin.")}
    ${adim(Object.values(D.butceler).some(x => x > 0), "butceler", "Aylık bütçeni koy", "Ayda ne kadar harcamak istediğini yaz; her gün ne kadar harcayabileceğini görürsün.")}
    ${adim(false, "iceaktar", "Eski kayıtların varsa içeri al", "Excel ya da bankadan indirdiğin tablo (CSV) dosyasını seç; sütunları kendisi eşler.")}</div>`;
}
/** Otomatik eklenen, henüz bakılmamış işlemler. */
function gozdenGecir() {
  const l = D.islemler.filter(i => i.yeni && (!i.taksit || i.taksit.sira === 1)).sort((a, b) => b.zaman - a.zaman);
  if (!l.length) return "";
  return `<div class="kart liste" style="margin-top:14px;box-shadow:inset 0 0 0 1px var(--uyari)"><div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0 4px"><b>Gözden geçir · ${l.length} otomatik işlem</b><button class="dugme kucuk" data-a="onayhepsi">Hepsi doğru</button></div>
    ${l.slice(0, 5).map(i => { const tr = i.t === "transfer", k = tr ? null : kat(i.kat);
      return `<div class="satir"><div data-a="duzenle" data-id="${i.id}">${tr ? `<div class="ki" style="--r:var(--transfer)">${svg("aktar")}</div>` : ki(k)}</div><div class="orta" data-a="duzenle" data-id="${i.id}"><b>${e(tr ? "Nakit çekim" : i.isyeri || k.ad)}</b><small>${tr ? "Transfer" : e(k.ad + (i.alt ? " › " + i.alt : ""))} · ${e(hesap(i.hesap).ad)} · ${new Date(i.zaman).getDate()} ${AYLAR[new Date(i.zaman).getMonth()].slice(0, 3)}</small></div>
        <div class="sag ${i.t}">${tlMi(i) ? para(i.tutar) : _pf.format(i.tutar) + " " + i.pb}<small><button class="dugme kucuk ana" data-a="onay" data-id="${i.id}">Doğru</button></small></div></div>`; }).join("")}
    <div class="not" style="padding-bottom:10px;margin-top:6px">Kategori yanlışsa satıra dokunup düzelt; aynı yerdeki sonraki harcamalar da öyle kaydedilir.${l.length > 5 ? " Kalan " + (l.length - 5) + " işlem sırada." : ""}</div></div>`;
}
/** Hesap dökümü: bakiye, bu ayın giriş-çıkışı ve hareketleri. */
function hesapSayfasi(id) {
  F = {tip: "liste"};
  const h = hesap(id), b = hesapBakiye(id), il = ayIslemleri(S.ay).filter(i => tlMi(i) && (i.hesap === id || i.hedef === id)).sort((a, c) => c.zaman - a.zaman);
  let giren = 0, cikan = 0; for (const i of il) { if (i.t === "gelir" || (i.t === "transfer" && i.hedef === id)) giren += i.tutar; else cikan += i.tutar; }
  const kd = h.tur === "kart" ? kartDurumu(h) : null;
  sayfaAc(`<h3><span style="display:flex;align-items:center;gap:10px">${hi(h)}${e(h.ad)}</span><button data-a="kapat">✕</button></h3>
    ${banknot(h, true)}
    <div class="kart" style="text-align:center;display:none"><small class="solgun">${h.tur === "kart" ? "Güncel borç" : "Bakiye"}</small><div class="buyuk ${b < 0 ? "gider" : ""}">${h.tur === "kart" ? para(Math.max(0, -b)) : (b < 0 ? "−" : "") + para(Math.abs(b))}</div>
      ${kd && h.limit > 0 ? `<div class="cubuk"><i style="width:${Math.min(100, kd.borc / h.limit * 100)}%;background:${kd.borc / h.limit > .8 ? "var(--gider)" : "var(--transfer)"}"></i></div><div class="not">Kalan limit ${para(kd.limitKalan)}${kd.donem != null ? " · bu dönem " + para(kd.donem) : ""}</div>` : ""}</div>
    <div class="iki" style="margin-top:8px"><div class="kutu"><small>${ayAdi(S.ay)} giren</small><b class="gelir">${para(giren)}</b></div><div class="kutu"><small>${ayAdi(S.ay)} çıkan</small><b class="gider">${para(cikan)}</b></div></div>
    ${h.tur !== "kart" ? `<div class="not" style="text-align:center">Uygulamadaki bakiye gerçeğinden farklıysa <a data-a="bakiyeduzelt" data-id="${id}" style="color:var(--vurgu)">bakiyeyi düzelt</a>.</div>` : ""}
    <div class="dugmeler">${h.tur === "kart" && b < -0.5 ? `<button class="dugme ana" data-a="kartode" data-id="${id}" style="flex:1">Borcu öde</button>` : ""}<button class="dugme" data-a="hesapduzenle" data-id="${id}" style="flex:1">Hesabı düzenle</button></div>
    <div class="dugmeler" style="margin-top:8px"><button class="dugme" data-a="ekstre" data-id="${id}" style="flex:1">${svg("liste")}Bütün hareketler ve bakiye</button></div>
    ${(() => { const gt = h.tur === "kart" ? gelecekTaksitler(id) : []; if (!gt.length) return ""; const en = Math.max(...gt.map(x => x.tutar));
      return `<h2>Gelecek ayların taksit yükü <span>${para(gt.reduce((t, x) => t + x.tutar, 0))}</span></h2>${gt.slice(0, 12).map(x => `<div style="padding:7px 0"><div style="display:flex;justify-content:space-between;font-size:13.5px"><span>${ayAdi(x.ay)} <span class="solgun">· ${x.adet} taksit</span></span><span>${para(x.tutar)}</span></div><div class="cubuk"><i style="width:${x.tutar / en * 100}%;background:var(--transfer)"></i></div></div>`).join("")}`; })()}
    <h2>${ayAdi(S.ay)} hareketleri <span>${il.length}</span></h2>${il.length ? il.map(islemSatiri).join("") : bos("liste", "Bu ayda hareket yok.")}`);
}
/** Hesabın bütün hareketleri, işlemden sonraki bakiyeyle: banka ekstresiyle karşılaştırınca farkın hangi günde başladığı görülür. */
function ekstreSayfasi(id, kac) {
  const h = hesap(id), l = hesapEkstresi(id), simdiki = l.length ? l[0].bakiye : +h.bas || 0, KAC = kac || 60, kart = h.tur === "kart", bk = v => kart ? (v > 0.004 ? "alacak " + para(v) : "borç " + para(Math.max(0, -v))) : (v < 0 ? "−" : "") + para(Math.abs(v)); F = {tip: "liste", bid: id, ekac: KAC};
  let g = "", s = ""; for (const x of l.slice(0, KAC)) { const a = gunAnahtar(x.i.zaman), d = new Date(x.i.zaman);
    if (a !== g) { g = a; s += `<div class="gun"><span>${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}</span><span>gün sonu ${bk(x.bakiye)}</span></div>`; }
    s += `<div class="satir" data-a="duzenle" data-id="${e(x.i.id)}"><div class="orta"><b>${e(islemAdi(x.i))}</b><small>${kart ? "" : "bakiye "}${bk(x.bakiye)}</small></div><div class="sag ${x.f > 0 ? "gelir" : x.f < 0 ? "gider" : ""}">${x.f > 0 ? "+" : x.f < 0 ? "−" : ""}${para(Math.abs(x.f))}</div></div>`; }
  sayfaAc(baslik(e(h.ad) + " ekstresi") + `<div class="not" style="margin-top:0">${kart ? `Kartta şimdi <b>${bk(simdiki)}</b>. İleride düşecek taksitler de listede.` : `Şimdiki bakiye <b>${bk(simdiki)}</b>.`} Bankanın ekstresiyle gün gün karşılaştır; bakiyelerin ayrıldığı günde eksik ya da fazla kayıt vardır.</div>
    ${l.length ? `<div class="dugmeler" style="margin:10px 0 0"><button class="dugme" data-a="ekstrecsv" data-id="${e(id)}" style="flex:1">${svg("indir")}Excel'e aktar</button></div>${s}` : bos("liste", "Bu hesapta hareket yok.")}
    ${l.length > KAC ? `<div class="dugmeler"><button class="dugme" data-a="ekstredaha" style="flex:1">Daha eskileri göster (${l.length - KAC})</button></div>` : l.length ? `<div class="gun"><span>Açılış bakiyesi</span><span>${bk(+h.bas || 0)}</span></div>` : ""}`);
}
function silinenSayfasi() {
  const gor = new Set(), l = (D.silinen || []).filter(x => { const k = x.i.grup ? x.i.grup + x.z : x.i.id; if (gor.has(k)) return false; gor.add(k); return true; }).slice(0, 100);
  sayfaAc(baslik("Son silinenler") + `<div class="not" style="margin-top:0">Silinen işlemler ${SILINEN_GUN} gün burada kalır, sonra kendiliğinden silinir.</div>
    ${l.map(({i, z}) => { const n = i.grup ? D.silinen.filter(x => x.i.grup === i.grup && x.z === z).length : 1;
      return `<div class="satir"><div class="orta"><b>${e(i.t === "transfer" ? "Transfer" : i.isyeri || i.not || kat(i.kat).ad)}</b><small>${gunYazi(i.zaman)}${n > 1 ? ` · ${n} taksit` : ""} · ${gunYazi(z)} günü silindi</small></div>
        <div class="sag ${i.t === "gelir" ? "gelir" : i.t === "gider" ? "gider" : ""}">${i.pb && i.pb !== "TL" ? e(i.tutar + " " + i.pb) : para(i.tutar)}</div><button class="dugme kucuk" data-a="silgeri" data-id="${e(i.id)}" style="margin-left:10px">Geri al</button></div>`; }).join("") || bos("sil", "Silinen işlem yok.")}
    ${l.length ? '<div class="dugmeler"><button class="dugme" data-a="silbosalt" style="flex:1">Hepsini kalıcı sil</button></div>' : ""}`);
}
/** Bir yerin (işyerinin) harcama geçmişi. */
function yerSayfasi(ad) {
  const y = yerGecmisi(ad); if (!y) return tost("Bu yerde bugüne kadar harcama yok; kayıt ileri tarihli.");
  if (F && F.tip === "islem") { formOku(); donusKoy(); } F = {tip: "liste"};        // formdaki değişiklik kaybolmasın: geri tuşu ve düğme forma döner
  const enCok = Math.max(1, ...y.aylar.map(x => x.tutar)), dg = y.onceki3 > 0 ? Math.round((y.son3 / y.onceki3 - 1) * 100) : null, kutu = (a, b) => `<div class="kutu"><small>${a}</small><b>${b}</b></div>`, KAC = 40;
  sayfaAc(baslik(e(y.ad)) + `${_donus ? `<div class="dugmeler" style="margin:0 0 12px"><button class="dugme kucuk" data-a="formadon">‹ İşleme dön</button></div>` : ""}<div class="uclu">${kutu("Son 12 ay", kisa(y.yil))}${kutu("Aylık ortalama", kisa(y.aylik))}${kutu("Tek alışveriş", kisa(y.ort))}</div>
    <div class="kart" style="margin-top:10px"><svg class="grafik" viewBox="0 0 320 152"><line x1="0" y1="130" x2="320" y2="130" class="g-cizgi"/><text x="0" y="12">${kisa(enCok)}</text>${y.aylar.map((x, j) => `<rect x="${j * 26.6 + 5}" y="${130 - x.tutar / enCok * 112}" width="16" height="${Math.max(x.tutar > 0 ? 2 : 0, x.tutar / enCok * 112)}" rx="4" class="g-gider"/><text x="${j * 26.6 + 13}" y="146" text-anchor="middle">${AYLAR[+x.ay.slice(5) - 1].slice(0, 3)}</text>`).join("")}</svg></div>
    <div class="not">Son 12 ayda ${y.adet} alışveriş.${dg != null && Math.abs(dg) >= 5 ? ` Biten son 3 ayda, önceki 3 aya göre <b class="${dg > 0 ? "gider" : "gelir"}">%${Math.abs(dg)} ${dg > 0 ? "fazla" : "az"}</b> harcadın.` : ""}${y.adlar.length > 1 ? ` Birlikte sayılan adlar: ${y.adlar.slice(0, 5).map(e).join(", ")}${y.adlar.length > 5 ? "…" : ""}.` : ""}</div>
    <h2>Harcamalar</h2><div class="kart liste">${y.il.slice(0, KAC).map(i => `<div class="satir" data-a="yerislem" data-id="${e(i.id)}">${ki(kat(i.kat))}<div class="orta"><b>${new Date(i.zaman).toLocaleDateString("tr-TR", {day: "numeric", month: "long", year: "numeric"})}</b><small>${e(kat(i.kat).ad)} · ${e(hesap(i.hesap).ad)}${i.taksit ? ` · ${i.taksit.sira}/${i.taksit.toplam} taksit` : ""}</small></div><div class="sag gider">${para(i.tutar)}</div></div>`).join("")}</div>
    ${y.il.length > KAC ? `<div class="not">En yeni ${KAC} tanesi gösteriliyor; toplam ${y.il.length} kayıt var.</div>` : ""}`);
}
const yerSatirlari = l => l.length ? l.map((y, j) => `<div class="satir" data-a="yer" data-v="${e(y.ad)}"><div class="ki kare" style="font-size:14px;font-weight:700">${j + 1}</div><div class="orta"><b>${e(y.ad)}</b><div class="cubuk"><i style="width:${y.tutar / l[0].tutar * 100}%"></i></div></div><div class="sag">${para(y.tutar)}<small>${y.adet} işlem ›</small></div></div>`).join("") : bos("dukkan", "Veri yok.");
/** Aynı harcamanın iki kez yazılmış olabileceği kayıtlar; karar kullanıcının, hiçbir şey kendiliğinden silinmez. */
function ciftSayfasi() {
  const l = ciftKayitlar(), nereden = i => i.planId ? "sabit ödeme" : i.kaynak === "sms" ? (i.paylasildi ? "paylaşılan mesaj" : "bankadan") : "elle girildi";
  sayfaAc(baslik("Çift kayıt olabilir") + (l.length ? `<div class="not" style="margin-top:0">Tutarı aynı, günü aynı ya da bir gün arayla olan kayıtlar. Aynı harcamaysa birini sil; bankadan gelen kaydı bırakmak daha iyidir.</div>
    ${l.slice(0, 30).map(([a, b]) => `<div class="kart cift">${[[a, b], [b, a]].map(([i, o]) => `<div class="satir"><div class="orta" data-a="duzenle" data-id="${e(i.id)}"><b>${e(i.isyeri || i.not || kat(i.kat).ad)}</b><small>${new Date(i.zaman).toLocaleDateString("tr-TR", {day: "numeric", month: "long"})} · ${e(hesap(i.hesap).ad)} · ${nereden(i)}${i.fis ? " · fişli" : ""}${i.taksit ? " · " + i.taksit.toplam + " taksit" : ""}</small></div>
        <div class="sag gider">${tlMi(i) ? para(alisverisTutari(i)) : _pf.format(i.tutar) + " " + e(i.pb)}</div><button class="dugme kucuk" data-a="ciftsil" data-id="${e(i.id)}" data-o="${e(o.id)}" style="margin-left:10px">Sil</button></div>`).join("")}
      <button class="dugme kucuk ciftok" data-a="ciftok" data-x="${e(a.id)}" data-y="${e(b.id)}">İkisi de doğru</button></div>`).join("")}` : bos("tamam", "Çift görünen kayıt yok.")));
}
const farkRozet = (f, gelir) => f == null || Math.abs(f) < 1 ? "" : `<span class="rozet ${(f > 0) === !gelir ? "kirmizi" : "yesil"}">${f > 0 ? "+" : "−"}%${Math.abs(f)}</span>`;
/** Bir sabit ödemenin ay ay geçmişi ve zam durumu. */
function planGecmisSayfasi(id) {
  const p = D.planlar.find(x => x.id === id); if (!p) return tost("Bu sabit ödeme artık yok.");
  if (F && F.tip === "plan") { formOku(); donusKoy(); } F = {tip: "liste", zamdan: !!(F && F.zam)};
  const g = planGecmisi(p), gelir = p.t === "gelir", enCok = Math.max(1, ...g.aylar.map(x => x.tutar)), kutu = (a, b) => `<div class="kutu"><small>${a}</small><b>${b}</b></div>`, KAC = 36;
  sayfaAc(baslik(e(p.ad)) + `${_donus || F.zamdan ? `<div class="dugmeler" style="margin:0 0 12px"><button class="dugme kucuk" data-a="${_donus ? "formadon" : "zamlar"}">‹ ${_donus ? "Düzenlemeye dön" : "Zam listesine dön"}</button></div>` : ""}
    <div class="uclu">${kutu(g.l.length ? "Son ödeme" : "Şimdiki tutar", kisa(g.son))}${kutu("Son 12 ay", kisa(g.yil))}${kutu("Bir yılda", g.fark == null ? "—" : (g.fark > 0 ? "+" : g.fark < 0 ? "−" : "") + "%" + Math.abs(g.fark))}</div>
    ${g.adet > 1 ? `<div class="kart" style="margin-top:10px"><svg class="grafik" viewBox="0 0 320 152"><line x1="0" y1="130" x2="320" y2="130" class="g-cizgi"/><text x="0" y="12">${kisa(enCok)}</text>${g.aylar.map((x, j) => `<rect x="${j * 26.6 + 5}" y="${130 - x.tutar / enCok * 112}" width="16" height="${x.tutar / enCok * 112}" rx="4" class="${gelir ? "g-gelir" : "g-gider"}"/><text x="${j * 26.6 + 13}" y="146" text-anchor="middle">${AYLAR[+x.ay.slice(5) - 1].slice(0, 3)}</text>`).join("")}</svg></div>` : ""}
    <div class="not">${g.fark == null ? "Bir yıl önceki tutar bilinmiyor; kayıtlar bir yılı doldurunca zam oranı burada çıkar." : g.fark === 0 ? `Bir yıl önce de ${para(g.once)} idi, değişmemiş.` : `Bir yıl önce ${para(g.once)}, şimdi ${para(g.son)}: ayda <b class="${(g.fark > 0) === !gelir ? "gider" : "gelir"}">${para(Math.abs(g.son - g.once))} ${g.son > g.once ? "fazla" : "az"}</b>.`}</div>
    ${g.l.length ? `<h2>Ödemeler</h2><div class="kart liste">${g.l.slice(0, KAC).map(x => `<div class="satir" data-a="yerislem" data-id="${e(x.id)}"><div class="orta"><b>${ayAdi(x.ay)}${farkRozet(x.fark, gelir)}</b></div><div class="sag">${para(x.tutar)}</div></div>`).join("")}</div>${g.l.some(x => x.fark) ? '<div class="not">Rozet, bir önceki ödemeye göre değişimi gösterir.</div>' : ""}` : '<div class="not">Henüz "Ödendi" denmiş ay yok.</div>'}
    ${g.fiyatlar.length ? `<h2>Tutar değişiklikleri</h2><div class="kart liste">${g.fiyatlar.slice(-12).reverse().map(x => `<div class="satir"><div class="orta"><b>${new Date(x.z).toLocaleDateString("tr-TR", {day: "numeric", month: "long", year: "numeric"})}</b></div><div class="sag">${kisa(x.eski)} → ${kisa(x.yeni)}</div></div>`).join("")}</div>` : ""}`);
}
/** Süren bütün sabit giderlere bir yılda ne kadar zam gelmiş. */
function zamSayfasi() {
  const z = zamOzeti(), son = zamDurumlari(); F = {tip: "liste", zam: true}; _donus = null;
  if (S.zamSekme) return sayfaAc(baslik("Zam Takibi") + zamSekmeleri() + (S.zamSekme === "yil" ? zamYilSayfasi() : zamAySayfasi()));
  zamGorulduYap();
  sayfaAc(baslik("Zam Takibi") + zamSekmeleri() + zamHaberKarti(son) + "<h2>Bir yıl önceye göre</h2>" + (z.l.length ? `<div class="iki"><div class="kutu"><small>Bir yıl önce, ayda</small><b>${para(z.once)}</b></div><div class="kutu"><small>Şimdi, ayda</small><b class="${z.son > z.once ? "gider" : ""}">${para(z.son)}</b></div></div>
    <div class="not">${z.l.length} sabit giderin toplamı bir yılda ${z.fark ? `<b class="${z.fark > 0 ? "gider" : "gelir"}">%${Math.abs(z.fark)} ${z.fark > 0 ? "arttı" : "azaldı"}</b>` : "değişmedi"}.</div>
    <div class="kart liste">${z.l.map(x => `<div class="satir" data-a="plangecmis" data-id="${e(x.p.id)}">${ki(kat(x.p.kat))}<div class="orta"><b>${e(x.p.ad)}${farkRozet(x.fark)}</b><small>${kisa(x.once)} → ${kisa(x.son)}</small></div><div class="sag ${x.artis > 0 ? "gider" : ""}">${Math.abs(x.artis) < 0.005 ? "aynı" : (x.artis > 0 ? "+" : "−") + kisa(Math.abs(x.artis))}</div></div>`).join("")}</div>` : bos("artis", "Bir yıl önceki tutarı bilinen sabit gider yok. Kayıtlar bir yılı doldurunca burada görünür."))
    + (z.yok.length ? `<h2>Bir yıl öncesi bilinmeyenler</h2><div class="kart liste">${z.yok.map(p => `<div class="satir" data-a="plangecmis" data-id="${e(p.id)}">${ki(kat(p.kat))}<div class="orta"><b>${e(p.ad)}</b></div><div class="sag">${para(p.tutar)}</div></div>`).join("")}</div>` : "") + zamBildirSatiri());
}
function taksitSayfasi() {
  const l = taksitliler(), kr = krediler(), ay = borcAylari(), en = Math.max(1, ...ay.map(x => x.tutar)), tt = l.reduce((t, x) => t + x.kalan, 0), kt = kr.reduce((t, x) => t + x.kalan, 0), top = tt + kt;
  const bit = [...l.map(x => ayAnahtar(x.son)), ...kr.map(x => x.son)].sort().pop();
  F = {tip: "liste"};
  if (!l.length && !kr.length) return sayfaAc(baslik("Taksit ve krediler") + bos("kart", "Süren taksit ya da kredi yok.") + '<div class="dugmeler"><button class="dugme" data-a="borcplan" style="flex:1">Bütün borçlarım</button></div>');
  sayfaAc(baslik("Taksit ve krediler") + `<div class="iki"><div class="kutu"><small>Kalan toplam</small><b class="gider">${para(top)}</b></div><div class="kutu"><small>Hepsi bitiyor</small><b>${ayAdi(bit)}</b></div></div>
    ${l.length && kr.length ? `<div class="not">Kredi ${para(kt)} · kart taksitleri ${para(tt)}</div>` : ""}
    <div class="serit" data-a="borcplan" style="margin-top:10px">${svg("bayrak")}<span><b>Bütün borçlarım</b> · kart borcu ve kişilere borçla birlikte, ne zaman biter</span>${svg("ileri")}</div>
    <h2>Aylara göre</h2>${ay.slice(0, 18).map(x => `<div style="padding:7px 0"><div style="display:flex;justify-content:space-between;font-size:13.5px"><span>${ayAdi(x.ay)} <span class="solgun">· ${x.adet} taksit</span></span><span>${para(x.tutar)}</span></div><div class="cubuk"><i style="width:${x.tutar / en * 100}%;background:var(--transfer)"></i></div></div>`).join("") || '<div class="not">Gelecek aylara taksit kalmıyor, son taksitler bu ay.</div>'}
    ${kr.length ? `<h2>Krediler <span>${kr.length}</span></h2>${kr.map(x => `<div class="satir" data-a="planduzenle" data-id="${e(x.p.id)}"><div class="orta"><b>${e(x.p.ad)}</b><small>Sıradaki ${x.sira}/${x.toplam}, ${ayAdi(x.aylar[0])}</small><small>${ayAdi(x.son)} bitiyor · ${x.kalanAdet} taksit kaldı</small><div class="cubuk"><i style="width:${Math.max(0, (x.toplam - x.kalanAdet) / x.toplam * 100)}%;background:var(--vurgu)"></i></div></div><div class="sag gider">${para(x.kalan)}<small>${planHer(x.p) > 1 ? HER_AD[x.p.her].toLocaleLowerCase("tr") : "ayda"} ${para(x.p.tutar)}</small></div></div>`).join("")}
    <div class="not">Ay sayısı yazılmış sabit giderlerin. Kalan, ödenmemiş taksitlerin toplamıdır; bankanın erken kapatma tutarı faiz indirimiyle daha az olabilir.</div>` : ""}
    ${l.length ? `<h2>Kart taksitleri <span>${l.length}</span></h2>${l.map(x => `<div class="satir" data-a="duzenle" data-id="${e(x.i.id)}"><div class="orta"><b>${e(x.ad)}</b><small>Sıradaki ${x.sira}/${x.toplam}, ${gunYazi(x.i.zaman)}</small><small>${ayAdi(ayAnahtar(x.son))} bitiyor</small><div class="cubuk"><i style="width:${(x.toplam - x.kalanAdet) / x.toplam * 100}%;background:var(--vurgu)"></i></div></div><div class="sag gider">${para(x.kalan)}<small>ayda ${para(x.tutar)}</small></div></div>`).join("")}
    <div class="not">Taksitli eklediğin ve bankanın taksit bilgisiyle gelen alışverişler. Kart ekstresine ay ay yansır.</div>` : ""}`);
}
/** Almadan önce hesapla: tutar ve taksit yazılınca bütçeye, karta ve gelecek aylara etkisi. Kayıt açmaz. */
function almaSayfasi(v) {
  const h = v && v.hesap || (D.hesaplar.some(x => x.id === D.ayar.sonHesap) ? D.ayar.sonHesap : D.hesaplar[0].id); S.alma = {tutar: v && v.tutar || "", taksit: v && v.taksit || "1", hesap: h, ad: v && v.ad || ""};
  sayfaAc(baslik("Almadan önce hesapla") + `<label>Fiyatı</label><input type="text" inputmode="decimal" id="h_tutar" class="tutargir gider" placeholder="0,00 ₺" value="${e(S.alma.tutar)}">
    <div class="iki"><div><label>Neyle ödeyeceksin</label><select id="h_hesap">${hesapSecenekleri(h)}</select></div><div id="h_taksityeri"></div></div><div id="h_sonuc"></div>`);
  almaYaz(true);
}
function almaYaz(taksitCiz) {
  const a = S.alma, kart = hesap(a.hesap).tur === "kart", t = sayi(a.tutar), art = v => (v < 0 ? "−" : "") + para(Math.abs(v));
  if (taksitCiz) $("#h_taksityeri").innerHTML = kart ? `<label>Taksit</label><select id="h_taksit">${[1, 2, 3, 4, 5, 6, 9, 12, 18, 24, 36].map(n => `<option value="${n}" ${+a.taksit === n ? "selected" : ""}>${n === 1 ? "Tek çekim" : n + " taksit"}</option>`).join("")}</select>` : "";
  if (!(t > 0)) { $("#h_sonuc").innerHTML = '<div class="not">Fiyatı yaz: bu ay harcanabilir paranı, kart limitini ve gelecek ayların taksit yükünü nasıl değiştireceğini gösterir. Hiçbir şey kaydedilmez.</div>'; return; }
  const r = almaHesabi(t, +a.taksit, a.hesap), hb = r.harcanabilir, en = Math.max(1, ...r.aylar.map(x => x.simdiki + x.yeni)), sat = (ad, once, sonra, not) => `<div class="satir"><div class="orta"><b>${ad}</b><small>${not}</small></div><div class="sag ${sonra < 0 ? "gider" : ""}">${art(sonra)}<small>şimdi ${art(once)}</small></div></div>`;
  $("#h_sonuc").innerHTML = `<h2>Etkisi</h2><div class="kart liste">
      ${hb ? sat("Bu ay harcanabilir", hb.once, hb.sonra, hb.sonra < 0 ? `<span class="gider">${hb.kaynak === "butce" ? "Bütçeni" : "Bu ayın gelirini"} ${para(-hb.sonra)} aşar</span>` : `Ay sonuna kadar günde ${para(hb.gunluk)} kalır`) : ""}
      ${r.limit ? sat("Kalan kart limiti", r.limit.once, r.limit.sonra, r.limit.sonra < 0 ? '<span class="gider">Limit yetmiyor</span>' : r.taksit > 1 ? "Taksitli de olsa limitten tamamı düşer" : "Sıradaki ekstreye yansır") : ""}
      ${r.nakit ? sat("30 gün içinde en az", r.nakit.once, r.nakit.enDusuk, r.nakit.enDusuk < 0 && r.nakit.once >= 0 ? `<span class="gider">${e(gunAyKisa(r.nakit.tarih))} civarı para yetmeyebilir</span>` : "Beklenen ödemelerden sonra hesaplarında kalacak en düşük para") : ""}
      ${hb || r.limit || r.nakit ? "" : '<div class="bos">Bu ay için gelir ya da bütçe, kart için limit yazılı değil; karşılaştıracak bir şey yok.</div>'}</div>
    ${r.aylar.length ? `<h2>Gelecek ayların taksit yükü</h2>${r.aylar.slice(0, 12).map(x => `<div style="padding:7px 0"><div style="display:flex;justify-content:space-between;font-size:13.5px"><span>${ayAdi(x.ay)}</span><span>${para(x.simdiki + x.yeni)}</span></div><div class="cubuk" style="display:flex"><i style="width:${x.simdiki / en * 100}%;background:var(--transfer);border-radius:0"></i><i style="width:${x.yeni / en * 100}%;background:var(--gider);border-radius:0"></i></div></div>`).join("")}
    <div class="not">Mavi: süren taksit ve kredilerin. Kırmızı: bu alışverişin aylık ${para(r.aylik)} taksiti.${r.aylar.length > 12 ? ` Taksitler ${ayAdi(r.aylar[r.aylar.length - 1].ay)} ayına kadar sürer.` : ""}</div>` : ""}
    <div class="dugmeler"><button class="dugme" data-a="almaekle" style="flex:1">Aldım, gider olarak ekle</button><button class="dugme" data-a="almaistek" style="flex:1">Biraz düşüneyim</button></div><div class="not">Vade farkı varsa fiyata eklenmiş halini yaz. Bilmediği harcamaları hesaba katmaz.</div>`;
}
function kartlarKarti() {
  const kl = D.hesaplar.filter(h => h.tur === "kart" && (h.limit > 0 || h.kesim >= 1));
  if (!kl.length) return "";
  return `<h2>Kredi kartları</h2><div class="kart liste">${kl.map(h => { const d = kartDurumu(h);
    const so = d.sonOdeme ? new Date(d.sonOdeme) : null;
    return `<div class="satir" data-a="hesapduzenle" data-id="${h.id}">${hi(h)}<div class="orta"><b>${e(h.ad)}</b>
      <small>${d.donem != null ? "Bu dönem " + kisa(d.donem) : "Kesim günü tanımlı değil"}</small>
      ${so ? `<small class="${d.borc > 0.5 && d.kalanGun <= 3 ? "gider" : ""}" data-x="">Son ödeme ${so.getDate()} ${AYLAR[so.getMonth()]}${d.borc > 0.5 ? " · " + (d.kalanGun < 0 ? "geçti" : d.kalanGun === 0 ? "bugün" : d.kalanGun + " gün kaldı") : ""}</small>` : ""}
      ${h.limit > 0 ? `<div class="cubuk"><i style="width:${Math.min(100, d.borc / h.limit * 100)}%;background:${d.borc / h.limit > .8 ? "var(--gider)" : "var(--transfer)"}"></i></div>` : ""}</div>
      <div class="sag gider">${para(d.borc)}<small>${h.limit > 0 ? "kalan limit " + kisa(d.limitKalan) : "borç"}</small></div></div>`; }).join("")}</div>`;
}
function hedefSatiri(h) {
  const oran = h.hedef > 0 ? Math.min(1, h.biriken / h.hedef) : 0;
  return `<div class="satir" data-a="hedefduzenle" data-id="${h.id}"><div class="ki emoji" style="--rs:var(--vurgu-soluk)">${e(h.ikon || "🎯")}</div><div class="orta"><b>${e(h.ad)}</b>
    <div class="cubuk"><i style="width:${oran * 100}%"></i></div></div><div class="sag">%${Math.round(oran * 100)}<small>${(() => { const pl = hedefPlani(h); return pl ? (pl.gecti ? "süresi geçti" : "ayda " + kisa(pl.aylik) + " · " + pl.ay + " ay") : kisa(h.biriken) + " / " + kisa(h.hedef); })()}</small></div></div>`;
}

function takvim() {
  const k = S.ay, n = aydakiGun(k), ilk = (new Date(+k.slice(0, 4), +k.slice(5) - 1, 1).getDay() + 6) % 7, g = {}, ge = {};
  for (const i of ayIslemleri(k)) { if (!tlMi(i)) continue; const d = new Date(i.zaman).getDate(); if (i.t === "gider") g[d] = (g[d] || 0) + i.tutar; else if (i.t === "gelir") ge[d] = (ge[d] || 0) + i.tutar; }
  const enCok = Math.max(1, ...Object.values(g)), bugun = ayAnahtar(Date.now()) === k ? new Date().getDate() : 0;
  let h = '<div class="takvim">' + ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"].map(x => `<div class="tg">${x}</div>`).join("") + "<div></div>".repeat(ilk);
  for (let d = 1; d <= n; d++) {
    const v = g[d] || 0;
    h += `<div class="th ${S.gun === d ? "secili" : ""} ${bugun === d ? "bugun" : ""}" data-a="gun" data-g="${d}" style="${v ? "background:rgba(255,107,107," + (.12 + .5 * v / enCok).toFixed(2) + ")" : ""}"><b>${d}</b>${v ? `<small>${_kf.format(Math.round(v))}</small>` : ""}${ge[d] ? '<i></i>' : ""}</div>`;
  }
  return h + "</div>" + harcamasizYazi(k);
}

function islemListesi() {
  const kelime = aramaKelime(S.arama), ara = kelime.length > 0;      // yazılan kelimelerin hepsi geçmeli, sırası önemsiz
  // Arama, tarih/tutar aralığı ya da etiket süzgeci varsa bütün aylarda bakılır.
  const t1 = S.ft1 ? new Date(S.ft1 + "T00:00").getTime() : 0, t2 = S.ft2 ? new Date(S.ft2 + "T23:59:59").getTime() : 0;
  const mn = S.fmin ? sayi(S.fmin) : NaN, mx = S.fmax ? sayi(S.fmax) : NaN;
  const genis = !!(ara || t1 || t2 || S.fetiket || !isNaN(mn) || !isNaN(mx));
  const tum = (genis ? D.islemler : ayIslemleri(S.ay)).filter(i => S.tur === "tumu" || i.t === S.tur).filter(i => genis || !S.gun || new Date(i.zaman).getDate() === S.gun)
    .filter(i => (!S.fkat || i.kat === S.fkat) && (!S.fhesap || i.hesap === S.fhesap || i.hedef === S.fhesap))
    .filter(i => (!t1 || i.zaman >= t1) && (!t2 || i.zaman <= t2) && (isNaN(mn) || i.tutar >= mn) && (isNaN(mx) || i.tutar <= mx) && (!S.fetiket || (i.etiket || []).includes(S.fetiket))).filter(i => {
    if (!ara) return true;
    return islemUyar(i, kelime);
  }).sort((a, b) => b.zaman - a.zaman), il = tum.slice(0, genis ? 400 : Infinity);      // toplamlar hepsinden, liste en yeni 400'den
  S.sonTum = tum; S.sonListe = il.map(i => i.id);      // boş görünümde de: "Tümü" ekranda olmayan işlemi seçmesin
  const gar = ara ? garantiArama(kelime) + gunNotArama(kelime) : "";
  if (!il.length) return gar + bos("ara", genis ? "Hiçbir ayda eşleşen işlem yok." : !D.islemler.length ? "Henüz işlem yok.<br>İlk harcamanı eklemek için sağ alttaki + düğmesine dokun." : S.tur !== "tumu" || S.fkat || S.fhesap || S.gun ? "Seçtiğin süzgece uyan işlem yok." : ayAdi(S.ay) + " ayında işlem yok.");
  const st = tum.filter(i => tlMi(i)), sg = st.filter(i => i.t === "gider").reduce((t, i) => t + i.tutar, 0), sl = st.filter(i => i.t === "gelir").reduce((t, i) => t + i.tutar, 0);
  const ozetSatir = S.fkat || S.fhesap || genis || S.gun ? `<div class="not" style="margin-top:12px">${sg && il.some(i => i.t === "gider") ? '<button class="dugme kucuk" data-a="toplukat" style="float:right;margin:-4px 0 0 8px">Kategorisini değiştir</button>' : ""}${tum.length} işlem${genis ? " · bütün aylar" : ""}${sg ? ` · gider <b class="gider">${para(sg)}</b>` : ""}${sl ? ` · gelir <b class="gelir">${para(sl)}</b>` : ""} · <a data-a="aramacsv" style="color:var(--vurgu)">Excel'e aktar</a></div>` : "";
  let h = "", gun = "";
  const gunToplam = {};
  for (const i of tum) if (tlMi(i)) gunToplam[gunAnahtar(i.zaman)] = (gunToplam[gunAnahtar(i.zaman)] || 0) + (i.t === "gelir" ? i.tutar : i.t === "gider" ? -i.tutar : 0);
  for (const i of il) {
    const g = gunAnahtar(i.zaman);
    if (g !== gun) {
      gun = g; const d = new Date(i.zaman), t = gunToplam[g] || 0;
      h += `<div class="gun"><span>${d.getDate()} ${AYLAR[d.getMonth()]} ${genis ? d.getFullYear() : GUNLER[d.getDay()]}</span><span>${t > 0 ? "+" : t < 0 ? "−" : ""}${para(Math.abs(t))}</span></div>`;
    }
    h += islemSatiri(i);
  }
  const g = genis ? aramaAylari(tum) : null, enCok = g ? Math.max(...g.aylar.map(x => x.tutar)) : 1, kisaAy = a => AYLAR[+a.slice(5) - 1].slice(0, 3);
  const grafik = g ? `<div class="kart arama-ay" style="margin-top:10px"><svg class="grafik" viewBox="0 0 320 152"><line x1="0" y1="130" x2="320" y2="130" class="g-cizgi"/><text x="0" y="12">${kisa(enCok)}</text>${g.aylar.map((x, j) => `<rect x="${j * 26.6 + 5}" y="${130 - x.tutar / enCok * 112}" width="16" height="${Math.max(x.tutar > 0 ? 2 : 0, x.tutar / enCok * 112)}" rx="4" class="g-gider"/><text x="${j * 26.6 + 13}" y="146" text-anchor="middle">${kisaAy(x.ay)}</text>`).join("")}</svg>
    <div class="not">${kisaAy(g.aylar[0].ay)} ${g.aylar[0].ay.slice(0, 4)} – ${kisaAy(g.aylar[11].ay)} ${g.aylar[11].ay.slice(0, 4)}: gider ${para(g.top)}, harcama olan ${g.dolu} ayın ortalaması ${para(g.top / g.dolu)}.</div></div>` : "";
  return gar + ozetSatir + grafik + h + (tum.length > il.length ? `<div class="not">En yeni ${il.length} işlem listeleniyor; yukarıdaki toplam hepsini kapsar.</div>` : "") + (S.secim || il.length < 2 ? "" : `<div class="ipucu">Birden çok işlem seçmek için birini basılı tut.</div>`);
}

function islemler() {
  const o = ayOzeti(S.ay);
  return ust("İşlemler") + `<input type="text" id="ara" placeholder="Ara (bütün aylarda): yer, kategori, tutar…" value="${e(S.arama)}">
  <div class="cipler" style="margin-top:10px">${[["tumu", "Tümü"], ["gider", "Gider " + kisa(o.gider)], ["gelir", "Gelir " + kisa(o.gelir)], ["transfer", "Transfer"]].map(c => `<button class="cip ${S.tur === c[0] ? "secili" : ""}" data-a="tur" data-t="${c[0]}">${c[1]}</button>`).join("")}</div>
  <div class="cipler" style="margin-top:6px"><button class="cip ${S.gorunum === "liste" ? "secili" : ""}" data-a="gorunum" data-g="liste">Liste</button><button class="cip ${S.gorunum === "takvim" ? "secili" : ""}" data-a="gorunum" data-g="takvim">Takvim</button>
    ${S.gun ? `<button class="cip secili" data-a="gun" data-g="0">${S.gun} ${AYLAR[+S.ay.slice(5) - 1]} ✕</button>` : ""}</div>
  <div class="iki" style="margin-top:8px"><select id="s_kat" data-degis="suz" style="font-size:13.5px;padding:9px 10px"><option value="">Tüm kategoriler</option>${D.kategoriler.map(k => `<option value="${k.id}" ${S.fkat === k.id ? "selected" : ""}>${e(k.ad)}</option>`).join("")}</select>
    <select id="s_hesap" data-degis="suz" style="font-size:13.5px;padding:9px 10px"><option value="">Tüm hesaplar</option>${D.hesaplar.map(h => `<option value="${h.id}" ${S.fhesap === h.id ? "selected" : ""}>${e(h.ad)}</option>`).join("")}</select></div>
  <div id="aramalar">${kayitliAramalar()}</div>
  <div class="cipler" style="margin-top:8px"><button class="cip ${S.gelismis ? "secili" : ""}" data-a="gelismis">${svg("ara")}Tarih ve tutar aralığı</button>
    ${S.ft1 || S.ft2 || S.fmin || S.fmax || S.fetiket || S.fkat || S.fhesap ? '<button class="cip kesik" data-a="suztemizle">Süzgeci temizle ✕</button>' : ""}
    ${S.fetiket ? `<button class="cip secili" data-a="etiketkapat">#${e(S.fetiket)} ✕</button>` : ""}</div>
  ${S.gelismis ? `<div class="kart" style="margin-top:8px;padding:12px 14px"><div class="iki"><div><label style="margin-top:0">Başlangıç</label><input type="date" id="s_t1" data-degis="suz" value="${S.ft1}"></div><div><label style="margin-top:0">Bitiş</label><input type="date" id="s_t2" data-degis="suz" value="${S.ft2}"></div></div>
    <div class="iki"><div><label>En az (₺)</label><input type="text" inputmode="decimal" id="s_min" data-degis="suz" placeholder="—" value="${e(S.fmin)}"></div><div><label>En çok (₺)</label><input type="text" inputmode="decimal" id="s_max" data-degis="suz" placeholder="—" value="${e(S.fmax)}"></div></div>
    ${tumEtiketler().length ? `<label>Etiket</label><div class="cipler" style="flex-wrap:wrap">${tumEtiketler().slice(0, 12).map(t => `<button class="cip ${S.fetiket === t.ad ? "secili" : ""}" data-a="etiketsuz" data-v="${e(t.ad)}">#${e(t.ad)}</button>`).join("")}</div>` : ""}
    <div class="not">Aralık ya da etiket seçilince seçili aya değil, bütün aylara bakılır.</div></div>` : ""}
  ${S.gorunum === "takvim" ? takvim() : ""}
  <div id="liste">${islemListesi()}</div>${secimCubugu()}`;
}
// ---------------------------------------------------------------- çoklu seçim (işlemi basılı tutunca başlar)
const secilenler = () => S.secim ? D.islemler.filter(i => S.secim.has(i.id)) : [];
function secimCubugu() {
  if (!S.secim) return "";
  const l = secilenler(), tl = l.filter(tlMi), g = tl.filter(i => i.t === "gider").reduce((t, i) => t + i.tutar, 0), r = tl.filter(i => i.t === "gelir").reduce((t, i) => t + i.tutar, 0);
  return `<div id="secim"><div class="sec-ust"><button data-a="secbitir" aria-label="Seçimi bitir">✕</button><b>${l.length} seçili</b><span>${g ? `<i class="gider">−${para(g)}</i>` : ""}${r ? `<i class="gelir">+${para(r)}</i>` : ""}</span><button data-a="sectumu">Tümü</button></div>
    <div class="sec-alt"><button data-a="seckat">${svg("pasta")}Kategori</button><button data-a="secetiket">${svg("etiket")}Etiket</button><button data-a="sechesap">${svg("cuzdan")}Hesap</button><button data-a="secsil" class="tehlike">${svg("sil")}Sil</button></div></div>`;
}
/** Seçim değişince yalnız işaretler ve çubuk yenilenir: liste yeniden çizilmez, kaydırma yeri bozulmaz. */
function secimTazele() {
  document.body.classList.toggle("secim-var", !!S.secim);
  for (const x of document.querySelectorAll("#liste .satir[data-id]")) x.classList.toggle("secili", !!S.secim && S.secim.has(x.dataset.id));
  const c = $("#secim"); if (c) c.remove(); if (S.secim) $("#uyg").insertAdjacentHTML("beforeend", secimCubugu()); else guncelDene();
}
/** Toplu değişiklikten önceki alanları saklar; dönen işlev eski haline getirir (arada silinen işlem atlanır). */
function geriAlici(l, alanlar) {
  const es = l.map(i => [i.id, alanlar.map(a => i[a])]);
  return () => { for (const [id, v] of es) { const i = D.islemler.find(x => x.id === id); if (i) alanlar.forEach((a, n) => { if (v[n] === undefined) delete i[a]; else i[a] = v[n]; }); } kaydet(); ciz(); tost("Eski haline döndü."); };
}

function planli() {
  const pl = ayPlanlari(S.ay), gid = pl.filter(x => x.p.t === "gider"), gel = pl.filter(x => x.p.t === "gelir");
  const top = l => l.reduce((t, x) => t + (x.odeme ? x.odeme.tutar : x.tutar), 0);
  const odenen = gid.filter(x => x.odeme).reduce((t, x) => t + x.odeme.tutar, 0);
  // tek seferlik: yalnız durdurulmuş/atlanmış ve ödenmemişse burada (geri almak, silmek için); süresi geçmiş ödenmişler gizli
  const pasif = D.planlar.filter(p => !planAktifMi(p, S.ay) && (!p.tek || ((p.aktif === false || (p.atla && p.atla[p.bas])) && !planOdemesi(p, p.bas))));
  return ust("Sabitler") + `
  <div class="uclu"><div class="kutu"><small>Bu ay toplam</small><b class="gider">${kisa(top(gid))}</b></div>
    <div class="kutu"><small>Ödenen</small><b>${kisa(odenen)}</b></div>
    <div class="kutu"><small>Kalan</small><b class="${top(gid) - odenen > 0 ? "uyari" : ""}">${kisa(top(gid) - odenen)}</b></div></div>
  ${gid.length ? `<div class="cubuk" style="margin-top:10px"><i style="width:${top(gid) ? odenen / top(gid) * 100 : 0}%"></i></div>` : ""}
  ${(() => { const sur = D.planlar.filter(p => p.aktif !== false && p.t === "gider" && !p.bitis && p.bas <= S.ay); return sur.length ? `<div class="not">Süresiz sabit giderlerin (${sur.length} kalem) yılda yaklaşık <b style="color:var(--yazi)">${para(sur.reduce((t, p) => t + p.tutar / planHer(p), 0) * 12)}</b> tutuyor.</div>` : ""; })()}
  ${(() => { const s = seyrekPay(); return s.adet ? `<div class="not">Her ay olmayan ${s.adet} ödeme için ayda <b style="color:var(--yazi)">${para(s.aylik)}</b> kenara koyarsan vadesi gelince hazır olur.</div>` : ""; })()}
  ${S.ay === ayAnahtar(Date.now()) ? gecikenKarti() : ""}
  ${(() => { const ab = abonelikOzeti(); return `<div class="serit" data-a="abonelikler" style="margin-top:14px">${svg("yenile")}<span><b>Abonelikler</b> · ${ab.l.length ? ab.l.length + " abonelik, ayda " + kisa(ab.aylik) : "Netflix, Spotify gibi ödemeleri izle"}</span>${svg("ileri")}</div>`; })()}
  ${(() => { const z = zamOzeti(), zh = zamDurumlari().filter(x => x.haber).length; return z.l.length || zh ? `<div class="serit" data-a="zamlar">${svg("artis")}<span><b>Zam Takibi</b> · ${zh ? `<b class="gider">${zh} yeni artış</b>` + (z.l.length ? " · " : "") : ""}${!z.l.length ? "" : z.fark ? `bir yılda %${Math.abs(z.fark)} ${z.fark > 0 ? "arttı" : "azaldı"}` : "bir yılda değişmedi"}</span>${svg("ileri")}</div>` : ""; })()}
  <h2>Giderler</h2><div class="kart liste">${gid.length ? gid.map(x => planSatiri(x, S.ay, true)).join("") : '<div class="bos">Kira, kredi taksiti, aidat, fatura, abonelik gibi her ay tekrarlayan ödemelerini ekle. Vadesi yaklaşınca burada ve özet ekranında görünür.</div>'}</div>
  ${gel.length ? `<h2>Sabit gelirler <span>${kisa(top(gel))}</span></h2><div class="kart liste">${gel.map(x => planSatiri(x, S.ay, true)).join("")}</div>` : ""}
  <div class="dugmeler"><button class="dugme ana" data-a="planyeni">+ Sabit ödeme ekle</button>${D.planlar.length ? '<button class="dugme" data-a="tutarlar">Yeni tutarlar</button><button class="dugme" data-a="plancsv">Excel\'e aktar</button>' : ""}</div>
  ${(() => { const t = S.ay === ayAnahtar(Date.now()) ? tekrarlayanlar().slice(0, 6) : []; return t.length ? `<h2>Tekrarlayan görünüyor</h2><div class="kart liste">${t.map(x => `<div class="satir">${ki(kat(x.kat))}<div class="orta"><b>${e(x.ad)}</b><small>Son ${x.ay} ayda her ay · ayın ${x.gun}. günü civarı</small></div><div class="sag">${kisa(x.tutar)}<small><button class="dugme kucuk ana" data-a="tekrarekle" data-id="${e(x.anahtar)}">Ekle</button> <button class="dugme kucuk" data-a="tekrargizle" data-id="${e(x.anahtar)}">Gizle</button></small></div></div>`).join("")}</div><div class="not">Geçmiş harcamalarından bulundu. "Ekle" dersen sabit ödeme olur; vadesi gelince hatırlatılır.</div>` : ""; })()}
  ${(() => { const t = S.ay === ayAnahtar(Date.now()) ? tekrarlayanlar(undefined, "gelir").slice(0, 3) : []; return t.length ? `<h2>Düzenli gelir görünüyor</h2><div class="kart liste">${t.map(x => `<div class="satir">${ki(kat(x.kat))}<div class="orta"><b>${e(x.ad)}</b><small>Son ${x.ay} ayda her ay · ayın ${x.gun}. günü civarı</small></div><div class="sag gelir">${kisa(x.tutar)}<small><button class="dugme kucuk ana" data-a="tekrarekle" data-id="${e(x.anahtar)}" data-t="gelir">Ekle</button> <button class="dugme kucuk" data-a="tekrargizle" data-id="${e(x.anahtar)}">Gizle</button></small></div></div>`).join("")}</div><div class="not">"Ekle" dersen sabit gelir olur: geleceği gün ve 30 günlük para tahmini ona göre hesaplanır, gelmediyse hatırlatılır.</div>` : ""; })()}
  ${pasif.length ? `<h2>Bu ayda geçerli olmayanlar</h2><div class="kart liste">${pasif.map(p => `<div class="satir" data-a="planduzenle" data-id="${p.id}">${ki(kat(p.kat))}<div class="orta"><b>${e(p.ad)}</b><small>${p.atla && p.atla[S.ay] ? "Bu ay atlandı · geri almak için dokun" : p.aktif === false ? "Durduruldu" : planHer(p) > 1 && planSonrakiAy(p, S.ay) ? HER_AD[p.her] + " · sıradaki " + ayAdi(planSonrakiAy(p, S.ay)) : ayAdi(p.bas) + (p.bitis ? " – " + ayAdi(p.bitis) : " başlangıçlı")}</small></div><div class="sag solgun">${para(p.tutar)}</div></div>`).join("")}</div>` : ""}`;
}

const donemSec = () => `<div class="bolmeli" style="margin-bottom:12px"><button class="${S.donem === "ay" ? "secili" : ""}" data-a="donem" data-d="ay">Aylık</button><button class="${S.donem === "yil" ? "secili" : ""}" data-a="donem" data-d="yil">Yıllık</button></div>`;
function analizYil() {
  const y = S.ay.slice(0, 4), il = yilGerceklesen(y), seri = yilSerisi(y), gercek = yilAylari(y), oa = ortalamaAylari(y), kalanTk = +y === new Date().getFullYear() ? taksitAylari().filter(x => x.ay > ayAnahtar(Date.now()) && x.ay.slice(0, 4) === y).reduce((t, x) => t + x.tutar, 0) : 0, dokum = kategoriDokumu(il, "gider"), gdokum = kategoriDokumu(il, "gelir");
  const ort = a => oa.reduce((t, s) => t + s[a], 0) / oa.length;
  const gelir = gercek.reduce((t, s) => t + s.gelir, 0), gider = gercek.reduce((t, s) => t + s.gider, 0), dolu = gercek.filter(s => s.gider > 0 || s.gelir > 0);
  const kutu = (a, b, c) => `<div class="kutu"><small>${a}</small><b class="${c || ""}">${b}</b></div>`;
  const enCok = Math.max(1, ...seri.map(s => Math.max(s.gelir, s.gider)));
  const cubuklar = seri.map((s, j) => `<rect x="${j * 26.6 + 3}" y="${130 - s.gelir / enCok * 120}" width="9" height="${s.gelir / enCok * 120}" rx="3" class="g-gelir"/><rect x="${j * 26.6 + 13}" y="${130 - s.gider / enCok * 120}" width="9" height="${s.gider / enCok * 120}" rx="3" class="g-gider"/><text x="${j * 26.6 + 12.5}" y="146" text-anchor="middle">${AYLAR[j].slice(0, 1)}</text>`).join("");
  const kk = yillikKarsilastir(y), rozet = id => { const c = kk.kat[id]; if (!c || c.degisim == null || Math.abs(c.degisim) < 5) return "";
    return `<span class="rozet ${c.degisim > 0 ? "kirmizi" : "yesil"}" title="geçen yıl ${kisa(c.onceki)}">${c.degisim > 0 ? "+" : "−"}%${Math.abs(c.degisim)}</span>`; };
  const sat = (x, top, gid) => `<div style="padding:9px 0;border-bottom:1px solid var(--cizgi)"><div style="display:flex;justify-content:space-between"><span style="display:flex;align-items:center;gap:8px">${ki(kat(x.id), "kucuk")}${e(kat(x.id).ad)}${gid ? rozet(x.id) : ""}</span><span>${para(x.tutar)} <span class="solgun">%${Math.round(x.tutar / top * 100)}</span></span></div><div class="cubuk"><i style="width:${x.tutar / top * 100}%;background:${katRenk(x.id)}"></i></div></div>`;
  return ust("Analiz") + donemSec() + `<div class="not" style="margin:0 0 8px">${+y > new Date().getFullYear() ? y + " henüz gelmedi; yalnız önceden yazılmış taksitler görünür." : y + " yılı · oklarla önceki ve sonraki yıla geç"}${kalanTk > 0.5 ? ` · gelecek aylara yazılmış ${kisa(kalanTk)} taksit toplamlara girmez` : ""}</div>
  <div class="uclu">${kutu("Yıllık gelir", kisa(gelir), "gelir")}${kutu("Yıllık gider", kisa(gider), "gider")}${kutu("Net", (gelir - gider < 0 ? "−" : "") + kisa(Math.abs(gelir - gider)), gelir - gider < 0 ? "gider" : "")}</div>
  <div class="uclu" style="margin-top:8px">${kutu("Aylık ort. gider", oa.length ? kisa(ort("gider")) : "—")}${kutu("Aylık ort. gelir", oa.length ? kisa(ort("gelir")) : "—")}${kutu("Tasarruf oranı", gelir > 0 ? "%" + Math.round((gelir - gider) / gelir * 100) : "—")}</div>
  ${typeof Y.resimPaylas === "function" && il.length ? `<div class="dugmeler" style="margin:10px 0"><button class="dugme" data-a="raporresim" data-k="${y}" style="flex:1">${svg("paylas")}${y} raporunu resim olarak paylaş</button></div>` : ""}
  <h2>Aylar</h2><div class="kart"><svg class="grafik" viewBox="0 0 320 152"><line x1="0" y1="130" x2="320" y2="130" class="g-cizgi"/>${cubuklar}</svg></div>
  <div class="dugmeler" style="margin:0 0 10px"><button class="dugme" data-a="yilozet" data-k="${y}" style="flex:1">Yıl özeti</button><button class="dugme" data-a="yilcsv" data-k="${y}" style="flex:1">Yılın tablosu (Excel)</button></div>
  <div class="kart liste">${dolu.length ? dolu.map(s => `<div class="satir" data-a="ayagit" data-k="${s.ay}"><div class="orta"><b>${AYLAR[+s.ay.slice(5) - 1]}</b><small class="gelir">+${kisa(s.gelir)}</small></div><div class="sag gider">−${kisa(s.gider)}<small>net ${s.net < 0 ? "−" : ""}${kisa(Math.abs(s.net))}</small></div></div>`).join("") : '<div class="bos">Bu yılda işlem yok.</div>'}</div>
  <h2>Yıllık gider kategorileri</h2>
  ${kk.varOnceki && kk.toplamOnceki > 0 ? (dg => `<div class="not" style="margin:0 0 8px">Geçen yılın ${kk.donem} göre toplam gider <b class="${dg > 0 ? "gider" : "gelir"}">%${Math.abs(dg)} ${dg > 0 ? "fazla" : "az"}</b> (${kisa(kk.toplamOnceki)} → ${kisa(kk.toplamBu)}). Rozetler kategori bazında değişimi gösterir.</div>`)(Math.round((kk.toplamBu / kk.toplamOnceki - 1) * 100)) : ""}
  <div class="kart liste">${dokum.length ? dokum.map(x => sat(x, gider, true)).join("") : '<div class="bos">Veri yok.</div>'}</div>
  ${(() => { const bitti = Object.entries(kk.kat).filter(([, c]) => c.bu === 0 && c.onceki > 0).sort((a, b) => b[1].onceki - a[1].onceki); return bitti.length ? `<div class="not">Geçen yıl olup bu yıl hiç olmayan: ${bitti.slice(0, 5).map(([id, c]) => e(kat(id).ad) + " (" + kisa(c.onceki) + ")").join(", ")}</div>` : ""; })()}
  <h2>En çok harcanan yerler</h2><div class="kart liste">${yerSatirlari(isyeriDokumu(il, 10))}</div>
  ${gdokum.length ? `<h2>Yıllık gelir kaynakları</h2><div class="kart liste">${gdokum.map(x => sat(x, gelir)).join("")}</div>` : ""}`;
}
function analiz() {
  if (S.donem === "yil") return analizYil();
  const il = ayIslemleri(S.ay), o = ayOzeti(S.ay), dokum = kategoriDokumu(il, "gider"), gdokum = kategoriDokumu(il, "gelir");
  const seri = aylikSeri(S.ay, 6), th = aySonuTahmini(S.ay), yerler = isyeriDokumu(il, 8);
  const giderler = il.filter(i => i.t === "gider" && tlMi(i));
  const gunSay = S.ay === ayAnahtar(Date.now()) ? new Date().getDate() : aydakiGun(S.ay);
  const gunluk = {}; for (const i of giderler) gunluk[gunAnahtar(i.zaman)] = (gunluk[gunAnahtar(i.zaman)] || 0) + i.tutar;
  const enGun = Object.entries(gunluk).sort((a, b) => b[1] - a[1])[0];
  const sabit = giderler.filter(i => i.planId).reduce((t, i) => t + i.tutar, 0);
  const enBuyuk = [...giderler].sort((a, b) => b.tutar - a.tutar)[0];
  const ort6 = seri.slice(0, 5).filter(s => s.gider > 0); const ortalama = ort6.length ? ort6.reduce((t, s) => t + s.gider, 0) / ort6.length : 0;
  const hesaba = {}; for (const i of giderler) { const t = hesap(i.hesap).tur; hesaba[t] = (hesaba[t] || 0) + i.tutar; }
  const hl = Object.entries(hesaba).sort((a, b) => b[1] - a[1]), HAD = {nakit: "Nakit", banka: "Havale / banka", kart: "Kredi kartı", dijital: "Mobil ödeme"};
  const kutu = (a, b, c) => `<div class="kutu"><small>${a}</small><b class="${c || ""}">${b}</b></div>`;
  const oncekiDokum = {gider: kategoriDokumu(ayIslemleri(ayKaydir(S.ay, -1)), "gider"), gelir: kategoriDokumu(ayIslemleri(ayKaydir(S.ay, -1)), "gelir")};
  const katSatir = (x, toplam, tur) => {
    const acik = S.acik[x.id], altlar = Object.entries(x.alt).sort((a, b) => b[1] - a[1]);
    const onceki = (oncekiDokum[tur].find(y => y.id === x.id) || {tutar: 0}).tutar;
    const degisim = onceki > 0 ? Math.round((x.tutar / onceki - 1) * 100) : null;
    return `<div style="border-bottom:1px solid var(--cizgi)" data-a="katac" data-id="${x.id}"><div class="satir" style="border:0">${ki(kat(x.id))}
      <div class="orta"><b>${e(kat(x.id).ad)}${degisim != null && Math.abs(degisim) >= 5 ? `<span class="rozet ${(degisim > 0) === (tur === "gider") ? "kirmizi" : "yesil"}">${degisim > 0 ? "▲" : "▼"} %${Math.abs(degisim)}</span>` : ""}</b>
        <div class="cubuk"><i style="width:${x.tutar / toplam * 100}%;background:${katRenk(x.id)}"></i></div></div>
      <div class="sag">${para(x.tutar)}<small>%${Math.round(x.tutar / toplam * 100)}</small></div></div>
      ${acik ? `<div style="padding:0 0 10px 52px"><button class="dugme kucuk" data-a="katdetay" data-id="${x.id}" style="margin-bottom:6px">Ayrıntı ve 6 aylık seyir</button>${altlar.map(a => `<div style="display:flex;justify-content:space-between;font-size:13px;color:var(--solgun);padding:4px 0"><span>${e(a[0])}</span><span>${para(a[1])}</span></div>`).join("")}</div>` : ""}</div>`;
  };
  return ust("Analiz") + donemSec() + `
  ${typeof Y.resimPaylas === "function" && il.length ? `<div class="dugmeler" style="margin:0 0 10px"><button class="dugme" data-a="raporresim" data-k="${S.ay}" style="flex:1">${svg("paylas")}Bu ayın raporunu resim olarak paylaş</button></div>` : ""}
  <div class="kart">${tasarrufHalka(o)}</div>
  ${il.length ? nereyeKarti() : ""}
  <h2>Son 6 ay</h2><div class="kart">${sutunlar(seri)}${ortalama > 0 && o.gider > 0 ? `<div class="not">Önceki ayların ortalama gideri ${kisa(ortalama)}; bu ay ${o.gider >= ortalama ? "%" + Math.round((o.gider / ortalama - 1) * 100) + " üstünde" : "%" + Math.round((1 - o.gider / ortalama) * 100) + " altında"}.</div>` : ""}</div>
  <h2>Ay içi gidiş</h2><div class="kart">${cizgiler(birikimli(S.ay), birikimli(ayKaydir(S.ay, -1)))}
    ${th && o.gider > 0 ? `<div class="not">Günde ortalama ${kisa(th.gunluk)} değişken harcama. Bu hızla ve bekleyen ${kisa(th.bekleyen)} sabit ödemeyle ay sonu tahmini <b style="color:var(--yazi)">${kisa(th.tahmin)}</b>.</div>` : ""}</div>
  <h2>Gider kategorileri</h2><div class="kart">${halka(dokum, o.gider)}</div>
  ${dokum.length ? `<div class="kart liste">${dokum.map(x => katSatir(x, o.gider, "gider")).join("")}<div class="not" style="padding-bottom:10px;margin-top:8px">Alt kategorileri görmek için satıra dokun. Rozet önceki aya göre değişimi gösterir.</div></div>` : ""}
  ${gdokum.length ? `<h2>Gelir kaynakları</h2><div class="kart liste">${gdokum.map(x => katSatir(x, o.gelir, "gelir")).join("")}</div>` : ""}
  <h2>Varlık seyri</h2><div class="kart">${(() => { const v = varlikSerisi(6); return alanCizgi(v.map(x => x.deger), v.map(x => AYLAR[+x.ay.slice(5) - 1].slice(0, 3)), "varlik") + `<div class="not">Hesaplarının ay sonlarındaki toplamı. Bugün ${para(v[5].deger)}${v[0].deger !== v[5].deger ? `; 6 ay öncesine göre <b class="${v[5].deger >= v[0].deger ? "gelir" : "gider"}">${v[5].deger >= v[0].deger ? "+" : "−"}${kisa(Math.abs(v[5].deger - v[0].deger))}</b>` : ""}.</div>`; })()}</div>
  <h2>Haftanın günleri</h2><div class="kart">${giderler.length ? haftaSutun(giderler) : bos("takvim", "Veri yok.")}</div>
  <h2>Rakamlar</h2><div class="uclu">${kutu("Günlük ortalama", kisa(o.gider / gunSay))}${kutu("Sabit giderler", o.gider ? "%" + Math.round(sabit / o.gider * 100) : "—")}${kutu("İşlem sayısı", String(giderler.length))}</div>
  <div class="uclu" style="margin-top:8px">${kutu("En pahalı gün" + (enGun ? " · " + +enGun[0].slice(8) + " " + AYLAR[+enGun[0].slice(5, 7) - 1].slice(0, 3) : ""), enGun ? kisa(enGun[1]) : "—")}${kutu("En büyük gider", enBuyuk ? kisa(enBuyuk.tutar) : "—")}${kutu("Ortalama gider", giderler.length ? kisa(o.gider / giderler.length) : "—")}</div>
  <h2>Ödeme şekline göre</h2><div class="kart">${hl.length ? `<div class="yigin">${hl.map(h => `<i style="width:${h[1] / o.gider * 100}%;background:${HESAP_RENK[h[0]]}"></i>`).join("")}</div>
    <div class="dilimler" style="margin-top:10px">${hl.map(h => `<div><i style="background:${HESAP_RENK[h[0]]}"></i><span>${HAD[h[0]]}</span><b>${para(h[1])}</b><em>%${Math.round(h[1] / o.gider * 100)}</em></div>`).join("")}</div>` : bos("kart", "Veri yok.")}</div>
  <h2>En çok harcanan yerler</h2><div class="kart liste">${yerSatirlari(yerler)}</div>`;
}

const HARCAMA_BILDIR = {butce: "Bütçenin %80'i dolunca ve aşılınca", hepsi: "Okunan her harcamada", kapali: "Kapalı"};
function harcamaBildirSayfasi() {
  const v = D.ayar.harcamaBildir || "butce", tb = D.butceler._toplam > 0;
  sayfaAc(baslik("Harcama bildirimi") + `<div class="kart liste">${Object.entries({butce: "Aylık toplam bütçen bir harcamayla %80'i ya da sınırı geçerse", hepsi: "Yer, tutar ve bütçeden kalan; bütçe uyarısı da gelir", kapali: "Hiç bildirim gelmez"}).map(([k, a]) => `<div class="satir" data-a="harcamasec" data-k="${k}"><div class="orta"><b>${{butce: "Yalnız bütçe uyarısı", hepsi: "Her harcamada", kapali: "Kapalı"}[k]}</b><small style="white-space:normal">${a}</small></div><div class="sag">${v === k ? svg("tamam") : ""}</div></div>`).join("")}</div>
    <div class="not">Uygulama kapalıyken otomatik okunan harcamalar için gelir. ${tb ? "" : "Bütçe uyarısı için Daha → Bütçeler'den toplam bütçe belirlemen gerekir. "}${yerel("bildirimErisimiVar") ? "" : "Otomatik okuma şu an kapalı; önce onu açman gerekir."}</div>`);
}
function daha() {
  const sms = Y.smsModu(), izin = sms && Y.smsIzinVar();
  const m = (a, baslik, alt, ikon, renk) => `<div class="satir" data-a="${a}">${mi(ikon, renk)}<div class="orta"><b>${baslik}</b><small>${alt}</small></div><div class="sag solgun">${svg("ileri")}</div></div>`;
  const bo = borcOzeti();
  return `<div class="ust"><h1>Daha</h1></div>
  <h2>Hesap ve bütçe</h2><div class="kart liste">
    ${m("hesaplar", "Hesaplar", D.hesaplar.length + " hesap · toplam " + para(toplamVarlik()), "cuzdan", "#34C77B")}
    ${m("butceler", "Bütçeler", (n => n ? n + " bütçe sınırı var" : "Ayda en çok ne harcamak istediğini yaz")(Object.values(D.butceler).filter(x => x > 0).length), "hedef", "#EF5B6B")}
    ${m("kategoriler", "Kategoriler", D.kategoriler.length + " kategori · simge, renk ve alt kategoriler", "klasor", "#F5A623")}
    ${m("etiketler", "Etiketler", tumEtiketler().length ? tumEtiketler().length + " etiket" : "Tatil, tadilat gibi işaretlerle toplam maliyet", "etiket", "#22B8C4")}
    ${m("doviz", "Döviz kurları", (() => { const k = D.ayar.kur || {}, l = ["USD", "EUR", "GBP"].filter(x => k[x] > 0).map(x => x + " " + String(k[x]).replace(".", ",")); return (l.length ? l.join(" · ") : "Dolar/euro harcamaları TL'ye çevirmek için") + (dovizBekleyen().length ? " · " + dovizBekleyen().length + " işlem bekliyor" : ""); })(), "para", "#E0B341")}</div>
  <h2>Ödemeler ve borçlar</h2><div class="kart liste">
    ${m("ayabakis", "Bu ay seni ne bekliyor", (r => r.l.length ? bekleyenYazi(r) || r.l.length + " kayıt" : "Ödemeler, garanti bitişleri ve önemli günler tek ekranda")(ayBekleyen(ayAnahtar(Date.now()))), "bayrak", "#5B8DEF")}
    ${m("yaklasan", "Önümüzdeki 30 gün", "Sabit ödemeler, kart ekstreleri, taksitler — tarih sırasıyla", "takvim", "#A07CF5")}
    ${(() => { const t = taksitliler(), k = krediler(), n = [k.length ? k.length + " kredi" : "", t.length ? t.length + " alışveriş" : ""].filter(Boolean); return n.length ? m("taksitler", "Taksit ve krediler", n.join(", ") + " · kalan " + para([...t, ...k].reduce((a, x) => a + x.kalan, 0)), "kart", "#EC5C9A") : ""; })()}
    ${m("borclar", "Borç ve alacak defteri", "Alacak " + kisa(bo.alacak) + " · borç " + kisa(bo.borc), "kisiler", "#5B8DEF")}
    ${m("borcplan", "Bütün borçlarım", (b => b.toplam > 0.5 ? "Toplam " + kisa(b.toplam) + (b.son ? " · takvimli olanların bitişi " + ayAdi(b.son) : "") : "Kredi, taksit, kart borcu ve kişilere borç tek yerde")(borcTablosu()), "bayrak", "#EC5C9A")}
    ${m("abonelikler", "Abonelikler", (() => { const ab = abonelikOzeti(); return ab.l.length ? ab.l.length + " abonelik · ayda " + kisa(ab.aylik) + " · yılda " + kisa(ab.aylik * 12) : "Netflix, Spotify gibi ödemeler tek ekranda"; })(), "yenile", "#EC5C9A")}
    ${m("zamlar", "Zam Takibi", (l => l.length ? l.length + " ödemende artış var: " + l.slice(0, 2).map(x => e(x.s.ad)).join(", ") + (l.length > 2 ? "…" : "") : "Aboneliğin, faturan ne kadar arttı; geçen yıl bu ay ne ödüyordun")(zamDurumlari().filter(x => x.tur !== "bekle")), "artis", "#EF5B6B")}
    ${m("alma", "Almadan önce hesapla", "Bir şeyi alırsan bütçen ve gelecek ayların nasıl etkilenir", "sepet", "#34C77B")}
    ${m("istekler", "Almak istediklerim", (o => o.bekleyen.n ? o.bekleyen.n + " istek bekliyor" + (o.bekleyen.t ? " · " + kisa(o.bekleyen.t) : "") + (istekHazir().length ? " · karar zamanı gelen var" : "") : o.vazgec.n ? "Vazgeçince cebinde kalan " + kisa(o.vazgec.t) : "Hemen alma, yaz; süresi dolunca hâlâ istiyor musun diye sorayım")(istekOzeti()), "yildiz", "#F5A623")}
    ${m("garantiler", "Garanti ve iade", (r => r.surer.length ? r.surer.length + " ürün · " + (d => d.iadeKalan >= 0 && d.iadeSon && !(d.kalan >= 0 && d.kalan < d.iadeKalan) ? "ilk iade günü " + gunYazi(d.iadeSon) : "ilk biten " + gunYazi(d.bitis))(r.surer[0].d) : r.biten.length ? r.biten.length + " ürünün süresi bitti" : "Aldıklarının garanti ve iade süresi, belgesinin fotoğrafı")(garantiSirali()), "kalkan", "#34C77B")}</div>
  <h2>Raporlar</h2><div class="kart liste">
    ${m("nereye", "Para nereye gitti?", ayAdi(S.ay) + " giderleri, önceki 3 ayın ortalamasıyla yan yana", "pasta", "#5B8DEF")}
    ${m("kapanis", "Ay kapanışı", "Ayın özeti: bütçe sonucu, artan-azalan kalemler, ödenmeyenler", "evrak", "#22B8C4")}
    ${m("yilozet", "Yıl özeti", "Yılın toplamı, geçen yılla yan yana, en çok artan ve azalan kalemler", "evrak", "#F2743E")}
    ${m("yilyuku", "Yıla bakış", "Sabitler, taksitler ve sabit gelirler ay ay; hangi borç ne zaman bitiyor", "takvim", "#A07CF5")}</div>
  <h2>Birikim, harçlık, ortak hesap</h2><div class="kart liste">
    ${m("hedefler", "Kumbara · birikim hedefleri", D.hedefler.length ? D.hedefler.length + " hedef · biriken " + kisa(hedefOzeti().biriken) : "Tatil, araba, acil durum fonu…", "bayrak", "#A07CF5")}
    ${m("harclik", "Harçlık defteri", (D.harclik || []).length ? D.harclik.map(c => c.ad + ": cebinde " + kisa(harclikDurumu(c).kalan)).join(" · ") : "Çocuğa verdiğin harçlık ve onun harcadıkları", "cocuk", "#F2743E")}
    ${m("ortak", "Ortak harcama", (l => l.length ? l.map(o => e(o.ad)).slice(0, 3).join(" · ") : "Tatilde, evde kim ne ödedi; kim kime ne verecek")((D.ortak || []).filter(o => !o.kapali)), "kisiler", "#22B8C4")}</div>
  <h2>Görünüm ve güvenlik</h2><div class="kart liste">
    ${m("gorunumayar", "Tema ve renkler", (TEMALAR[D.ayar.tema] || TEMALAR.gece).ad + " tema", "palet", "#EC5C9A")}
    ${m("kilit", "Kilit ve gizlilik", (D.ayar.pin ? "Şifre soruluyor" + (D.ayar.parmak ? " · parmak izi" : "") : "Şifre yok; koymak için dokun") + (D.ayar.ekranGizli ? " · ekran görüntüsü engelli" : ""), "kilit", "#7C6CF2")}
    ${typeof Y.haftalik === "function" ? m("haftalikac", "Haftalık özet bildirimi", D.ayar.haftalik ? "Açık · her pazartesi sabahı" : "Kapalı", "grafik", "#34C77B") : ""}
    ${typeof Y.harcamaOzeti === "function" ? m("harcamabildir", "Harcama bildirimi", HARCAMA_BILDIR[D.ayar.harcamaBildir || "butce"] + (D.ayar.harcamaBildir !== "kapali" && yerel("bildirimVar") === false ? " · bildirim izni kapalı" : ""), "zil", "#22B8C4") : ""}
    ${typeof Y.zamHaber === "function" ? m("zambildir", "Zam bildirimi", zamBildirAcik() ? "Açık · abonelik ya da faturan kalıcı artınca" + (yerel("bildirimVar") === false ? " · bildirim izni kapalı" : "") : "Kapalı", "artis", "#EF5B6B") : ""}
    ${m("hatirlat", "Ödeme hatırlatmaları", D.ayar.hatirlat ? "Açık · vadesinden bir gün önce ve vade günü" : "Kapalı", "zil", "#FF8A4C")}</div>
  <h2>Banka ve Vodafone Pay SMS'leri</h2><div class="kart liste">
    ${sms ? (izin ? m("smstara", "SMS'leri şimdi tara", "Uygulama her açılışta kendisi de tarar", "mesaj", "#22B8C4")
                  : m("smsizin", "SMS okuma iznini ver", "Harcamalar SMS'ten kendiliğinden eklenir", "kilit", "#22B8C4")) : ""}
    ${m("otomatik", "Otomatik okuma", yerel("bildirimErisimiVar") ? "Açık · harcamalar kendiliğinden ekleniyor" : "Kapalı · açmak için dokun", "simsek", "#F5A623")}
    ${m("pano", "Kopyalanan SMS'i ekle", "Banka SMS'ini kopyala, buraya dokun", "pano", "#22B8C4")}
    <div class="not" style="padding:0 0 10px">Mesajlar'da SMS'e basılı tutup Paylaş → Tatlı Cüzdan da diyebilirsin. Veriler yalnızca bu telefonda durur; uygulama hiçbir veriyi dışarı göndermez.</div></div>
  <h2>Veri</h2><div class="kart liste">
    ${m("csv", "Excel'e aktar", ayAdi(S.ay) + " işlemleri, İndirilenler klasörüne", "indir", "#5FAD56")}
    ${m("csvhepsi", "Tüm işlemleri Excel'e aktar", D.islemler.length + " işlem, bütün aylar tek dosyada", "indir", "#5FAD56")}
    ${m("iceaktar", "Excel'den içe aktar", "Eski defterini ya da bankadan indirdiğin tabloyu al; sütunları kendisi eşler", "evrak", "#5FAD56")}
    ${S.geriYukleOnce ? m("geriyuklegeri", "Geri yüklemeyi geri al", "Az önce yüklediğin yedeği bırak, önceki kayıtlarına dön", "iade", "#EF5B6B") : ""}
    ${typeof Y.otoYedekAyar === "function" ? m("otoyedek", "Otomatik yedek", D.ayar.otoYedek ? "Açık · haftada bir" + (+yerel("otoYedekZaman") ? " · son: " + new Date(+yerel("otoYedekZaman")).toLocaleDateString("tr-TR") : "") : "Kapalı · açarsan haftada bir kendiliğinden alınır", "yenile", "#3CA4E8") : ""}
    ${m("yedek", "Yedek al", D.ayar.sonYedek ? "Son yedek: " + new Date(D.ayar.sonYedek).toLocaleDateString("tr-TR") : "Bütün veriler tek dosya olarak İndirilenler'e", "kayit", "#3CA4E8")}
    ${typeof Y.tamYedek === "function" ? m("tamyedek", "Tam yedek (fiş fotoğraflarıyla)", "Kayıtlar ve bütün fiş fotoğrafları tek zip dosyası; geri yüklemede ikisi de gelir", "kayit", "#3CA4E8") : ""}
    ${sifreVar() ? m("sifreliyedek", "Şifreli yedek al", "Dosyayı şifresini bilen açar; Drive'a, e-postaya koymak için güvenli", "kilit", "#3CA4E8") : ""}
    ${(n => n ? m("ciftler", "Çift kayıt olabilir", n + " harcama iki kez yazılmış görünüyor", "iade", "#F5A623") : "")(ciftKayitlar().length)}
    ${(D.silinen || []).length ? m("silinenler", "Son silinenler", D.silinen.length + " işlem · 30 gün içinde geri alabilirsin", "sil", "#8D99AE") : ""}
    ${m("denetim", "Sistem denetimi", "Otomatik okuma, kilit, yedek, kayıtların sağlığı — telefonda tek dokunuşla sınar", "yenile", "#2FB36B")}
    ${m("geriyukle", "Yedekten geri yükle", "Daha önce aldığın yedek dosyasını seç (şifreli olabilir)", "yenile", "#8D99AE")}</div>
  <h2>Uygulama</h2><div class="kart liste">
    ${m("yenilikler", "Yenilikler", "Bu sürümle neler geldi", "yildiz", "#E0B341")}</div>
  <div class="not" style="text-align:center;margin-top:18px">Tatlı Cüzdan ${e(Y.surum())} · arayüz ${ARAYUZ_SURUM} · ${D.islemler.length} işlem<br><span id="gdurum">${e(yerel("guncellemeDurumu") || "")}</span></div>
  ${typeof Y.guncellemeBak === "function" ? '<div class="dugmeler" style="justify-content:center"><button class="dugme kucuk" data-a="gbak">Güncellemeyi denetle</button></div>' : ""}
  ${yerel("kurmaIzni") === 0 ? `<div class="kart liste" style="margin-top:12px">${m("kurizin", "Sormadan güncellensin", "Dokun, açılan ekranda Tatlı Cüzdan'a izin ver. Yalnız bir kez gerekir", "indir", "#34C77B")}</div>` : yerel("kurmaIzni") === 1 ? '<div class="not" style="text-align:center">Yeni sürümler sen uygulamayı kullanmazken kendiliğinden kurulur.</div>' : ""}`;
}

// ---------------------------------------------------------------- alt sayfa (form)
const _azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
let _sonSekme = "";
/** Sekme değişince bölümler sırayla belirir; özet ekranında toplam varlık sayarak gelir. */
function canlandir() {
  if (_azHareket || _sonSekme === S.sekme + S.ay) return;
  _sonSekme = S.sekme + S.ay;
  [...$("#uyg").children].forEach((el, j) => { el.style.animationDelay = Math.min(j, 10) * 35 + "ms"; el.classList.add("belir"); });
  const b = $(".kahraman .buyuk"); if (!b) return;
  const hedef = toplamVarlik(), t0 = performance.now(), sure = 700;
  const adim = t => { const k = Math.min(1, (t - t0) / sure), v = hedef * (1 - Math.pow(1 - k, 3)); if (!b.isConnected) return; b.textContent = (v < 0 ? "−" : "") + para(Math.abs(v)); if (k < 1) requestAnimationFrame(adim); };
  requestAnimationFrame(adim);
}
/** Hedefe ulaşınca kısa bir konfeti. */
function konfeti() {
  if (_azHareket) return;
  const c = document.createElement("canvas"), x = c.getContext("2d"), W = c.width = innerWidth * 2, H = c.height = innerHeight * 2;
  c.style.cssText = "position:fixed;top:0;right:0;bottom:0;left:0;width:100%;height:100%;pointer-events:none;z-index:60"; document.body.appendChild(c);
  const renk = ["#34C77B", "#F5A623", "#5B8DEF", "#EC5C9A", "#A07CF5", "#22B8C4"];
  const p = Array.from({length: 140}, () => ({x: W / 2, y: H * .35, vx: (Math.random() - .5) * 34, vy: -Math.random() * 38 - 10, r: Math.random() * 10 + 6, c: renk[Math.floor(Math.random() * renk.length)], a: Math.random() * 6}));
  const t0 = performance.now();
  const ciz_ = t => { x.clearRect(0, 0, W, H); for (const q of p) { q.vy += 1.3; q.vx *= .99; q.x += q.vx; q.y += q.vy; q.a += .2; x.save(); x.translate(q.x, q.y); x.rotate(q.a); x.fillStyle = q.c; x.fillRect(-q.r / 2, -q.r / 4, q.r, q.r / 2); x.restore(); }
    if (t - t0 < 2200) requestAnimationFrame(ciz_); else c.remove(); };
  requestAnimationFrame(ciz_);
}
function sayfaAc(html) { $("#sayfa").innerHTML = html; $("#sayfa").hidden = false; $("#perde").hidden = false; $("#sayfa").scrollTop = 0; sigdir($("#sayfa")); }
function sayfaKapat() { _donus = null; $("#sayfa").hidden = true; $("#perde").hidden = true; F = null; guncelDene(); }
/** Formda yazılmış ama kaydedilmemiş bir şey var mı (yalnız işlem formu). */
function yarimMi() {
  if (!F || F.tip !== "islem" || $("#sayfa").hidden) return false; formOku(); const i = F.asil;
  if (!i) return !!(String(F.tutar || "").trim() || (F.not || "").trim() || (F.ek || "").trim());
  return kurus(sayi(F.tutar)) !== i.tutar || F.t !== i.t || (F.t !== "transfer" && (F.kat !== i.kat || (F.alt || "") !== (i.alt || ""))) || F.hesap !== i.hesap || F.tarih !== tarihDeger(i.zaman) || (F.not || "") !== (i.isyeri || i.not || "") || (F.ek || "").trim() !== (i.ek || "") || (F.etiket || "") !== (i.etiket || []).join(", ");
}
const yarimAc = f => { if (f.asil && !D.islemler.includes(f.asil)) return tost("Bu işlem artık yok."); F = f; f.cizildi = false; _donus = null; islemFormuCiz(); };
/** ✕, dışarı dokunma ve geri tuşu: yanlışlıkla kapanan formda yazılanlar "Geri dön" ile gelir. */
function vazgec() { const f = !_donus && yarimMi() ? F : null; sayfaKapat(); if (f) tost(f.asil ? "Değişiklik kaydedilmedi." : "İşlem kaydedilmedi.", "Geri dön", () => yarimAc(f)); }
const baslik = t => `<h3>${t}<button data-a="kapat" aria-label="Kapat">✕</button></h3>`;
const tarihDeger = t => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const hesapSecenekleri = sec => D.hesaplar.map(h => `<option value="${h.id}" ${h.id === sec ? "selected" : ""}>${e(h.ad)}</option>`).join("");

function islemFormu(i) {
  F = i ? {tip: "islem", id: i.id, t: i.t, tutar: String(i.tutar).replace(".", ","), kat: i.kat, alt: i.alt || "", hesap: i.hesap, hedef: i.hedef || "", tarih: tarihDeger(i.zaman), not: i.isyeri || i.not || "", ek: i.ek || "", etiket: (i.etiket || []).join(", "), asil: i}
        : {tip: "islem", t: "gider", tutar: "", kat: "", alt: "", hesap: D.ayar.sonHesap && D.hesaplar.some(h => h.id === D.ayar.sonHesap) ? D.ayar.sonHesap : D.hesaplar[0].id, hedef: (D.hesaplar[1] || D.hesaplar[0]).id, tarih: tarihDeger(Date.now()), not: "", ek: "", etiket: "", taksit: "1"};
  islemFormuCiz();
}
function islemFormuCiz() {
  const yer = F.cizildi && !$("#sayfa").hidden ? $("#sayfa").scrollTop : 0; F.cizildi = true;      // kategori seçince form başa atlamasın
  const tr = F.t === "transfer", kl = D.kategoriler.filter(k => k.tur === F.t), secili = kl.find(k => k.id === F.kat), sik = !F.id && !tr ? sikKullanilanlar(F.t) : [];
  sayfaAc(baslik(F.id ? "İşlemi düzenle" : "Yeni işlem") + `
  <div class="tursec">${[["gider", "Gider"], ["gelir", "Gelir"], ["transfer", "Transfer"]].map(t => `<button data-a="ftur" data-t="${t[0]}" class="${F.t === t[0] ? "secili" : ""}">${t[1]}</button>`).join("")}</div>
  ${!F.id && !tr ? `<div class="hizli-satir"><input type="text" id="f_hizli" placeholder="Hızlı yaz: 120 migros dün" autocomplete="off" enterkeyhint="done"><button class="dugme kucuk" data-a="fhizli">Doldur</button></div>` : ""}
  <input type="text" inputmode="decimal" id="f_tutar" class="tutargir ${F.t}" placeholder="0,00 ₺" value="${e(F.tutar)}">
  ${sik.length ? `<div class="cipler">${sik.map((x, j) => `<button class="cip" data-a="fsik" data-j="${j}">${kim(kat(x.kat))}${e(x.not || x.alt || kat(x.kat).ad)}</button>`).join("")}</div>` : ""}
  ${tr ? "" : `<label>Kategori</label><div class="katizgara">${kl.map(k => `<button data-a="fkat" data-id="${k.id}" class="${F.kat === k.id ? "secili" : ""}" style="--r:${katRenk(k.id)}">${ki(k)}<em>${e(k.ad)}</em></button>`).join("")}
      <button class="yeni" data-a="fkatyeni"><div class="ki">${svg("arti")}</div><em>Yeni</em></button></div>
    ${secili ? `<label>Alt kategori</label><div class="cipler" style="flex-wrap:wrap">${secili.alt.map(a => `<button class="cip ${F.alt === a ? "secili" : ""}" data-a="falt" data-v="${e(a)}">${e(a)}</button>`).join("")}<button class="cip kesik" data-a="faltyeni">${svg("arti")}Ekle</button></div>
      ${F.altGir ? `<div style="display:flex;gap:8px;margin-top:8px"><input type="text" id="f_yenialt" placeholder="Yeni alt kategori adı"><button class="dugme ana" data-a="faltekle">Ekle</button></div>` : ""}` : ""}`}
  <div class="iki"><div><label>${tr ? "Nereden" : F.t === "gelir" ? "Hangi hesaba" : "Nereden ödendi"}</label><select id="f_hesap">${hesapSecenekleri(F.hesap)}</select></div>
    <div>${tr ? `<label>Nereye</label><select id="f_hedef">${hesapSecenekleri(F.hedef)}</select>` : `<label>Tarih</label><input type="date" id="f_tarih" value="${F.tarih}">`}</div></div>
  ${tr ? `<label>Tarih</label><input type="date" id="f_tarih" value="${F.tarih}">` : ""}
  ${!F.id && F.t === "gider" && hesap(F.hesap).tur === "kart" ? `<label>Taksit</label><select id="f_taksit">${[1, 2, 3, 4, 5, 6, 9, 12, 18, 24, 36].map(n => `<option value="${n}" ${+F.taksit === n ? "selected" : ""}>${n === 1 ? "Tek çekim" : n + " taksit"}</option>`).join("")}</select>` : ""}
  <label>${tr ? "Not" : "Açıklama (yer, kişi, not)"}</label><input type="text" id="f_not" placeholder="${tr ? "örn. ATM'den çekim" : F.t === "gelir" ? "örn. Kasım maaşı" : "örn. Migros, elektrik faturası"}" value="${e(F.not)}">
  ${F.id && F.asil && F.asil.t === "gider" ? (y => y && y.il.length > 1 ? `<div class="serit" data-a="yer" data-v="${e(F.asil.isyeri || F.asil.not)}" style="margin-top:10px">${svg("dukkan")}<span><b>${e(y.ad)}</b> · 12 ayda ${kisa(y.yil)}, ${y.adet} alışveriş</span>${svg("ileri")}</div>` : "")(yerGecmisi(F.asil.isyeri || F.asil.not || "")) : ""}
  ${F.id && F.asil && F.asil.t === "gider" && !F.asil.planId ? garantiFormSatiri(F.asil) : ""}
  ${F.ek || F.ekGir ? `<label>Ek not (isteğe bağlı)</label><textarea id="f_ek" rows="2" maxlength="300" placeholder="örn. garanti 2 yıl, fatura no, kime alındı" style="width:100%;box-sizing:border-box;font:inherit;font-size:15px;padding:11px 12px;border-radius:14px;border:1px solid var(--cizgi);background:var(--kart2,transparent);color:var(--yazi);resize:vertical">${e(F.ek || "")}</textarea>` : '<div style="margin-top:8px"><button class="cip kesik" data-a="feknot">' + svg("arti") + "Ek not yaz</button></div>"}
  <label>Etiketler (isteğe bağlı)</label><input type="text" id="f_etiket" placeholder="örn. tatil, ev tadilatı" value="${e(F.etiket || "")}" style="font-size:15px">
  ${tumEtiketler().length ? `<div class="cipler" style="margin-top:6px">${tumEtiketler().slice(0, 8).map(t => `<button class="cip ${etiketCoz(F.etiket).includes(t.ad) ? "secili" : ""}" data-a="fetiket" data-v="${e(t.ad)}">#${e(t.ad)}</button>`).join("")}</div>` : ""}
  ${F.id && typeof Y.fisSec === "function" ? (F.asil.fis ? `<label>Fiş fotoğrafı</label><img class="fis" data-a="fisbuyut" src="${yerel("fisOku", F.asil.fis) || ""}" alt="Fiş"><div class="dugmeler" style="margin-top:8px"><button class="dugme kucuk" data-a="fisekle">Değiştir</button><button class="dugme kucuk tehlike" data-a="fissil">Fotoğrafı kaldır</button></div>`
      : `<div class="dugmeler" style="margin-top:12px">${typeof Y.fisCek === "function" ? `<button class="dugme" data-a="fiscek" style="flex:1">${svg("kamera")}Fişi çek</button><button class="dugme" data-a="fisekle" style="flex:1">Galeriden</button>` : `<button class="dugme" data-a="fisekle" style="flex:1">${svg("kamera")}Fiş ya da fatura fotoğrafı ekle</button>`}</div>`) : ""}
  ${F.asil && F.asil.doviz ? `<div class="not">Asıl tutar ${_pf.format(F.asil.doviz.tutar)} ${F.asil.doviz.pb}; ${String(F.asil.doviz.kur).replace(".", ",")} kurla TL'ye çevrildi. Ekstrendeki gerçek tutar farklıysa yukarıdaki tutarı düzelt.</div>` : ""}
  ${F.asil && F.asil.pb && F.asil.pb !== "TL" ? `<div class="not">Bu işlem ${F.asil.pb} cinsinden; toplamlara girmiyor. Daha → Döviz kurları'ndan kur girersen TL'ye çevrilir.</div>` : ""}
  ${F.asil && F.asil.govde ? `<label>Kaynak SMS</label><div class="not" style="margin:0">${e(F.asil.govde)}</div>` : ""}
  ${F.asil && F.asil.taksit ? `<div class="not">Taksitli alışverişin ${F.asil.taksit.sira}. taksiti (${F.asil.taksit.toplam} taksit). Silersen bütün taksitleri silmek isteyip istemediğin sorulur.</div>` : ""}
  <div class="dugmeler"><button class="dugme ana" data-a="fkaydet" style="flex:1">${F.id ? "Kaydet" : "Ekle"}</button>${F.id ? "" : '<button class="dugme" data-a="fkaydetyeni">Ekle + yeni</button>'}${F.id ? '<button class="dugme" data-a="fkopya">Kopyala</button>' + (F.t === "gider" && !(F.asil && F.asil.grup) ? '<button class="dugme" data-a="fbolac">Böl</button>' + (F.asil && tlMi(F.asil) ? '<button class="dugme" data-a="fbolusac">Bölüş</button>' : "") : "") + '<button class="dugme tehlike" data-a="fsil">Sil</button>' : ""}</div>
  ${F.bol ? `<h2>Harcamayı böl</h2><div class="not" style="margin-top:0">Tutarın bir kısmını başka kategoriye ayır (örn. marketten alınan oyuncak). Ayrılan kısım yeni bir işlem olur.</div>
    <div class="iki"><div><label>Ayrılacak tutar (₺)</label><input type="text" inputmode="decimal" id="f_boltutar" placeholder="0,00"></div><div><label>Kategorisi</label><select id="f_bolkat">${D.kategoriler.filter(k => k.tur === "gider" && k.id !== F.kat).map(k => `<option value="${k.id}">${e(k.ad)}</option>`).join("")}</select></div></div>
    <div class="dugmeler"><button class="dugme ana" data-a="fbol" style="flex:1">Böl ve kaydet</button></div>` : ""}
  ${F.bolus ? `<h2>Biriyle bölüş</h2><div class="not" style="margin-top:0">Onun payı borç ve alacak defterine alacağın olarak yazılır. Bu harcamanın tutarı değişmez.</div>
    <div class="iki"><div><label>Kiminle</label><input type="text" id="f_boluskisi" list="kisiler" autocomplete="off" placeholder="Ad">${kisiListesi()}</div><div><label>Onun payı (₺)</label><input type="text" inputmode="decimal" id="f_boluspay" value="${sayi(F.tutar) > 0 ? String(kurus(sayi(F.tutar) / 2)).replace(".", ",") : ""}"></div></div>
    <div class="dugmeler"><button class="dugme ana" data-a="fbolus" style="flex:1">Deftere yaz</button></div>` : ""}
  ${F.id ? D.borclar.filter(b => b.islem === F.id).map(b => `<div class="not">${e(b.kisi)} ile bölüşüldü: payı ${para(b.tutar)}${borcKalan(b) < 0.005 ? ", ödendi" : ", kalan " + para(borcKalan(b))}.</div>`).join("") : ""}`);
  $("#sayfa").scrollTop = yer;
}
function formOku() {
  for (const a of ["tutar", "hesap", "hedef", "tarih", "not", "ad", "gun", "bas", "taksit", "kat", "alt", "tur", "bakiye", "ikon", "altlar", "limit", "kesim", "sonodeme", "kisi", "yon", "vade", "hedeftutar", "biriken", "abone", "degisken", "her", "etiket", "ek"]) {
    const el = $("#f_" + a); if (el) F[a] = el.value;
  }
}
function zamanDeger(tarih, eski) {
  const [y, m, g] = tarih.split("-").map(Number), s = new Date();
  if (eski && tarihDeger(eski) === tarih) return eski;                       // gün değişmediyse saati koru
  return tarih === tarihDeger(Date.now()) ? Date.now() : new Date(y, m - 1, g, 12, 0).getTime();
}
function islemKaydet() {
  formOku();
  const tutar = kurus(sayi(F.tutar)), ek = (F.ek || "").trim().slice(0, 300);      // kuruştan küçük kesir yazılırsa (12,345) yuvarlanır
  if (!(tutar > 0)) { const g = $("#f_tutar"); if (g) g.focus(); return tost("Tutarı yaz."); }
  if (F.t !== "transfer" && !F.kat) { const g = $("#sayfa .katizgara"); if (g) g.scrollIntoView({block: "center"}); return tost("Kategori seç."); }
  if (F.t === "transfer" && F.hesap === F.hedef) return tost("Transferde iki hesap farklı olmalı.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(F.tarih)) return tost("Tarihi seç.");
  const eski = F.asil;
  const yeni = {t: F.t, tutar, kat: F.t === "transfer" ? "" : F.kat, alt: F.t === "transfer" ? "" : F.alt, hesap: F.hesap,
                hedef: F.t === "transfer" ? F.hedef : "", zaman: zamanDeger(F.tarih, eski && eski.zaman), etiket: etiketCoz(F.etiket)};
  if (eski) {
    const katDegisti = eski.kat !== yeni.kat || (eski.alt || "") !== yeni.alt;
    Object.assign(eski, yeni); delete eski.yeni; if (ek) eski.ek = ek; else delete eski.ek;
    if (eski.kaynak === "sms") eski.isyeri = F.not; else { eski.not = F.not; eski.isyeri = F.not; }
    if (katDegisti && eski.t === "gider") { const n = isyeriKurali(eski, yeni.kat, yeni.alt); if (n) tost(`${n} benzer işlem de ${kat(yeni.kat).ad} oldu; bundan sonra hep böyle.`); }
    kaydet();
  } else {
    const n = F.t === "gider" && hesap(F.hesap).tur === "kart" ? (parseInt(F.taksit, 10) || 1) : 1;
    const butceOncesi = {}; for (const x of butceDurumu(ayAnahtar(yeni.zaman))) butceOncesi[x.id] = x.oran;
    if (ek) yeni.ek = ek; if (F.istek) istekAlindi(F.istek);
    if (n > 1) taksitliEkle({...yeni, not: F.not, isyeri: F.not, kaynak: "elle"}, n);
    else islemEkle({...yeni, not: F.not, isyeri: F.not, kaynak: "elle"});
    D.ayar.sonHesap = F.hesap;
    S.ay = ayAnahtar(yeni.zaman);
    const once = F.t === "gider" ? butceOncesi : null;
    let mesaj = n > 1 ? `${n} taksit olarak eklendi; her ay ${para(Math.floor(Math.round(tutar * 100) / n) / 100)}.` : F.t === "gelir" ? "Gelir eklendi." : F.t === "gider" ? "Gider eklendi." : "Transfer eklendi.";
    if (once) for (const x of butceDurumu(S.ay)) { const o = once[x.id] || 0; if (x.id !== "_toplam" && x.id !== yeni.kat) continue;
      if (x.oran >= 1 && o < 1) { mesaj += ` Dikkat: ${x.id === "_toplam" ? "toplam" : kat(x.id).ad} bütçesi aşıldı (${kisa(x.harcanan)} / ${kisa(x.limit)}).`; break; }
      if (x.oran >= .8 && o < .8) { mesaj += ` ${x.id === "_toplam" ? "Toplam" : kat(x.id).ad} bütçesinin %${Math.round(x.oran * 100)}'i doldu.`; break; } }
    tost(mesaj);
  }
  donVeyaKapat(); ciz();
  return true;
}

function planFormu(p) {
  const tk = p && p.bitis ? planTaksit(p, p.bitis).toplam : "";
  F = p ? {tip: "plan", id: p.id, ad: p.ad, t: p.t, tutar: String(p.tutar).replace(".", ","), kat: p.kat, alt: p.alt || "", hesap: p.hesap, gun: String(p.gun), bas: p.bas, taksit: p.tek ? "" : String(tk), aktif: p.aktif !== false, abone: aboneMi(p) ? "1" : "0", degisken: p.degisken == null ? "" : p.degisken ? "1" : "0", her: String(planHer(p)), tek: !!p.tek}
        : {tip: "plan", ad: "", t: "gider", tutar: "", kat: "konut", alt: "Kira", hesap: (D.hesaplar.find(h => h.tur === "banka") || D.hesaplar[0]).id, gun: "1", bas: ayAnahtar(Date.now()), taksit: "", aktif: true, abone: "0", her: "1", tek: false};
  planFormuCiz();
}
function planFormuCiz() {
  const yer = F.cizildi && !$("#sayfa").hidden ? $("#sayfa").scrollTop : 0; F.cizildi = true;
  const kl = D.kategoriler.filter(k => k.tur === F.t), secili = kl.find(k => k.id === F.kat) || kl[0];
  if (secili && secili.id !== F.kat) { F.kat = secili.id; F.alt = ""; }
  sayfaAc(baslik(F.id ? (F.tek ? "Tek seferlik ödemeyi düzenle" : "Sabit ödemeyi düzenle") : "Yeni sabit ödeme") + `
  <div class="tursec" style="grid-template-columns:1fr 1fr 1fr">${[["gider", "Sabit gider"], ["gelir", "Sabit gelir"], ["tek", "Tek seferlik"]].map(t => `<button data-a="ptur" data-t="${t[0]}" class="${(t[0] === "tek" ? F.tek : !F.tek && F.t === t[0]) ? "secili" : ""}">${t[1]}</button>`).join("")}</div>
  <label>Ad</label><input type="text" id="f_ad" placeholder="${F.tek ? "örn. MTV 2. taksit, emlak vergisi, okul taksiti" : F.t === "gider" ? "örn. Ev kirası, konut kredisi, aidat" : "örn. Maaş, kira geliri"}" value="${e(F.ad)}">
  <div class="iki"><div><label>${F.tek || +F.her > 1 ? "Tutar" : "Aylık tutar"} (₺)</label><input type="text" inputmode="decimal" id="f_tutar" placeholder="0,00" value="${e(F.tutar)}"></div>
    <div><label>${F.tek ? "Son ödeme günü" : "Ayın kaçında"}</label><select id="f_gun">${Array.from({length: 31}, (_, j) => `<option ${+F.gun === j + 1 ? "selected" : ""}>${j + 1}</option>`).join("")}</select></div></div>
  <div class="iki"><div><label>Kategori</label><select id="f_kat" data-degis="pkat">${kl.map(k => `<option value="${k.id}" ${k.id === F.kat ? "selected" : ""}>${e(k.ad)}</option>`).join("")}</select></div>
    <div><label>Alt kategori</label><select id="f_alt"><option value="">—</option>${(secili ? secili.alt : []).map(a => `<option ${a === F.alt ? "selected" : ""}>${e(a)}</option>`).join("")}</select></div></div>
  <label>${F.t === "gider" ? "Hangi hesaptan" : "Hangi hesaba"}</label><select id="f_hesap">${hesapSecenekleri(F.hesap)}</select>
  ${F.tek ? `<label>Hangi ay</label><input type="month" id="f_bas" value="${F.bas}">` : `<div class="iki"><div><label>İlk ay</label><input type="month" id="f_bas" value="${F.bas}"></div>
    <div><label>Kaç ödeme (taksit)</label><input type="text" inputmode="numeric" id="f_taksit" placeholder="boş = süresiz" value="${e(F.taksit)}"></div></div>
  <label>Ne sıklıkla</label><select id="f_her" data-degis="pher">${Object.keys(HER_AD).map(h => `<option value="${h}" ${+F.her === +h ? "selected" : ""}>${HER_AD[h]}${+h > 1 && /^\d{4}-\d{2}$/.test(F.bas) ? " (" + Array.from({length: 12 / h}, (_, j) => AYLAR[(+F.bas.slice(5) - 1 + j * h) % 12]).slice(0, 4).join(", ") + (12 / h > 4 ? "…" : "") + ")" : ""}</option>`).join("")}</select>
  ${(p => p && p.sonraki ? `<div class="not">${ayAdi(p.sonraki.ay)} ayından itibaren ${para(p.sonraki.tutar)} olacak. <button class="dugme kucuk" data-a="sonrakisil" data-id="${e(p.id)}">Vazgeç</button></div>` : "")(F.id && D.planlar.find(x => x.id === F.id))}`}
  ${F.t === "gider" && !F.tek ? `<label>Abonelik mi? (Netflix, Spotify, bulut depolama gibi)</label><select id="f_abone"><option value="1" ${F.abone === "1" ? "selected" : ""}>Evet, Abonelikler sayfasında göster</option><option value="0" ${F.abone !== "1" ? "selected" : ""}>Hayır</option></select>
  <label>Tutarı kullanıma göre değişir mi? (elektrik, su, doğalgaz)</label><select id="f_degisken"><option value="" ${!F.degisken ? "selected" : ""}>Adına bakıp kendisi anlasın</option><option value="1" ${F.degisken === "1" ? "selected" : ""}>Evet, her ay değişir</option><option value="0" ${F.degisken === "0" ? "selected" : ""}>Hayır, tutarı sabittir</option></select>` : ""}
  <div class="not">${F.tek ? "Bir kez ödenecek şey (vergi, ceza, okul taksiti): yalnız o ayda görünür, vadesi gelince hatırlatılır, ödeyince \"Ödendi\" de." : `Kredi ve taksitlerde ödeme sayısını yaz; sigorta, vergi gibi seyrek ödemelerde "Ne sıklıkla"yı değiştir; son taksitten sonra kendiliğinden biter. Kira, aidat gibi süresiz ödemelerde boş bırak. Tutarı değişen faturalarda ortalamayı yaz; "Ödendi" derken gerçek tutarı girebilirsin.`}</div>
  ${F.id && !F.tek ? (() => { const p = D.planlar.find(x => x.id === F.id), g = p && planGecmisi(p); return g && (g.l.length || g.fiyatlar.length) ? `<div class="serit" data-a="plangecmis" data-id="${e(F.id)}">${svg("artis")}<span><b>Ödeme geçmişi</b> · ${g.yil ? "12 ayda " + kisa(g.yil) : g.l.length + " ödeme"}${g.fark ? `, bir yılda ${g.fark > 0 ? "+" : "−"}%${Math.abs(g.fark)}` : ""}</span>${svg("ileri")}</div>` : ""; })() : ""}
  <div class="dugmeler"><button class="dugme ana" data-a="pkaydet" style="flex:1">${F.id ? "Kaydet" : "Ekle"}</button>
    ${F.id ? `<button class="dugme" data-a="pdurdur">${F.aktif ? "Durdur" : "Sürdür"}</button><button class="dugme tehlike" data-a="psil">Sil</button>` : ""}</div>`);
  $("#sayfa").scrollTop = yer;
}
function planKaydet() {
  formOku();
  const tutar = kurus(sayi(F.tutar)), taksit = F.taksit.trim() ? parseInt(F.taksit, 10) : 0;
  if (!F.ad.trim()) return tost("Ad yaz.");
  if (!(tutar > 0)) return tost("Tutarı yaz.");
  if (!/^\d{4}-\d{2}$/.test(F.bas)) return tost("İlk ayı seç.");
  if (F.taksit.trim() && !(taksit > 0 && taksit <= 600)) return tost("Ödeme sayısı 1 ile 600 arasında olmalı.");
  if (F.tek && F.id) { const p0 = D.planlar.find(x => x.id === F.id); if (p0 && p0.atla) delete p0.atla[p0.bas]; }   // düzenleyip kaydetmek "atla"yı geri alır
  const v = F.tek ? {ad: F.ad.trim(), t: "gider", tutar, kat: F.kat, alt: F.alt, hesap: F.hesap, gun: +F.gun, bas: F.bas, bitis: F.bas, her: 1, aktif: F.aktif, abone: false, tek: true}
    : {ad: F.ad.trim(), t: F.t, tutar, kat: F.kat, alt: F.alt, hesap: F.hesap, gun: +F.gun, bas: F.bas, bitis: taksit ? ayKaydir(F.bas, (taksit - 1) * (+F.her || 1)) : "", her: +F.her || 1, aktif: F.aktif, abone: F.t === "gider" && F.abone === "1", tek: false};
  if (!F.tek && F.t === "gider" && F.degisken) v.degisken = F.degisken === "1";
  if (F.id) { const p = D.planlar.find(x => x.id === F.id); if (Math.abs(p.tutar - tutar) > 0.005) (p.fiyatlar = p.fiyatlar || []).push({z: Date.now(), eski: p.tutar, yeni: tutar}); delete p.yeniTutar; delete p.degisken; if (F.tek) delete p.sonraki; Object.assign(p, v); }
  else D.planlar.push({id: kimlik(), ...v});
  const yeniMi = !F.id, gelir = F.t === "gelir"; kaydet(); sayfaKapat(); ciz(); tost(yeniMi ? (gelir ? "Sabit gelir eklendi." : "Sabit ödeme eklendi.") : "Kaydedildi.");
}
function planOdeFormu(p, k) {
  k = k || planAyi(p, S.ay); F = {tip: "ode", id: p.id, ay: k, tutar: String(planTutar(p, k)).replace(".", ","), tarih: tarihDeger(Date.now()), hesap: p.hesap};
  sayfaAc(baslik(e(p.ad) + " · " + ayAdi(k)) + `<label>${p.t === "gelir" ? "Gelen" : "Ödenen"} tutar (₺)</label><input type="text" inputmode="decimal" id="f_tutar" class="tutargir" value="${e(F.tutar)}">
    <div class="iki"><div><label>${p.t === "gelir" ? "Geldiği gün" : "Ödeme tarihi"}</label><input type="date" id="f_tarih" value="${F.tarih}"></div><div><label>Hesap</label><select id="f_hesap">${hesapSecenekleri(F.hesap)}</select></div></div>
    <div class="dugmeler"><button class="dugme ana" data-a="odekaydet" style="flex:1">${p.t === "gelir" ? "Geldi" : "Ödendi"} olarak kaydet</button></div>`);
}

/** Düz çizgi + alan grafiği (varlık seyri). */
function alanCizgi(degerler, etiketler, kimlikAdi) {
  const enAz = Math.min(...degerler), enCok = Math.max(...degerler), ar = Math.max(1, enCok - enAz), G = 320, n = degerler.length;
  const p = (v, j) => [(n > 1 ? j / (n - 1) : .5) * (G - 16) + 8, 104 - (v - enAz) / ar * 84];
  const yol = degerler.map((v, j) => (j ? "L" : "M") + p(v, j).map(x => x.toFixed(1)).join(" ")).join("");
  return `<svg class="grafik" viewBox="0 0 ${G} 132"><defs><linearGradient id="${kimlikAdi}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--vurgu);stop-opacity:.35"/><stop offset="1" style="stop-color:var(--vurgu);stop-opacity:0"/></linearGradient></defs>
    <line x1="0" y1="112" x2="${G}" y2="112" class="g-cizgi"/><path d="${yol}L${p(0, n - 1)[0].toFixed(1)} 112L8 112Z" fill="url(#${kimlikAdi})"/><path d="${yol}" fill="none" class="s-vurgu" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
    ${degerler.map((v, j) => `<circle cx="${p(v, j)[0].toFixed(1)}" cy="${p(v, j)[1].toFixed(1)}" r="${j === n - 1 ? 4.5 : 3}" class="g-vurgu s-kart" stroke-width="2"/><text x="${p(v, j)[0].toFixed(1)}" y="127" text-anchor="middle" ${j === n - 1 ? 'class="g-yazi" style="font-weight:600"' : ""}>${etiketler[j]}</text>`).join("")}
    <text x="0" y="10">${kisa(enCok)}</text></svg>`;
}
/** Kategori ayrıntısı: 6 aylık seyir, alt kategoriler, bu ayın işlemleri. */
function katSayfasi(id) {
  F = {tip: "liste"};
  const k = kat(id), seri = [5, 4, 3, 2, 1, 0].map(j => ayKaydir(S.ay, -j)).map(a => ({ay: a, tutar: ayIslemleri(a).filter(i => i.kat === id && tlMi(i) && i.t !== "transfer").reduce((t, i) => t + i.tutar, 0)}));
  const il = ayIslemleri(S.ay).filter(i => i.kat === id && i.t !== "transfer").sort((a, b) => b.zaman - a.zaman), bu = seri[5].tutar, dolu = seri.slice(0, 5).filter(s => s.tutar > 0);
  const ort = dolu.length ? dolu.reduce((t, s) => t + s.tutar, 0) / dolu.length : 0, altlar = {}; for (const i of il) if (tlMi(i)) altlar[i.alt || "Diğer"] = (altlar[i.alt || "Diğer"] || 0) + i.tutar;
  const enCok = Math.max(1, ...seri.map(s => s.tutar)), b = D.butceler[id];
  sayfaAc(`<h3><span style="display:flex;align-items:center;gap:10px">${ki(k)}${e(k.ad)}</span><button data-a="kapat">✕</button></h3>
    <div class="uclu"><div class="kutu"><small>${ayAdi(S.ay)}</small><b>${kisa(bu)}</b></div><div class="kutu"><small>Önceki ayların ort.</small><b>${ort ? kisa(ort) : "—"}</b></div><div class="kutu"><small>${b ? "Bütçe" : "İşlem"}</small><b>${b ? kisa(b) : il.length}</b></div></div>
    <h2>Son 6 ay</h2><svg class="grafik" viewBox="0 0 320 124">${seri.map((s, j) => { const x = j * 320 / 6 + 320 / 12, h = Math.max(s.tutar / enCok * 82, 3);
      return `<rect x="${x - 15}" y="${100 - h}" width="30" height="${h}" rx="8" ${j === 5 ? `fill="${katRenk(id)}"` : 'class="g-zemin"'}/>${s.tutar ? `<text x="${x}" y="${94 - h}" text-anchor="middle" ${j === 5 ? 'class="g-yazi" style="font-weight:600"' : ""}>${_kf.format(Math.round(s.tutar))}</text>` : ""}<text x="${x}" y="116" text-anchor="middle">${AYLAR[+s.ay.slice(5) - 1].slice(0, 3)}</text>`; }).join("")}</svg>
    ${Object.keys(altlar).length > 1 ? `<h2>Alt kategoriler</h2>${Object.entries(altlar).sort((a, c) => c[1] - a[1]).map(a => `<div style="padding:7px 0"><div style="display:flex;justify-content:space-between;font-size:13.5px"><span>${e(a[0])}</span><span>${para(a[1])} <span class="solgun">%${Math.round(a[1] / bu * 100)}</span></span></div><div class="cubuk"><i style="width:${a[1] / bu * 100}%;background:${katRenk(id)}"></i></div></div>`).join("")}` : ""}
    <h2>${ayAdi(S.ay)} işlemleri <span>${il.length}</span></h2>${il.length ? il.map(islemSatiri).join("") : bos("liste", "Bu ayda işlem yok.")}`);
}
function hesaplarSayfasi() {
  F = {tip: "liste"};
  sayfaAc(baslik("Hesaplar") + D.hesaplar.map(h => { const b = hesapBakiye(h.id); return `<div class="satir" data-a="hesapduzenle" data-id="${h.id}">${hi(h)}<div class="orta"><b>${e(h.ad)}</b><small>${HESAP_TUR_AD[h.tur]}</small></div><div class="sag ${b < 0 ? "gider" : ""}">${b < 0 ? "−" : ""}${para(Math.abs(b))}</div></div>`; }).join("")
    + `<div class="dugmeler"><button class="dugme ana" data-a="hesapyeni">${svg("arti")}Hesap ekle</button></div><div class="not">Bakiye = açılış bakiyesi + gelirler − giderler ± transferler. Kredi kartında eksi bakiye borcu gösterir; kart borcunu ödeyince bankadan karta "Transfer" gir.</div>`);
}
function hesapFormu(h) {
  F = h ? {tip: "hesap", id: h.id, renk: h.renk || "", ad: h.ad, tur: h.tur, bakiye: String(h.bas || 0).replace(".", ","), limit: h.limit ? String(h.limit).replace(".", ",") : "", kesim: String(h.kesim || ""), sonodeme: String(h.sonOdeme || "")}
        : {tip: "hesap", ad: "", tur: "banka", bakiye: "", limit: "", kesim: "", sonodeme: ""};
  hesapFormuCiz();
}
function hesapFormuCiz() {
  const h = F.id;
  sayfaAc(baslik(h ? "Hesabı düzenle" : "Yeni hesap") + `<label>Ad</label><input type="text" id="f_ad" placeholder="örn. Garanti maaş hesabı, Bonus kart" value="${e(F.ad)}">
    <label>Tür</label><select id="f_tur" data-degis="htur">${Object.entries(HESAP_TUR_AD).map(t => `<option value="${t[0]}" ${t[0] === F.tur ? "selected" : ""}>${t[1]}</option>`).join("")}</select>
    <label>Açılış bakiyesi (₺)</label><input type="text" inputmode="text" id="f_bakiye" placeholder="0,00 — kart borcu için eksi yaz: -5.000" value="${e(F.bakiye)}">
    <div class="not">Uygulamayı kullanmaya başladığın andaki tutar. Kredi kartında mevcut borcu eksi olarak yaz.</div>
    <label>Kart rengi</label><div class="renksec">${KAT_RENKLERI.map(r => `<button data-a="hrenk" data-r="${r}" style="--r:${r}" class="${(F.renk || HESAP_RENK[F.tur]) === r ? "secili" : ""}">${(F.renk || HESAP_RENK[F.tur]) === r ? svg("tamam") : ""}</button>`).join("")}</div>
    ${F.tur === "kart" ? `<label>Kart limiti (₺)</label><input type="text" inputmode="decimal" id="f_limit" placeholder="boş bırakılabilir" value="${e(F.limit)}">
      <div class="iki"><div><label>Hesap kesim günü</label><select id="f_kesim"><option value="">—</option>${Array.from({length: 31}, (_, j) => `<option ${+F.kesim === j + 1 ? "selected" : ""}>${j + 1}</option>`).join("")}</select></div>
      <div><label>Son ödeme günü</label><select id="f_sonodeme"><option value="">—</option>${Array.from({length: 31}, (_, j) => `<option ${+F.sonodeme === j + 1 ? "selected" : ""}>${j + 1}</option>`).join("")}</select></div></div>
      <div class="not">Bu üçü girilince özet ekranında dönem harcaman, kalan limitin ve son ödemeye kalan gün görünür.</div>` : ""}
    ${h && D.hesaplar.length > 1 ? `<label>Başka hesapla birleştir</label><div style="display:flex;gap:8px"><select id="f_birles" style="flex:1"><option value="">Seç…</option>${D.hesaplar.filter(x => x.id !== F.id).map(x => `<option value="${x.id}">${e(x.ad)}</option>`).join("")}</select><button class="dugme" data-a="hbirlestir">Birleştir</button></div>
      <div class="not">Aynı kart ya da hesap iki kez açıldıysa (örn. "Kredi kartı" ile otomatik açılan "Garanti BBVA ·1017"): bu hesabın bütün işlemleri seçtiğin hesaba taşınır, bu hesap silinir. Bundan sonra gelen banka mesajları da seçtiğin hesaba yazılır.</div>` : ""}
    <div class="dugmeler"><button class="dugme ana" data-a="hesapkaydet" style="flex:1">Kaydet</button>${h ? '<button class="dugme tehlike" data-a="hesapsil">Sil</button>' : ""}</div>`);
}
function kategorilerSayfasi() {
  F = {tip: "liste"}; _donus = null;
  const grup = t => D.kategoriler.filter(k => k.tur === t).map(k => `<div class="satir" data-a="katduzenle" data-id="${k.id}">${ki(k)}<div class="orta"><b>${e(k.ad)}</b><small>${(n => n ? n + " işlem · " : "")(katSayilari()[k.id] || 0)}${k.alt.length ? e(k.alt.join(", ")) : "alt kategori yok"}</small></div><div class="sag solgun">${svg("ileri")}</div></div>`).join("");
  sayfaAc(baslik("Kategoriler") + `<div class="dugmeler" style="margin:0 0 6px"><button class="dugme ana" data-a="katyeni">${svg("arti")}Kategori ekle</button>${Object.keys(D.kurallar).length ? `<button class="dugme" data-a="kurallar">Öğrenilen kurallar (${Object.keys(D.kurallar).length})</button>` : ""}</div><h2>Gider</h2>${grup("gider")}<h2>Gelir</h2>${grup("gelir")}`);
}
function kategoriFormu(k, tur) {
  F = k ? {tip: "kat", id: k.id, ad: k.ad, tur: k.tur, ikon: k.ikon, renk: katRenk(k.id), altlar: [...k.alt]}
        : {tip: "kat", ad: "", tur: tur || "gider", ikon: "i:etiket", renk: KAT_RENKLERI[D.kategoriler.length % KAT_RENKLERI.length], altlar: []};
  kategoriFormuCiz();
}
function kategoriFormuOku() {
  formOku();
  const em = $("#f_emoji"); if (em && em.value.trim()) F.ikon = em.value.trim();
  const ya = $("#f_yenialt"); if (ya) for (const a of ya.value.split(",").map(s => s.trim()).filter(Boolean)) if (!F.altlar.includes(a)) F.altlar.push(a);
}
function kategoriFormuCiz() {
  const emoji = !F.ikon.startsWith("i:");
  sayfaAc(baslik(F.id ? "Kategoriyi düzenle" : "Yeni kategori") + `
    <div style="display:flex;align-items:center;gap:12px">${ki({ikon: F.ikon, renk: F.renk}, "buyuk2")}<input type="text" id="f_ad" placeholder="Kategori adı" value="${e(F.ad)}"></div>
    ${F.id ? "" : `<label>Tür</label><div class="bolmeli"><button data-a="ktur" data-t="gider" class="${F.tur === "gider" ? "secili" : ""}">Gider</button><button data-a="ktur" data-t="gelir" class="${F.tur === "gelir" ? "secili" : ""}">Gelir</button></div>`}
    <label>Simge</label><div class="ikonsec" style="--r:${F.renk}">${KATEGORI_IKONLARI.map(a => `<button data-a="kikon" data-i="${a}" class="${F.ikon === "i:" + a ? "secili" : ""}">${svg(a)}</button>`).join("")}</div>
    <input type="text" id="f_emoji" placeholder="ya da buraya bir emoji yaz: 🐾" value="${emoji ? e(F.ikon) : ""}" style="margin-top:8px;font-size:14px">
    <label>Renk</label><div class="renksec">${KAT_RENKLERI.map(r => `<button data-a="krenk" data-r="${r}" style="--r:${r}" class="${F.renk === r ? "secili" : ""}">${F.renk === r ? svg("tamam") : ""}</button>`).join("")}</div>
    <label>Alt kategoriler</label><div class="cipler" style="flex-wrap:wrap">${F.altlar.length ? F.altlar.map((a, j) => `<button class="cip" data-a="kaltsil" data-j="${j}">${e(a)}<u>✕</u></button>`).join("") : '<span class="solgun" style="font-size:13px">Henüz yok.</span>'}</div>
    <div style="display:flex;gap:8px;margin-top:8px"><input type="text" id="f_yenialt" placeholder="örn. Mama, Veteriner"><button class="dugme" data-a="kaltekle">Ekle</button></div>
    <div class="dugmeler"><button class="dugme ana" data-a="katkaydet" style="flex:1">Kaydet</button>${F.id ? '<button class="dugme tehlike" data-a="katsil">Sil</button>' : ""}</div>
    ${F.id && D.kategoriler.filter(k => k.tur === F.tur && k.id !== F.id).length ? `<h2>Başka kategoriyle birleştir</h2><div class="not" style="margin-top:0">Bu kategorinin ${D.islemler.filter(i => i.kat === F.id).length} işlemi, sabit ödemeleri ve bütçesi seçtiğin kategoriye geçer; bu kategori silinir.</div>
      <div class="iki"><select id="k_birles">${D.kategoriler.filter(k => k.tur === F.tur && k.id !== F.id).map(k => `<option value="${k.id}">${e(k.ad)}</option>`).join("")}</select><button class="dugme" data-a="katbirlestir">Birleştir</button></div>` : ""}`);
}
function gorunumSayfasi() {
  F = {tip: "liste"};
  const tema = D.ayar.tema || "gece", vurgu = D.ayar.vurgu || "zumrut";
  sayfaAc(baslik("Tema ve renkler") + `<label>Tema</label><div class="temalar">${Object.entries(TEMALAR).map(([a, t]) => `<button data-a="temasec" data-t="${a}" class="${tema === a ? "secili" : ""}" style="background:${t.zemin};color:${t.yazi}">
      <i style="background:${VURGULAR[vurgu]};width:60%"></i><i style="background:${t.kart2}"></i><i style="background:${t.kart2};width:75%"></i>${t.ad}</button>`).join("")}</div>
    <label>Vurgu rengi</label><div class="renksec" style="grid-template-columns:repeat(8,minmax(0,1fr))">${Object.entries(VURGULAR).map(([a, r]) => `<button data-a="vurgusec" data-v="${a}" style="--r:${r}" class="${vurgu === a ? "secili" : ""}">${vurgu === a ? svg("tamam") : ""}</button>`).join("")}</div>
    <div class="not">Kategorilerin kendi renkleri ve simgeleri Daha → Kategoriler'den değişir.</div>
    <label>Özet ekranında görünen bölümler</label><div class="cipler" style="flex-wrap:wrap">${OZET_BOLUMLERI.map(b => `<button class="cip ${gor(b[0]) ? "secili" : ""}" data-a="bolumac" data-b="${b[0]}">${gor(b[0]) ? svg("tamam") : ""}${b[1]}</button>`).join("")}</div>
    <div class="dugmeler"><button class="dugme ana" data-a="kapat" style="flex:1">Tamam</button></div>`);
}
/** Otomatik okunan harcamalarda "bu yer hep şu kategori" kuralları. */
function kurallarSayfasi() {
  F = {tip: "liste"};
  const l = Object.entries(D.kurallar).filter(x => x[1]).sort((a, b) => a[0] < b[0] ? -1 : 1);
  sayfaAc(baslik("Öğrenilen kurallar") + `<div class="not" style="margin:0 0 6px">Otomatik okunan bir harcamanın kategorisini değiştirdiğinde uygulama bunu hatırlar; o yerdeki sonraki harcamalar da aynı kategoriye yazılır. Yanlış öğrenileni buradan sil.</div>`
    + (l.length ? l.map(([a, v]) => `<div class="satir">${ki(kat(v.kat))}<div class="orta"><b>${e(a)}</b><small>${e(kat(v.kat).ad + (v.alt ? " › " + v.alt : ""))}</small></div><button class="dugme kucuk tehlike" data-a="kuralsil" data-id="${e(a)}">Sil</button></div>`).join("") : bos("etiket", "Henüz kural yok.")));
}
function dovizSayfasi() {
  F = {tip: "liste"};
  const k = D.ayar.kur || {}, bek = dovizBekleyen(), g = (pb, ad) => `<div class="satir"><div class="ki kare" style="font-size:13px;font-weight:700">${pb}</div><div class="orta"><b>1 ${ad}</b><small>kaç TL</small></div><input type="text" inputmode="decimal" data-kur="${pb}" placeholder="yok" style="width:120px;text-align:right" value="${k[pb] ? String(k[pb]).replace(".", ",") : ""}"></div>`;
  sayfaAc(baslik("Döviz kurları") + `<div class="not" style="margin:0 0 6px">Dolar ya da euro ile ödenen abonelik ve alışverişler (yurt dışı uygulamalar gibi) bu kurla TL'ye çevrilip toplamlara eklenir. Kuru sen girersin; uygulama internetten kur çekmez. Banka ekstrendeki kura yakın bir değer yaz, ara sıra güncelle.</div>`
    + g("USD", "Amerikan doları") + g("EUR", "Euro") + g("GBP", "İngiliz sterlini")
    + (bek.length ? `<div class="not">${bek.length} dövizli işlem TL'ye çevrilmeyi bekliyor; kaydedince kuru girilenler çevrilir.</div>` : "")
    + '<div class="dugmeler"><button class="dugme ana" data-a="kurkaydet" style="flex:1">Kaydet</button></div>');
}
/** Süzgeçteki giderlerin kategorisini topluca değiştirme. */
function topluKatSayfasi(secili) {
  const l = (secili || (S.sonListe || []).map(id => D.islemler.find(i => i.id === id))).filter(i => i && i.t === "gider");
  if (!l.length) return tost(secili ? "Seçtiklerin arasında gider yok." : "Bu görünümde gider yok.");
  F = {tip: "liste", toplu: l.map(i => i.id), secili: !!secili};
  sayfaAc(baslik("Kategorisini değiştir") + `<div class="not" style="margin-top:0">${secili ? "Seçtiğin" : "Listede görünen"} <b>${l.length} giderin</b> kategorisi değişecek (toplam ${para(l.filter(tlMi).reduce((t, i) => t + i.tutar, 0))}).</div>
    <label>Yeni kategori</label><select id="t_kat" data-degis="tkat">${D.kategoriler.filter(k => k.tur === "gider").map(k => `<option value="${k.id}">${e(k.ad)}</option>`).join("")}</select>
    <div class="dugmeler"><button class="dugme ana" data-a="topluuygula" style="flex:1">Uygula</button></div>`);
}
function abonelikSayfasi() {
  F = {tip: "liste"};
  const {l, aylik} = abonelikOzeti(), durmus = D.planlar.filter(p => aboneMi(p) && !l.includes(p));
  const sat = p => { const sc = sonrakiCekim(p), d = sc ? new Date(sc) : null, gun = sc ? Math.round((new Date(sc).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000) : null;
    const odenen = D.islemler.filter(i => i.planId === p.id && tlMi(i)).reduce((t, i) => t + i.tutar, 0), fy = (p.fiyatlar || []).slice(-2);
    return `<div class="satir" data-a="planduzenle" data-id="${p.id}">${ki(kat(p.kat))}<div class="orta"><b>${e(p.ad)}${p.yeniTutar ? '<span class="rozet sari">fiyat değişti</span>' : ""}</b>
      <small>${d ? "Sonraki çekim " + d.getDate() + " " + AYLAR[d.getMonth()] + (gun === 0 ? " · bugün" : gun > 0 ? " · " + gun + " gün" : "") : p.aktif === false ? "Durduruldu" : "Bu ay ödendi"} · ${e(hesap(p.hesap).ad)}</small>
      ${fy.length ? `<small>${fy.map(x => kisa(x.eski) + " → " + kisa(x.yeni) + " (" + AYLAR[new Date(x.z).getMonth()].slice(0, 3) + " " + new Date(x.z).getFullYear() + ")").join(" · ")}</small>` : ""}
      ${odenen ? `<small>Bugüne kadar ${kisa(odenen)} ödendi</small>` : ""}</div>
      <div class="sag">${para(p.tutar)}<small>${planHer(p) > 1 ? HER_AD[p.her].toLocaleLowerCase("tr") + " · " : ""}yılda ${kisa(p.tutar * 12 / planHer(p))}</small></div></div>`; };
  sayfaAc(baslik("Abonelikler") + `<div class="iki"><div class="kutu"><small>Aylık toplam</small><b class="gider">${para(aylik)}</b></div><div class="kutu"><small>Yıllık toplam</small><b>${para(aylik * 12)}</b></div></div>
    <div class="dugmeler"><button class="dugme ana" data-a="aboneyeni">${svg("arti")}Abonelik ekle</button></div>
    ${l.length ? [...l].sort((a, b) => b.tutar - a.tutar).map(sat).join("") : bos("yenile", "Henüz abonelik yok.<br>Netflix, Spotify gibi her ay kendiliğinden çekilen ödemeleri ekle; zam gelince haber verilir.")}
    ${durmus.length ? "<h2>Durdurulan ya da biten</h2>" + durmus.map(sat).join("") : ""}
    <div class="not">Abonelikler aynı zamanda sabit ödemedir: Sabitler ekranında da görünür, vadesi gelince hatırlatılır. Otomatik okunan çekimle tutar farklıysa "fiyat değişti" diye işaretlenir.</div>`);
}
function etiketlerSayfasi() {
  F = {tip: "liste"};
  const l = tumEtiketler();
  sayfaAc(baslik("Etiketler") + `<div class="not" style="margin-top:0">Etiket, kategoriden bağımsız bir işarettir: bir tatilin, tadilatın ya da kişinin toplam maliyetini görmek için. İşlem eklerken ya da düzenlerken "Etiketler" alanına yazılır.</div>`
    + (l.length ? l.map(t => `<div class="satir" data-a="etiketgit" data-v="${e(t.ad)}"><div class="ki kare">${svg("etiket")}</div><div class="orta"><b>#${e(t.ad)}</b><small>${t.adet} işlem</small></div><div class="sag gider">${para(t.gider)}</div></div>`).join("") : bos("etiket", "Henüz etiketli işlem yok.")));
}
function butcelerSayfasi() {
  F = {tip: "butce"};
  const satir = (id, ad, ikon) => `<div class="satir">${ikon}<div class="orta"><b>${ad}</b></div><input type="text" inputmode="decimal" data-b="${id}" placeholder="yok" style="width:120px;text-align:right" value="${D.butceler[id] ? String(D.butceler[id]).replace(".", ",") : ""}"></div>`;
  sayfaAc(baslik("Aylık bütçeler") + `<div class="not" style="margin:0 0 6px">Aylık üst sınırını yaz; boş bırakılan kategoride bütçe olmaz. %80'i geçince sarı, aşınca kırmızı olur.</div>${Object.keys(butceOnerisi()).length ? '<div class="dugmeler" style="margin:0 0 8px"><button class="dugme" data-a="butceoner">Geçmiş harcamama göre öner</button></div>' : ""}${Object.values(D.butceler).some(x => x > 0) ? `<div class="satir"><div class="orta"><b>Hepsini artır</b><small>Yazılı sınırlara yüzde ekler, 10 ₺'ye yuvarlar</small></div><input type="text" inputmode="decimal" id="b_yuzde" placeholder="% 30" aria-label="Artış yüzdesi" style="width:74px;text-align:right"><button class="dugme kucuk" data-a="butceartir">Uygula</button></div>` : ""}`
    + satir("_toplam", "Toplam gider", `<div class="ki kare">${svg("hedef")}</div>`) + D.kategoriler.filter(k => k.tur === "gider").map(k => satir(k.id, e(k.ad), ki(k))).join("")
    + `<label style="display:flex;gap:10px;align-items:center;margin-top:14px"><input type="checkbox" id="f_devret" ${D.ayar.butceDevret ? "checked" : ""} style="width:20px;height:20px"> Harcanmayan bütçe sonraki aya devretsin</label>
       <div class="not" style="margin-top:4px">Geçen ay bir kalemde bütçenin altında kaldıysan artan kısım bu ayın sınırına eklenir (yalnız bir ay; birikmez). Toplam bütçe varsa ana sayfada haftalık payın da görünür.</div>`
    + '<div class="dugmeler"><button class="dugme ana" data-a="butcekaydet" style="flex:1">Kaydet</button></div>');
}

// ---------------------------------------------------------------- sistem denetimi
/** Telefonda parçaları dener; rapor kişisel bilgi (tutar, yer, hesap adı) içermez. */
function denetimYap() {
  const l = []; S.denetim = l;
  const ekle = (ad, ok, not) => l.push({ad, ok, not: not || ""});
  const fn = a => typeof Y[a] === "function";
  ekle("Sürüm", null, `uygulama ${Y.surum ? Y.surum() : "?"} · köprü ${yerel("kopruSurum") || "?"} · arayüz ${ARAYUZ_SURUM} · ${yerel("guncellemeDurumu") || ""}`);
  let kayitOk = false; try { if (typeof simdiKaydet === "function") simdiKaydet(); const h = Y.yukle(); kayitOk = !!h && !!JSON.parse(h).islemler; } catch (x) {}
  ekle("Kayıt dosyası", kayitOk || !D.islemler.length, kayitOk ? "okunuyor · " + Math.round(JSON.stringify(D).length / 1024) + " KB" : D.islemler.length ? "okunamadı" : "henüz kayıt yok");
  const v = veriSagligi();
  ekle("Kayıtların sağlığı", v.sorun === 0, `${v.islem} işlem` + (v.sorun ? ` · bozuk tutar ${v.tutarBozuk}, bozuk tarih ${v.tarihBozuk}, silinmiş hesaba bağlı ${v.hesapYok}, aynı kimlik ${v.ayniKimlik}` : " · sorun yok") + (v.katYok ? ` · silinmiş kategoride ${v.katYok}` : ""));
  const oto = yerel("bildirimErisimiVar");
  ekle("Otomatik okuma (bildirim erişimi)", oto === undefined ? null : !!oto, oto === undefined ? "bu sürümde yok" : oto ? "açık" : "kapalı — Daha › Otomatik okuma");
  const so = sonOtomatik(); if (oto) ekle("Kendiliğinden eklenen son harcama", so ? true : null, so ? new Date(so.zaman).toLocaleString("tr-TR", {day: "numeric", month: "long", hour: "2-digit", minute: "2-digit"}) : "henüz yok — kartla bir harcamadan sonra yeniden bak");
  let ok2 = []; try { ok2 = JSON.parse(yerel("okunamayanlar") || "[]"); } catch (x) {}
  if (yerel("okunamayanlar") !== undefined) ekle("Okunamayan banka mesajı", ok2.length ? null : true, ok2.length ? ok2.length + " mesaj okunamadı (Daha › Otomatik okuma'da görünür)" : "yok");
  if (fn("smsModu")) ekle("SMS sürümü", null, Y.smsModu() ? (Y.smsIzinVar() ? "SMS izni var" : "SMS izni yok") : "paylaşım sürümü (SMS izni istemez)");
  ekle("Kilit", null, D.ayar.pin ? "PIN açık" + (fn("parmakIziVar") && Y.parmakIziVar() ? " · parmak izi kullanılabilir" : "") : "kapalı");
  const sy = D.ayar.sonYedek ? Math.floor((Date.now() - D.ayar.sonYedek) / 864e5) : null;
  ekle("Elle yedek", sy != null && sy <= 30, sy == null ? "hiç alınmadı" : sy + " gün önce");
  if (fn("otoYedekZaman")) { const z = +yerel("otoYedekZaman"); ekle("Otomatik yedek", D.ayar.otoYedek ? (z ? Date.now() - z < 10 * 864e5 : null) : null, D.ayar.otoYedek ? (z ? "son: " + new Date(z).toLocaleDateString("tr-TR") : "açık, henüz alınmadı") : "kapalı"); }
  ekle("Şifreli yedek desteği", sifreVar(), sifreVar() ? "var" : "bu telefonda yok");
  ekle("Fişi kamerayla çekme / rapor resmi / tam yedek", fn("fisCek") && fn("resimPaylas") && fn("tamYedek") ? true : null, fn("fisCek") ? "var" : "uygulamanın 2.0 sürümü gerekir");
  const kotu = l.some(x => x.ok === false);
  sayfaAc(baslik("Sistem denetimi") + `<div class="kart liste">${l.map(x => `<div class="satir"><div class="ki kare" style="color:${x.ok === true ? "var(--gelir)" : x.ok === false ? "var(--gider)" : "var(--solgun)"}">${x.ok === true ? "✓" : x.ok === false ? "✗" : "•"}</div><div class="orta"><b>${e(x.ad)}</b><small>${e(x.not)}</small></div></div>`).join("")}</div>
    <div class="not">${kotu ? "Kırmızı olanlar düzeltilmeli. \"Raporu kopyala\" ile gönderebilirsin; raporda tutar, yer ya da hesap adı yok." : "Her şey yolunda."}</div>
    <textarea id="drapor" hidden style="width:100%;min-height:120px;margin-top:8px"></textarea>
    <div class="dugmeler"><button class="dugme" data-a="denetimkopya" style="flex:1">Raporu kopyala</button><button class="dugme ana" data-a="denetim">Yeniden</button></div>`);
}

// ---------------------------------------------------------------- SMS, dosya
function smsTara(sessiz) {
  let liste = [];
  try { liste = JSON.parse(Y.smsTara(String(D.sonSms ? D.sonSms - 86400000 : 0)) || "[]"); } catch (x) {}
  const n = smsAktar(liste);
  D.sonSms = Date.now(); kaydet();
  if (n) { ciz(); tost(n + " harcama SMS'ten eklendi."); } else if (!sessiz) tost("Yeni harcama SMS'i yok.");
}
/** Tatlı Tarayıcı'dan gelen fiş: harcama formu dolu açılır; kullanıcı kategoriyi seçip "Ekle"ye basar (kendiliğinden eklenmez). */
function tarayiciFisiAc(f, zorla) {
  if (!$("#kilit").hidden) { S.kilitSonrasiFis = f; return; }
  const bekleyen = !zorla && D.planlar.find(p => p.tek && p.aktif !== false && !planOdemesi(p, p.bas) && Math.abs((p.faturaToplam || p.tutar) - f.toplam) < 0.005 && sade(p.ad) === sade(f.firma || "Fatura"));
  if (bekleyen && (f.odendi || !f.sonOdeme)) { S.gelenFatura = f; S.gelenPlan = bekleyen.id;
    return sayfaAc(baslik("Bu fatura bekleyen ödemelerde") + `<div class="kart" style="margin-bottom:12px"><b>${e(bekleyen.ad)}</b><div class="buyuk" style="font-size:26px;margin:4px 0">${para(bekleyen.tutar)}</div></div>
      <div class="dugmeler" style="flex-direction:column;gap:8px"><button class="dugme ana" data-a="faturakapat">Ödendi olarak kapat</button><button class="dugme" data-a="faturaodendi">Ayrı bir gider olarak ekle</button></div>`); }
  // ödenmemiş, son ödemesi yaklaşan/geçmemiş fatura: önce sorulur (bekleyen ödeme mi, ödendi mi)
  if (!zorla && f.sonOdeme && !f.odendi && new Date(f.sonOdeme + "T23:59").getTime() > Date.now() - 31 * 864e5) {
    S.gelenFatura = f;
    return sayfaAc(baslik("Tatlı Tarayıcı'dan fatura") + `<div class="kart" style="margin-bottom:12px"><b>${e(f.firma || "Fatura")}</b><div class="buyuk" style="font-size:26px;margin:4px 0">${para(f.kalan || f.toplam)}</div>${f.kalan ? `<small class="solgun">Kalan borç; faturanın tamamı ${para(f.toplam)}<br></small>` : ""}
      <small class="solgun">Son ödeme: ${new Date(f.sonOdeme + "T12:00").toLocaleDateString("tr-TR", {day: "numeric", month: "long", year: "numeric"})}</small></div>
      <div class="dugmeler" style="flex-direction:column;gap:8px"><button class="dugme ana" data-a="faturabekle">Henüz ödemedim — bekleyen ödemelere ekle</button>
      <button class="dugme" data-a="faturaodendi">Ödedim — gider olarak ekle</button></div>
      <div class="not">Bekleyen ödeme "Önümüzdeki 30 gün"de ve sabit ödemelerde görünür, vadesi gelince hatırlatılır. Ödeyince orada "Ödendi" de.</div>`);
  }
  islemFormu(null); const tutar = f.kalan || f.toplam;
  F.tutar = String(tutar.toFixed(2)).replace(".", ","); F.not = f.firma; if (f.tarih) F.tarih = f.tarih;
  // aynı yerden önceki harcamanın kategorisi önerilir
  const k = f.firma.toLocaleLowerCase("tr").replace(/\s+/g, " ").trim();
  const once = k && D.islemler.filter(i => i.t === "gider" && i.kat && String(i.isyeri || i.not || "").toLocaleLowerCase("tr").replace(/\s+/g, " ").trim() === k).sort((a, b) => b.zaman - a.zaman)[0];
  if (once) { F.kat = once.kat; F.alt = once.alt || ""; }
  else if (f.asistan) { const h = hizliCoz((f.firma || "harcama") + " " + tutar + " tl"); if (h && h.t === "gider" && h.kat) F.kat = h.kat; }
  islemFormuCiz();
  const ayni = D.islemler.some(i => i.t === "gider" && Math.abs(i.tutar - tutar) < 0.005 && f.tarih && tarihDeger(i.zaman) === f.tarih);
  tost(ayni ? "Dikkat: aynı gün aynı tutarda bir harcama zaten var. Kart harcaması zaten geldiyse ikinci kez ekleme." : (f.kalan ? `Kalan borç yazıldı; faturanın tamamı ${para(f.toplam)}. ` : f.asistan ? "Tatlı Asistan yazdı. " : "Tatlı Tarayıcı'dan fiş geldi. ") + (once ? "Kategori önceki harcamadan seçildi; " : "Kategoriyi seç, ") + "kontrol edip Ekle'ye bas.");
}
function metinEkle(metin) {
  const fis = typeof tarayiciFisi === "function" ? tarayiciFisi(metin) : null;
  if (fis) return tarayiciFisiAc(fis);
  let liste = [];
  try { liste = JSON.parse(Y.metinCoz(metin) || "[]"); } catch (x) {}
  const n = smsAktar(liste, true);
  S.sekme = "islemler"; S.ay = liste.length ? ayAnahtar(liste[0].zaman) : S.ay;
  ciz();
  tost(n ? n + " harcama eklendi." : liste.length ? "Bu harcama zaten kayıtlı." : "Bu metinde harcama bulunamadı.");
}
// Java bu üçünü çağırır:
window.metinGeldi = metinEkle;
window.izinSonucu = verildi => { if (verildi) smsTara(false); else tost("İzin verilmedi. Ayarlar → Uygulamalar → Tatlı Cüzdan → İzinler'den açabilirsin."); ciz(); };
window.dosyaGeldi = metin => {
  if (!$("#kilit").hidden) { S.kilitSonrasiDosya = metin; return; }      // kilit açılmadan ne yedek yüklenir ne tablo alınır
  let y; try { y = JSON.parse(metin); } catch (x) {}
  if ((!y || typeof y !== "object") && csvGibi(metin)) return csvIceBasla(metin);
  if (y && !sifreliYedekMi(y)) { const d = durumDogrula(y); if (!d) return tost("Bu dosya bir Tatlı Cüzdan yedeği değil ya da bozuk."); y = d; }
  if (sifreliYedekMi(y)) {
    if (!sifreVar()) return tost("Bu telefonda şifreli yedek açılamıyor.");
    S.sifreliZarf = y;
    sayfaAc(baslik("Şifreli yedek") + `<div class="not" style="margin:0 0 8px">Bu yedek şifreli. Yedeği alırken verdiğin şifreyi yaz.</div><input type="password" id="f_ysifre" autocomplete="off"><div class="dugmeler"><button class="dugme ana" data-a="yedekac" style="flex:1">Aç</button></div>`);
    setTimeout(() => { const i = $("#f_ysifre"); if (i && !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) i.focus(); }, 50); return;
  }
  if (!y || !Array.isArray(y.islemler) || !Array.isArray(y.hesaplar)) return tost("Bu dosya bir Tatlı Cüzdan yedeği değil." + (metin ? "" : " Excel tablosuysa önce CSV olarak kaydet."));
  if (!confirm(`Yedekte ${y.islemler.length} işlem var. Şimdiki ${D.islemler.length} işlemin yerine bu yedek gelsin mi?`)) return;
  const atilan = y._atilan || 0; delete y._atilan;
  // Yanlış dosya seçildiyse kayıt kaybolmasın: eski durum hem bellekte (Geri al) hem İndirilenler'de bir dosyada kalır.
  let onceki = null, dosya = false;
  if (!_bozuk && ["islemler", "planlar", "borclar", "hedefler", "harclik", "ortak", "garanti", "istek", "gunNot"].some(a => (D[a] || []).length)) { onceki = JSON.stringify(D); try { dosya = !!Y.dosyaKaydet("TatliCuzdan_geri_yukleme_oncesi_" + tarihDeger(Date.now()) + ".json", "application/json", onceki); } catch (x) {} }
  D = y; for (const [k, v] of Object.entries(yeniDurum())) if (D[k] === undefined) D[k] = v;
  kayitGocu();
  if (D.ayar.gorulenArayuz == null) D.ayar.gorulenArayuz = ARAYUZ_SURUM;
  S.geriYukleOnce = onceki; S.secim = null; S.csv = null;
  _bozuk = false; simdiKaydet(); sayfaKapat(); ciz();
  const m = "Yedek geri yüklendi." + (atilan ? " " + atilan + " bozuk işlem alınmadı." : "") + (dosya ? " Önceki kayıtların İndirilenler'e de yazıldı." : "");
  if (onceki) tost(m, "Geri al", geriYuklemeyiGeriAl); else tost(m);
};
window.geri = () => {                       // Android geri tuşu: true = burada ele alındı
  if (!$("#sayfa").hidden) { if (_donus) EYLEM.formadon(); else if (F && F.zamdan) zamSayfasi(); else if (F && F.bid) hesapSayfasi(F.bid); else if (F && ["hesap", "kat", "borc", "hedef", "kisi", "harclik", "csv", "ortak", "garanti", "istek", "gunnot"].includes(F.tip)) ({gunnot: gunNotDon, garanti: garantiSayfasi, istek: istekSayfasi, ortak: ortakGeri, hesap: hesaplarSayfasi, kat: kategorilerSayfasi, borc: borcDon, kisi: borclarSayfasi, hedef: hedeflerSayfasi, harclik: harclikSayfasi, csv: iceAktarSayfasi})[F.tip](); else vazgec(); return true; }
  if (S.secim) { S.secim = null; secimTazele(); return true; }
  if (S.sekme !== "ozet") { S.sekme = "ozet"; ciz(); return true; }
  return false;
};
const yenidenAc = () => { S.guncelle = false; simdiKaydet(); if (typeof Y.yenidenYukle === "function") Y.yenidenYukle(); else location.reload(); };
window.apkHazir = () => { if ($("#sayfa").hidden) ciz(); tost("Uygulamanın yeni sürümü indirildi. Özet ekranından kurabilirsin."); };
// Widget'taki + düğmesi: kilit açıksa önce kilit, sonra form.
window.hizliEkle = () => { if (!$("#kilit").hidden) { S.kilitSonrasiEkle = true; return; } islemFormu(null); };
window.fisGeldi = (id, ad) => { if (!ad) return tost("Fotoğraf eklenemedi."); const i = D.islemler.find(x => x.id === id) || (D.garanti || []).find(g => g.id === id); if (!i) { yerel("fisSil", ad); return; }
  const eskiFis = i.fis; i.fis = ad; if (eskiFis !== ad) fisSilGuvenli(eskiFis); kaydet(); ciz(); if (F && F.tip === "islem" && F.id === id) { const y = $("#sayfa").scrollTop; islemFormuCiz(); $("#sayfa").scrollTop = y; } if (F && F.tip === "garanti" && F.id === id) { garantiOku(); garantiFormuCiz(); } tost("Fiş fotoğrafı eklendi."); };
window.parmakSonuc = ok => { if (ok && !$("#kilit").hidden) kilitAcildi(); };
window.arkaPlana = () => { S.arka = Date.now(); };
function bildirimCek() {
  let l = [];
  try { l = JSON.parse(yerel("bildirimAl") || "[]"); } catch (x) {}
  const n = l.length ? smsAktar(l) : 0;
  if (n) { ciz(); tost(n + " harcama kendiliğinden eklendi."); }
}
/** Otomatik okunacak bankalar: açık olanlardan gelen harcamalar deftere yazılır. */
function kaynakListesi() {
  const izin = D.ayar.kaynaklar || VARSAYILAN_KAYNAK, ad = new Set(["Garanti BBVA", "Vodafone Pay", ...Object.keys(D.ayar.gorulenKaynak || {}), ...Object.keys(izin),
    ...D.hesaplar.flatMap(h => [h.smsAd, ...(h.smsAdlar || [])]).filter(Boolean).map(x => x.split(" ·")[0]),
    ...(D.islemler.some(i => i.kaynak === "sms" && /fiba/.test(sade(i.govde || ""))) ? ["Fibabanka"] : [])]);
  ad.delete("Paylaşılan"); ad.delete("Bilinmeyen");
  return `<h2>Okunacak bankalar</h2><div class="not" style="margin-top:0">Yalnızca açık olanların harcamaları deftere yazılır. Kapalı bir bankadan (örn. dükkânın kartı) gelen mesajlar yok sayılır.</div>
    <div class="kart liste" style="margin-top:8px">${[...ad].sort().map(k => { const acik = !!izin[k], g = (D.ayar.gorulenKaynak || {})[k] || 0, eski = acik ? 0 : kaynakIslemleri(k).length;
      return `<div class="satir"><div class="orta" data-a="kaynakac" data-k="${e(k)}"><b>${e(k)}</b><small>${acik ? "Okunuyor" : "Okunmuyor"}${g ? " · " + g + " mesaj görüldü" : ""}</small></div>
        ${eski ? `<button class="dugme kucuk tehlike" data-a="kaynaksil" data-k="${e(k)}">${eski} işlemi sil</button>` : ""}
        <button class="dugme kucuk ${acik ? "ana" : ""}" data-a="kaynakac" data-k="${e(k)}">${acik ? "Açık" : "Kapalı"}</button></div>`; }).join("")}</div>`;
}
function otomatikSayfasi() {
  F = {tip: "liste"};
  const var_ = yerel("bildirimErisimiVar");
  if (var_ === undefined) return sayfaAc(baslik("Otomatik okuma") + `<div class="not" style="margin-top:0">Bu özellik için uygulamanın yeni sürümünü (1.3) kurman gerekiyor.</div>`);
  sayfaAc(baslik("Otomatik okuma") + (var_ ? `<div class="kart liste"><div class="satir">${mi("tamam", "#34C77B")}<div class="orta"><b>Açık</b><small>${(s => s ? `Son eklenen: ${e(s.isyeri || kat(s.kat).ad)} · ${new Date(s.zaman).toLocaleString("tr-TR", {day: "numeric", month: "long", hour: "2-digit", minute: "2-digit"})}` : "Henüz kendiliğinden eklenen harcama yok")(sonOtomatik())}</small></div></div></div>
      <div class="not">Banka ya da Vodafone Pay'den bir <b>kart harcaması</b> ya da <b>nakit çekim</b> SMS'i veya bildirimi geldiğinde uygulama onu okur ve deftere ekler. EFT, havale ve FAST gibi para transferleri bilerek eklenmez. Kişisel mesajların ve harcama olmayan bildirimlerin metni hiçbir yere yazılmaz; hiçbir şey telefondan dışarı çıkmaz.</div>
      <div class="not">Çalışmıyorsa: Ayarlar → Uygulamalar → Tatlı Cüzdan → <b>Otomatik başlatma</b>'yı aç ve pil tasarrufunu "Kısıtlama yok" yap.</div>
      <div class="dugmeler"><button class="dugme" data-a="bildirimayar">Erişim ayarını aç</button></div>
      ${kaynakListesi()}
      ${(() => { let l = []; try { l = JSON.parse(yerel("okunamayanlar") || "[]").filter(x => !transferMetni(x.g)); } catch (x) {} if (yerel("okunamayanlar") === undefined) return "";
        return `<h2>Okunamayan banka bildirimleri <span>${l.length}</span></h2>` + (l.length ? `<div class="not" style="margin-top:0">Bankadan geldiği belli, içinde tutar olan ama harcama olarak çözülemeyen bildirimler. Harcama olması gerekeni varsa bu ekranın görüntüsünü gönder; kalıbı eklenir. Şifre ve kod mesajları burada hiç tutulmaz.</div>`
          + l.slice().reverse().map(x => `<div class="kart" style="margin-top:8px;padding:12px"><small class="solgun">${e(x.b || "")} · ${new Date(x.z).toLocaleString("tr-TR", {day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"})}</small><div style="font-size:13.5px;margin-top:4px">${e(x.g)}</div></div>`).join("")
          + `<div class="dugmeler"><button class="dugme tehlike" data-a="okunamayansil">Listeyi temizle</button></div>` : `<div class="not" style="margin-top:0">Yok. Uygulamanın tanıyamadığı bir banka bildirimi gelirse burada görünür.</div>`); })()}`
    : `<div class="not" style="margin-top:0">Uygulama, gelen banka ve Vodafone Pay SMS'lerini <b>bildirimlerden</b> okuyup harcamayı kendiliğinden ekler. SMS izni gerekmez. Bunun için bir kez bildirim erişimi vermen gerekiyor:</div>
      <div class="kart liste" style="margin-top:10px">
        <div class="satir"><div class="ki kare" style="font-weight:700;font-size:14px">1</div><div class="orta"><b>"Erişim ayarını aç"a dokun</b><small style="white-space:normal">Listede Tatlı Cüzdan'ı bul ve aç.</small></div></div>
        <div class="satir"><div class="ki kare" style="font-weight:700;font-size:14px">2</div><div class="orta"><b>Gri duruyorsa ya da "kısıtlanmış ayar" derse</b><small style="white-space:normal">"Uygulama bilgisini aç"a dokun → sağ üstteki ⋮ → "Kısıtlanmış ayarlara izin ver". Sonra 1. adımı tekrarla.</small></div></div>
        <div class="satir"><div class="ki kare" style="font-weight:700;font-size:14px">3</div><div class="orta"><b>Buraya dön</b><small style="white-space:normal">Durum "Açık" olur.</small></div></div></div>
      <div class="dugmeler"><button class="dugme ana" data-a="bildirimayar" style="flex:1">Erişim ayarını aç</button><button class="dugme" data-a="uygayar">Uygulama bilgisini aç</button></div>
      <div class="not">Kişisel mesajların ve harcama olmayan bildirimlerin metni hiçbir yere yazılmaz; hiçbir şey telefondan dışarı çıkmaz.</div>`));
}
/** Uygulama açıkken ay (ya da yıl) değiştiyse: eski aya bakılıyorsa yeni aya geçilir, ayı gelen yeni tutarlar geçerli olur. */
let _buAy = ayAnahtar(Date.now());
function ayDondu() { const k = ayAnahtar(Date.now()); if (k === _buAy) return false; if (S.ay === _buAy) S.ay = k; _buAy = k; if (tutarlariYenile()) kaydet(); return true; }
setInterval(() => { if (!document.hidden && ayDondu() && $("#sayfa").hidden && !S.secim) ciz(); }, 60000);
window.onePlana = () => {
  if (ayDondu()) simdiKaydet();
  if (D.ayar.pin && S.arka && Date.now() - S.arka > 60000) kilitle();
  bildirimCek();
  if (F && F.tip === "liste" && $("#sayfa h3") && $("#sayfa h3").textContent.startsWith("Otomatik okuma")) otomatikSayfasi();
  if (Y.smsModu() && Y.smsIzinVar()) smsTara(true);
  if ($("#sayfa").hidden) ciz();
};
// Yeni arayüz indi (Guncelleyici.java): açık form yoksa hemen, varsa form kapanınca yeniden yüklenir.
window.guncellemeHazir = () => { S.guncelle = true; guncelDene(); };
/** İnen arayüze geçiş: açık pencere, süren seçim ya da ekranda "Geri al" düğmesi varken beklenir; onlar bitince yeniden denenir. */
function guncelDene() { if (S.guncelle && $("#sayfa").hidden && !S.secim && !(!$("#tost").hidden && $("#tost button"))) yenidenAc(); }

// ---- borç / alacak, hedefler, kilit ----
const kisiListesi = () => `<datalist id="kisiler">${kisiHesaplari().slice(0, 40).map(o => `<option value="${e(o.ad)}">`).join("")}</datalist>`;
const borcSatiri = b => { const k = borcKalan(b), v = b.vade ? new Date(b.vade) : null;
  return `<div class="satir" data-a="borcduzenle" data-id="${b.id}"><div class="ikon">${b.yon === "verdim" ? "↗️" : "↙️"}</div><div class="orta"><b>${e(b.not || (b.yon === "verdim" ? "Borç verdim" : "Borç aldım"))}${k < 0.005 ? '<span class="rozet yesil">kapandı</span>' : v && gunGecti(b.vade) ? '<span class="rozet kirmizi">vadesi geçti</span>' : ""}</b>
    <small>${new Date(b.tarih).toLocaleDateString("tr-TR")}${v ? " · vade " + v.toLocaleDateString("tr-TR") : ""}</small></div>
    <div class="sag ${b.yon === "verdim" ? "gelir" : "gider"}">${para(k)}<small>${k < b.tutar - 0.004 ? para(b.tutar) + " idi" : ""}</small></div></div>`; };
function borclarSayfasi() {
  F = {tip: "liste"}; S.kisiAcik = "";
  const bo = borcOzeti(), hl = kisiHesaplari(), acik = hl.filter(o => o.acik), kapali = hl.filter(o => !o.acik);
  const sat = o => `<div class="satir" data-a="kisi" data-k="${e(o.k)}"><div class="ki" style="--r:${!o.acik ? "#8D99AE" : o.net >= 0 ? "#34C77B" : "#EF5B6B"}">${svg("kisiler")}</div><div class="orta"><b>${e(o.ad)}${o.gecmis ? '<span class="rozet kirmizi">vadesi geçti</span>' : ""}</b>
      <small>${o.acik ? (o.net > 0 ? "Bana borcu var" : o.net < 0 ? "Ona borcum var" : "Hesap eşit") + " · " + o.acik + " kayıt" : "Kapandı · " + o.l.length + " kayıt"}</small></div>
      <div class="sag ${o.net >= 0 ? "gelir" : "gider"}">${o.acik ? para(Math.abs(o.net)) : ""}</div></div>`;
  sayfaAc(baslik("Borç ve alacak defteri") + `<div class="iki"><div class="kutu"><small>Alacaklarım</small><b class="gelir">${para(bo.alacak)}</b></div><div class="kutu"><small>Borçlarım</small><b class="gider">${para(bo.borc)}</b></div></div>
    <div class="dugmeler"><button class="dugme ana" data-a="borcyeni">+ Kayıt ekle</button>${D.borclar.length ? '<button class="dugme" data-a="borccsv">Excel\'e aktar</button>' : ""}</div>
    ${acik.length ? acik.map(sat).join("") : '<div class="bos">Açık borç ya da alacak yok.</div>'}${kapali.length ? "<h2>Kapananlar</h2>" + kapali.map(sat).join("") : ""}
    <div class="not">Bu defter hesap bakiyelerini değiştirmez; kime ne verdiğini, kimden ne aldığını ve ne kadarının ödendiğini tutar.</div>`);
}
/** Bir kişinin hesabı: net durum, toplu ödeme, özeti gönderme, kayıtlar. */
function kisiSayfasi(k) {
  const o = kisiHesabi(k); if (!o) return borclarSayfasi();
  F = {tip: "kisi"}; S.kisiAcik = k;
  const acik = o.l.filter(b => borcKalan(b) >= 0.005), kapali = o.l.filter(b => borcKalan(b) < 0.005);
  const ode = (yon, ad, top) => top >= 0.005 ? `<div class="iki" style="margin-top:10px"><input type="text" inputmode="decimal" id="f_kode_${yon}" aria-label="${ad}" value="${_pf.format(top)}"><button class="dugme" data-a="kisiode" data-y="${yon}">${ad}</button></div>` : "";
  sayfaAc(baslik(e(o.ad)) + `<div class="kutu"><small>${o.net > 0 ? "Bana kalan borcu" : o.net < 0 ? "Ona kalan borcum" : "Hesap eşit"}</small><b class="${o.net >= 0 ? "gelir" : "gider"}">${para(Math.abs(o.net))}</b>${o.alacak && o.borc ? `<small>Alacağım ${para(o.alacak)} · borcum ${para(o.borc)}</small>` : ""}</div>
    ${ode("verdim", "Tahsil ettim", o.alacak)}${ode("aldim", "Ödedim", o.borc)}
    ${acik.length > 1 ? '<div class="not">Ödeme en eski kayıttan başlayarak düşülür.</div>' : ""}
    <div class="dugmeler">${acik.length && typeof Y.resimPaylas === "function" ? `<button class="dugme ana" data-a="kisigonder" style="flex:1 1 100%">${svg("paylas")}Özeti gönder</button>` : ""}${acik.length ? '<button class="dugme" data-a="kisimetin" style="flex:1">Yazıyı kopyala</button>' : ""}<button class="dugme" data-a="kisiyeni" style="flex:1">+ Kayıt ekle</button></div>
    ${acik.map(borcSatiri).join("")}${kapali.length ? "<h2>Kapananlar</h2>" + kapali.map(borcSatiri).join("") : ""}`);
}
const borcDon = () => S.kisiAcik ? kisiSayfasi(S.kisiAcik) : borclarSayfasi();
/** Panoya kopyalar; file:// sayfasında navigator.clipboard yoktur, o yüzden seçip kopyalama yolu da var. */
function panoyaYaz(t, tamam) {
  const a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;top:0;left:0;opacity:0"; ($("#sayfa").hidden ? document.body : $("#sayfa")).appendChild(a); a.select();
  let ok = false; try { ok = document.execCommand("copy"); } catch (x) {} a.remove(); tost(ok ? tamam : "Kopyalanamadı."); return ok;
}
function borcFormu(b, ad) {
  F = b ? {tip: "borc", id: b.id, kisi: b.kisi, yon: b.yon, tutar: String(b.tutar).replace(".", ","), not: b.not || "", tarih: tarihDeger(b.tarih), vade: b.vade ? tarihDeger(b.vade) : ""}
        : {tip: "borc", kisi: ad || "", yon: "verdim", tutar: "", not: "", tarih: tarihDeger(Date.now()), vade: ""};
  const k = b ? borcKalan(b) : 0;
  sayfaAc(baslik(b ? "Kaydı düzenle" : "Yeni borç / alacak") + `<label>Yön</label><select id="f_yon"><option value="verdim" ${F.yon === "verdim" ? "selected" : ""}>Borç verdim (alacağım var)</option><option value="aldim" ${F.yon === "aldim" ? "selected" : ""}>Borç aldım (borcum var)</option></select>
    <div class="iki"><div><label>Kişi</label><input type="text" id="f_kisi" list="kisiler" autocomplete="off" value="${e(F.kisi)}">${kisiListesi()}</div><div><label>Tutar (₺)</label><input type="text" inputmode="decimal" id="f_tutar" value="${e(F.tutar)}"></div></div>
    <div class="iki"><div><label>Tarih</label><input type="date" id="f_tarih" value="${F.tarih}"></div><div><label>Vade (isteğe bağlı)</label><input type="date" id="f_vade" value="${F.vade}"></div></div>
    <label>Not</label><input type="text" id="f_not" value="${e(F.not)}">
    <div class="dugmeler"><button class="dugme ana" data-a="borckaydet" style="flex:1">Kaydet</button>${b ? '<button class="dugme tehlike" data-a="borcsil">Sil</button>' : ""}</div>
    ${b && k >= 0.005 ? `<h2>Ödeme işle · kalan ${para(k)}</h2><div class="iki"><input type="text" inputmode="decimal" id="f_odeme" placeholder="Ödenen tutar" value="${String(k).replace(".", ",")}"><button class="dugme" data-a="borcode">${b.yon === "verdim" ? "Tahsil ettim" : "Ödedim"}</button></div>` : ""}
    ${b && b.odemeler.length ? "<h2>Ödemeler</h2>" + b.odemeler.map(o => `<div class="satir"><div class="orta"><small>${new Date(o.zaman).toLocaleDateString("tr-TR")}</small></div><div class="sag">${para(o.tutar)}</div></div>`).join("") : ""}`);
}
function kilitAyari() {
  F = {tip: "kilit"};
  sayfaAc(baslik("Uygulama kilidi") + (D.ayar.pin ? `<div class="not" style="margin-top:0">Şifre konmuş. Uygulama açılırken ve bir dakikadan uzun arka planda kaldıktan sonra şifre sorulur.</div><div class="dugmeler"><button class="dugme tehlike" data-a="kilitkaldir">Kilidi kaldır</button></div><h2>Şifreyi değiştir</h2>` : `<div class="not" style="margin-top:0">4 haneli bir şifre belirle. <b>Şifreyi unutursan veriye ulaşmanın yolu yedekten geri yüklemektir</b>; önce Daha → Yedek al ile yedek almanı öneririm.</div>`)
    + `<div class="iki"><div><label>Yeni şifre</label><input type="text" inputmode="numeric" maxlength="4" id="f_pin1" style="-webkit-text-security:disc"></div><div><label>Tekrar</label><input type="text" inputmode="numeric" maxlength="4" id="f_pin2" style="-webkit-text-security:disc"></div></div>
    <div class="dugmeler"><button class="dugme ana" data-a="kilitkur" style="flex:1">${D.ayar.pin ? "Şifreyi değiştir" : "Şifreyi koy"}</button></div>
    ${D.ayar.pin && yerel("parmakIziVar") ? `<div class="satir" data-a="parmakac" style="margin-top:14px">${mi("kilit", "#7C6CF2")}<div class="orta"><b>Parmak izi ya da yüzle aç</b><small>${D.ayar.parmak ? "Açık · şifre yedek olarak kalır" : "Kapalı"}</small></div><div class="sag">${D.ayar.parmak ? svg("tamam") : ""}</div></div>` : ""}
    ${yerel("parmakIziVar") === undefined && D.ayar.pin ? '<div class="not">Parmak iziyle açma için uygulamanın 1.8 sürümü gerekir.</div>' : ""}
    ${typeof Y.asistan === "function" ? `<div class="satir" data-a="asistandegis">${mi("kalkan", "#7C6CF2")}<div class="orta"><b>Tatlı Asistan bakabilsin</b><small style="white-space:normal">${asistanAcik() ? "Açık · “Bu ay ne harcadım?” diye sorabilirsin" : "Kapalı · Asistan harcamalarını göremez"}</small></div><div class="sag">${asistanAcik() ? svg("tamam") : ""}</div></div>` : ""}
    ${typeof Y.ekranGizli === "function" ? `<div class="satir" data-a="ekrangizli">${mi("kalkan", "#22B8C4")}<div class="orta"><b>Ekran görüntüsünü engelle</b><small style="white-space:normal">${D.ayar.ekranGizli ? "Açık · ekran görüntüsü alınamaz, son uygulamalarda tutarlar görünmez" : "Kapalı"}</small></div><div class="sag">${D.ayar.ekranGizli ? svg("tamam") : ""}</div></div>` : ""}`);
}
let _pin = "";
function kilitle() {
  _pin = ""; if (!_donus && yarimMi()) S.kilitSonrasiForm = F; sayfaKapat();
  $("#kilit").hidden = false;
  const parmak = D.ayar.parmak && yerel("parmakIziVar");
  if (parmak) setTimeout(() => yerel("parmakIziSor"), 250);
  $("#kilit").innerHTML = (parmak ? `<button class="dugme" data-a="parmaksor" style="position:absolute;bottom:calc(40px + env(safe-area-inset-bottom))">${svg("kilit")} Parmak iziyle aç</button>` : "") + `<div class="kb">Tatlı Cüzdan</div><div class="kn" id="kn">${"○".repeat(4)}</div><div id="kd" class="solgun" style="font-size:13.5px;min-height:18px;text-align:center;padding:0 28px;margin-top:-14px"></div><div class="kt">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].map(t => t === "" ? "<span></span>" : `<button data-a="pt" data-t="${t}">${t}</button>`).join("")}</div>`;
}
/** Kilit açıldı: bekleyen iş (hızlı ekleme, taranan fiş, seçilen dosya) varsa şimdi yapılır. */
function kilitAcildi() {
  $("#kilit").hidden = true; if (D.ayar.pinYanlis) { delete D.ayar.pinYanlis; kaydet(); } ciz();
  if (S.kilitSonrasiForm) { const f = S.kilitSonrasiForm; S.kilitSonrasiForm = null; yarimAc(f); }      // kilit araya girdi: yazılanlar dursun
  if (S.kilitSonrasiEkle) { S.kilitSonrasiEkle = false; islemFormu(null); }
  if (S.kilitSonrasiFis) { const f = S.kilitSonrasiFis; S.kilitSonrasiFis = null; tarayiciFisiAc(f); }
  if (S.kilitSonrasiDosya != null) { const m = S.kilitSonrasiDosya; S.kilitSonrasiDosya = null; window.dosyaGeldi(m); }
}
/** Üst üste 5 yanlış şifreden sonra bekleme: 30 sn, sonra her yanlışta iki katı (en çok 5 dk). Saat geri alınırsa da 5 dakikayı geçmez. */
function pinBekleme() { const y = D.ayar.pinYanlis, n = Date.now(); if (!y || !(y.z > n)) return 0; if (y.z - n > 300000) y.z = n + 300000; return Math.ceil((y.z - n) / 1000); }
function pinTus(t) {
  const bek = pinBekleme(), kd = $("#kd");
  if (bek) { _pin = ""; $("#kn").textContent = "○".repeat(4); if (kd) kd.textContent = `Çok yanlış deneme oldu. ${bek > 90 ? Math.ceil(bek / 60) + " dakika" : bek + " saniye"} sonra yeniden dene.`; return; }
  if (kd) kd.textContent = "";
  if (t === "⌫") _pin = _pin.slice(0, -1); else if (_pin.length < 4) _pin += t;
  $("#kn").textContent = "●".repeat(_pin.length) + "○".repeat(4 - _pin.length);
  if (_pin.length === 4) setTimeout(() => {
    if (_pin.length !== 4) return;
    if (pinOzet(_pin) === D.ayar.pin) kilitAcildi();
    else { _pin = ""; $("#kn").textContent = "○".repeat(4); $("#kn").classList.add("yanlis"); setTimeout(() => $("#kn").classList.remove("yanlis"), 500);
      const y = D.ayar.pinYanlis = D.ayar.pinYanlis || {n: 0, z: 0}; y.n++; if (y.n >= 5) y.z = Date.now() + Math.min(300, 30 * Math.pow(2, y.n - 5)) * 1000; simdiKaydet();
      if (kd && y.n >= 3) kd.textContent = y.n >= 5 ? `Çok yanlış deneme oldu. ${pinBekleme() > 90 ? Math.ceil(pinBekleme() / 60) + " dakika" : pinBekleme() + " saniye"} sonra yeniden dene.` : `Yanlış şifre. ${5 - y.n} deneme sonra bir süre beklemen gerekecek.`; }
  }, 120);
}

// ---------------------------------------------------------------- olaylar
const EYLEM = {
  sekme: d => { S.sekme = d.s; S.arama = ""; ciz(); window.scrollTo(0, 0); },
  ay: d => { S.ay = ayKaydir(S.ay, +d.n); ciz(); },
  tur: d => { S.tur = d.t; ciz(); },
  katac: d => { S.acik[d.id] = !S.acik[d.id]; ciz(); },
  kapat: () => vazgec(),
  secbitir: () => { S.secim = null; secimTazele(); },
  sectumu: () => { const l = S.sonListe || []; if (l.every(id => S.secim.has(id))) for (const id of l) S.secim.delete(id); else for (const id of l) S.secim.add(id); secimTazele(); },
  seckat: () => topluKatSayfasi(secilenler()),
  tetiket: d => { const g = $("#t_etiket"), l = etiketCoz(g.value); g.value = (l.includes(d.v) ? l.filter(x => x !== d.v) : [...l, d.v]).join(", "); },
  secetiketle: () => { const y = etiketCoz($("#t_etiket").value), l = secilenler(); if (!y.length) return tost("Bir etiket yaz."); const geri = geriAlici(l, ["etiket"]); S.secim = null;
    let dolu = 0; for (const i of l) { const t = [...new Set([...(i.etiket || []), ...y])]; if (t.length > 6) dolu++; i.etiket = t.slice(0, 6); }
    kaydet(); ciz(); tost(l.length + " işleme etiket eklendi." + (dolu ? ` ${dolu} işlemde en çok 6 etiket sınırı doldu, fazlası eklenmedi.` : ""), "Geri al", geri); sayfaKapat(); },
  secsil: () => { const l = secilenler(); if (!l.length) return tost("Önce işlem seç.");
    const yarim = l.some(i => i.grup && D.islemler.some(x => x.grup === i.grup && !S.secim.has(x.id)));
    if (!confirm(l.length + " işlem silinsin mi? 30 gün içinde geri alabilirsin." + (yarim ? "\nTaksitli alışverişin yalnız seçtiğin taksitleri silinir." : ""))) return;
    S.secim = null; silVeSor(l, l.length + " işlem silindi.", ciz); },
  duzenle: d => { if (_basili.oldu) { _basili.oldu = false; return; }
    if (S.secim && S.sekme === "islemler" && $("#sayfa").hidden) { S.secim.has(d.id) ? S.secim.delete(d.id) : S.secim.add(d.id); if (!S.secim.size) S.secim = null; return secimTazele(); }
    return islemFormu(D.islemler.find(i => i.id === d.id)); },
  ftur: d => { formOku(); if (F.t !== d.t) { F.t = d.t; F.kat = ""; F.alt = ""; } islemFormuCiz(); },
  fkat: d => { formOku(); F.kat = d.id; F.alt = ""; islemFormuCiz(); },
  falt: d => { formOku(); F.alt = F.alt === d.v ? "" : d.v; islemFormuCiz(); },
  fkaydet: islemKaydet,
  fsil: () => { const i = F.asil;
    if (i && i.grup && confirm(`Bu, ${i.taksit.toplam} taksitli bir alışveriş. BÜTÜN taksitler silinsin mi?\n(Vazgeç dersen yalnızca bu taksit için sorulur.)`)) { silVeSor(D.islemler.filter(x => x.grup === i.grup), "Bütün taksitler silindi.", ciz); donVeyaKapat(); return; }
    if (i && confirm("Bu işlem silinsin mi?")) { silVeSor(D.islemler.filter(x => x.id === i.id), "İşlem silindi.", ciz); donVeyaKapat(); } },      // önce sil: sayfaKapat bekleyen güncelleme için sayfayı yeniden açabilir
  fsik: d => { formOku(); const x = sikKullanilanlar(F.t)[+d.j]; if (!x) return; F.kat = x.kat; F.alt = x.alt; F.not = x.not; if (D.hesaplar.some(h => h.id === x.hesap)) F.hesap = x.hesap; if (!F.tutar) F.tutar = String(x.tutar).replace(".", ","); islemFormuCiz(); },
  gorunum: d => { S.gorunum = d.g; ciz(); },
  gun: d => { S.gun = S.gun === +d.g ? 0 : +d.g; ciz(); },
  donem: d => { S.donem = d.d; ciz(); },
  ayagit: d => { S.ay = d.k; S.donem = "ay"; ciz(); window.scrollTo(0, 0); },
  borclar: () => borclarSayfasi(), borcyeni: () => borcFormu(null), borcduzenle: d => borcFormu(D.borclar.find(b => b.id === d.id)),
  borckaydet: () => { formOku(); const t = kurus(sayi(F.tutar)); if (!F.kisi.trim()) return tost("Kişi adını yaz."); if (!(t > 0)) return tost("Tutarı yaz.");
    const v = {kisi: F.kisi.trim(), yon: F.yon, tutar: t, not: F.not || "", tarih: zamanDeger(F.tarih), vade: F.vade ? new Date(F.vade + "T12:00").getTime() : 0};
    if (F.id) Object.assign(D.borclar.find(b => b.id === F.id), v); else D.borclar.push({id: kimlik(), odemeler: [], ...v});
    if (S.kisiAcik) S.kisiAcik = kisiAnahtar(v.kisi);
    kaydet(); ciz(); borcDon(); },
  kisi: d => kisiSayfasi(d.k), kisiyeni: () => { const o = kisiHesabi(S.kisiAcik); borcFormu(null, o ? o.ad : ""); },
  kisiode: d => { const t = kurus(sayi($("#f_kode_" + d.y).value)), o = kisiHesabi(S.kisiAcik); if (!o) return; if (!(t > 0)) return tost("Tutarı yaz.");
    if (!kisiOde(o.k, d.y, t)) return tost("Kalan tutardan fazla olamaz: " + para(d.y === "verdim" ? o.alacak : o.borc));
    kaydet(); ciz(); kisiSayfasi(o.k); const y = kisiHesabi(o.k); tost(y.acik ? "İşlendi. Kalan " + para(Math.abs(y.net)) + "." : "Hesap kapandı."); },
  kisigonder: () => { const o = kisiHesabi(S.kisiAcik); if (o) tost(Y.resimPaylas("TatliCuzdan_hesap_ozeti", kisiResmi(o)) ? "Paylaşım açılıyor…" : "Resim hazırlanamadı."); },
  kisimetin: () => { const o = kisiHesabi(S.kisiAcik); if (o) panoyaYaz(kisiMetni(o), "Kopyalandı; mesaja yapıştırabilirsin."); },
  borcode: () => { const b = D.borclar.find(x => x.id === F.id), t = kurus(sayi($("#f_odeme").value)); if (!(t > 0)) return tost("Ödenen tutarı yaz.");
    if (t > borcKalan(b) + 0.004) return tost("Kalan tutardan fazla olamaz: " + para(borcKalan(b)));
    b.odemeler.push({tutar: t, zaman: Date.now()}); kaydet(); ciz(); borcDon(); tost(borcKalan(b) < 0.005 ? "Tamamı kapandı." : "Ödeme işlendi."); },
  borcsil: () => { if (confirm("Bu kayıt silinsin mi?")) { const geri = durumAni(["borclar"]); D.borclar = D.borclar.filter(b => b.id !== F.id); kaydet(); ciz(); borcDon(); aniTost("Kayıt silindi.", geri, borcDon); } },
  hedefyeni: () => hedefFormu(null), hedefduzenle: d => hedefFormu(D.hedefler.find(h => h.id === d.id)),
  kilit: () => kilitAyari(),
  kilitkaldir: () => { delete D.ayar.pin; kaydet(); sayfaKapat(); ciz(); tost("Uygulama kilidi kaldırıldı."); },
  kilitkur: () => { const a = $("#f_pin1").value, b = $("#f_pin2").value; if (!/^\d{4}$/.test(a)) return tost("Şifre 4 rakam olmalı."); if (a !== b) return tost("İki şifre aynı değil.");
    D.ayar.pin = pinOzet(a); kaydet(); sayfaKapat(); ciz(); tost("Şifre kondu. Bundan sonra açılışta sorulur."); },
  hatirlat: () => { D.ayar.hatirlat = !D.ayar.hatirlat; simdiKaydet(); if (D.ayar.hatirlat) yerel("bildirimIzni"); else yerel("hatirlat", "[]"); ciz();
    tost(D.ayar.hatirlat ? "Hatırlatmalar açık. Xiaomi'de Otomatik başlatma izni de gerekir." : "Hatırlatmalar kapalı."); },
  pt: d => pinTus(d.t),
  planyeni: () => planFormu(null),
  planduzenle: d => { const p = D.planlar.find(x => x.id === d.id); if (p && p.atla && p.atla[S.ay] && p.aktif !== false) { if (confirm(`"${p.ad}" için ${ayAdi(S.ay)} atlaması geri alınsın mı?`)) { delete p.atla[S.ay]; kaydet(); ciz(); } return; } planFormu(p); },
  ptur: d => { formOku(); const tek = d.t === "tek"; if (tek && !F.tek) { F.kat = "fatura"; F.alt = ""; } else if (!tek && (F.t !== d.t || F.tek)) F.kat = "";
    F.tek = tek; F.t = tek ? "gider" : d.t; if (!tek && F.taksit === undefined) F.taksit = ""; planFormuCiz(); },
  pkaydet: planKaydet,
  pdurdur: () => { formOku(); const f = F, a = f.aktif; f.aktif = !a; planKaydet(); if (F === f) f.aktif = a; },        // kaydedilmediyse durum da değişmez
  psil: () => { if (confirm("Bu sabit ödeme silinsin mi? Geçmişte kaydedilen ödemeleri silinmez.")) { const geri = durumAni(["planlar"]); D.planlar = D.planlar.filter(p => p.id !== F.id); kaydet(); sayfaKapat(); ciz(); aniTost("Sabit ödeme silindi.", geri); } },
  planode: d => planOdeFormu(D.planlar.find(p => p.id === d.id), d.k),
  plangeri: d => { const p0 = D.planlar.find(p => p.id === d.id), o = p0 && planOdemesi(p0, planAyi(p0, S.ay)); if (o && confirm("Ödeme kaydı geri alınsın mı?")) silVeSor([o], "Ödeme kaydı silindi.", ciz); },
  odekaydet: () => { formOku(); const t = kurus(sayi(F.tutar)), p = D.planlar.find(x => x.id === F.id); if (!(t > 0)) return tost("Tutarı yaz.");
    const i = planOde(p, F.ay || planAyi(p, S.ay), t, zamanDeger(F.tarih)); i.hesap = F.hesap; kaydet(); sayfaKapat(); ciz(); tost(p.ad + (p.t === "gelir" ? " geldi" : " ödendi") + " olarak kaydedildi.", "Geri al", () => { islemSil(i.id); ciz(); tost("Geri alındı."); }); },
  hesaplar: hesaplarSayfasi, hesapyeni: () => hesapFormu(null),
  hesapduzenle: d => hesapFormu(D.hesaplar.find(h => h.id === d.id)),
  hesapkaydet: () => { formOku(); const ham = F.bakiye.trim(), eksi = /^[-−]/.test(ham), b = ham ? kurus(sayi(ham.replace(/^[-−+]/, ""))) : 0;
    if (!F.ad.trim()) return tost("Ad yaz."); if (isNaN(b)) return tost("Bakiye sayı olmalı.");
    const lim = F.tur === "kart" && (F.limit || "").trim() ? sayi(F.limit) : 0;
    if (isNaN(lim)) return tost("Limit sayı olmalı.");
    const v = {ad: F.ad.trim(), tur: F.tur, bas: eksi ? -b : b, limit: lim, kesim: F.tur === "kart" ? +F.kesim || 0 : 0, sonOdeme: F.tur === "kart" ? +F.sonodeme || 0 : 0, renk: F.renk || ""};
    if (F.id) Object.assign(D.hesaplar.find(h => h.id === F.id), v); else D.hesaplar.push({id: kimlik(), ...v});
    kaydet(); ciz(); hesaplarSayfasi(); },
  hesapsil: () => { const n = D.islemler.filter(i => i.hesap === F.id || i.hedef === F.id).length;
    if (D.hesaplar.length < 2) return tost("En az bir hesap kalmalı.");
    if (n) return tost(`Bu hesapta ${n} işlem var; önce onları başka hesaba taşı ya da sil.`);
    if (D.planlar.some(p => p.hesap === F.id)) return tost("Bu hesabı kullanan sabit ödeme var.");
    const geri = durumAni(["hesaplar"]); D.hesaplar = D.hesaplar.filter(h => h.id !== F.id); kaydet(); ciz(); hesaplarSayfasi(); aniTost("Hesap silindi.", geri, hesaplarSayfasi); },
  kategoriler: kategorilerSayfasi, katyeni: () => kategoriFormu(null),
  ktur: d => { kategoriFormuOku(); F.tur = d.t; kategoriFormuCiz(); },
  kikon: d => { kategoriFormuOku(); F.ikon = "i:" + d.i; const y = $("#sayfa").scrollTop, iy = $(".ikonsec").scrollTop; kategoriFormuCiz(); $("#sayfa").scrollTop = y; $(".ikonsec").scrollTop = iy; },
  krenk: d => { kategoriFormuOku(); F.renk = d.r; const y = $("#sayfa").scrollTop, iy = $(".ikonsec").scrollTop; kategoriFormuCiz(); $("#sayfa").scrollTop = y; $(".ikonsec").scrollTop = iy; },
  kaltekle: () => { if (!$("#f_yenialt").value.trim()) return tost("Alt kategori adını yaz."); kategoriFormuOku(); const y = $("#sayfa").scrollTop; kategoriFormuCiz(); $("#sayfa").scrollTop = y; },
  kaltsil: d => { kategoriFormuOku(); F.altlar.splice(+d.j, 1); const y = $("#sayfa").scrollTop; kategoriFormuCiz(); $("#sayfa").scrollTop = y; },
  fkatyeni: () => { formOku(); donusKoy(); kategoriFormu(null, F.t); },
  faltyeni: () => { formOku(); F.altGir = !F.altGir; islemFormuCiz(); const g = $("#f_yenialt"); if (g) g.focus(); },
  faltekle: () => { const v = $("#f_yenialt").value.trim(); formOku(); if (!v) return tost("Alt kategori adını yaz."); const k = kat(F.kat); if (!k.alt.includes(v)) { k.alt.push(v); kaydet(); } F.alt = v; F.altGir = false; islemFormuCiz(); },
  gorunumayar: () => gorunumSayfasi(),
  kurizin: () => { if (yerel("kurmaIzniIste") !== true) tost("Ayar ekranı açılamadı."); },
  gbak: () => { yerel("guncellemeBak"); tost("Denetleniyor…"); setTimeout(() => { const g = $("#gdurum"); if (g) { g.textContent = yerel("guncellemeDurumu") || ""; tost(g.textContent || "Sonuç alınamadı."); } }, 5000); },
  hesapdetay: d => hesapSayfasi(d.id),
  ekstre: d => { ekstreSayfasi(d.id); $("#sayfa").scrollTop = 0; },
  ekstredaha: () => { const y = $("#sayfa").scrollTop; ekstreSayfasi(F.bid, F.ekac + 200); $("#sayfa").scrollTop = y; },
  ekstrecsv: d => tost(Y.dosyaKaydet("TatliCuzdan_" + sade(hesap(d.id).ad).replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 30) + "_ekstre_" + tarihDeger(Date.now()) + ".csv", "text/csv", ekstreCsv(d.id)) ? "İndirilenler klasörüne kaydedildi." : "Dosya kaydedilemedi."),
  aramacsv: () => { const l = S.sonTum || []; if (!l.length) return tost("İşlem yok."); tost(Y.dosyaKaydet("TatliCuzdan_bulunanlar_" + tarihDeger(Date.now()) + ".csv", "text/csv", csv(l)) ? l.length + " işlem İndirilenler klasörüne kaydedildi." : "Dosya kaydedilemedi."); },
  basladi: () => { D.ayar.basladi = true; kaydet(); ciz(); },
  onay: d => { const i = D.islemler.find(x => x.id === d.id); if (i) for (const x of D.islemler) if (x === i || (i.grup && x.grup === i.grup)) delete x.yeni; kaydet(); ciz(); },
  onayhepsi: () => { for (const i of D.islemler) delete i.yeni; kaydet(); ciz(); tost("Hepsi onaylandı."); },
  butceoner: () => { const o = butceOnerisi(); let n = 0; document.querySelectorAll("#sayfa input[data-b]").forEach(g => { if (!g.value.trim() && o[g.dataset.b]) { g.value = _kf.format(o[g.dataset.b]); n++; } });
    tost(n ? n + " boş alan son üç ayın ortalamasıyla dolduruldu. Değiştirip Kaydet'e dokun." : "Doldurulacak boş alan yok."); },
  katdetay: d => katSayfasi(d.id),
  hbirlestir: () => { const hid = $("#f_birles").value; if (!hid) return tost("Birleştirilecek hesabı seç.");
    const k = hesap(F.id), h = hesap(hid);
    if (!confirm(`"${k.ad}" hesabı "${h.ad}" ile birleştirilsin mi?\nİşlemleri "${h.ad}" hesabına taşınır ve "${k.ad}" silinir.`)) return;
    const n = hesapBirlestir(F.id, hid); ciz(); hesaplarSayfasi(); tost(`${n} işlem "${h.ad}" hesabına taşındı.`); },
  parmakac: () => { D.ayar.parmak = !D.ayar.parmak; kaydet(); kilitAyari(); },
  parmaksor: () => yerel("parmakIziSor"),
  asistandegis: () => { D.ayar.asistan = !asistanAcik(); kaydet(); kilitAyari(); },
  ekrangizli: () => { D.ayar.ekranGizli = !D.ayar.ekranGizli; yerel("ekranGizli", !!D.ayar.ekranGizli); kaydet(); kilitAyari(); ciz(); },
  kaynakac: d => { const k = D.ayar.kaynaklar = D.ayar.kaynaklar || {...VARSAYILAN_KAYNAK}; if (k[d.k]) delete k[d.k]; else k[d.k] = true; kaydet(); const y = $("#sayfa").scrollTop; otomatikSayfasi(); $("#sayfa").scrollTop = y; },
  kaynaksil: d => { const l = kaynakIslemleri(d.k); if (!l.length || !confirm(`${d.k} bankasından otomatik okunmuş ${l.length} işlem silinsin mi?\nElle girdiğin işlemlere dokunulmaz.`)) return;
    silVeSor(l, l.length + " işlem silindi.", () => { ciz(); if ($("#sayfa").hidden) return; const y = $("#sayfa").scrollTop; otomatikSayfasi(); $("#sayfa").scrollTop = y; }); },
  yer: d => yerSayfasi(d.v),
  formadon: () => { if (!_donus) return sayfaKapat(); donusAl(); if (F.tip === "plan") planFormuCiz(); else islemFormuCiz(); },
  plangecmis: d => planGecmisSayfasi(d.id), zamlar: () => zamSayfasi(),
  yerislem: d => { for (let x = _donus; x; x = x.ust) if (x.tip === "islem" && x.id === d.id) { _donus = x; return EYLEM.formadon(); } const i = D.islemler.find(x => x.id === d.id); if (i) islemFormu(i); },
  ciftler: () => ciftSayfasi(),
  ciftok: d => { (D.ciftDegil = D.ciftDegil || {})[ciftAnahtari({id: d.x}, {id: d.y})] = Date.now(); kaydet(); ciz(); if (ciftKayitlar().length) ciftSayfasi(); else sayfaKapat(); tost("Tamam, bu ikisi bir daha sorulmaz."); },
  ciftsil: d => { const i = D.islemler.find(x => x.id === d.id); if (!i) return; const l = i.grup ? D.islemler.filter(x => x.grup === i.grup) : [i];
    if (l.length > 1 && !confirm(`Bu, ${l.length} taksitli bir alışveriş. Bütün taksitleri silinsin mi?`)) return;
    const o = D.islemler.find(x => x.id === d.o), geri = o ? ciftBilgiAktar(i, o) : null; islemleriSil(l); ciz();
    tost("Kayıt silindi." + (geri ? " Bilgileri kalan kayda geçti." : ""), "Geri al", () => { if (geri) geri(); const n = silinenGeriAl(l.map(x => x.id)); ciz(); if (!$("#sayfa").hidden && $("#sayfa .cift")) ciftSayfasi(); tost(n ? (n === 1 ? "İşlem geri geldi." : n + " işlem geri geldi.") : "Geri alınamadı."); });
    if (ciftKayitlar().length) ciftSayfasi(); else sayfaKapat(); },
  silinenler: () => silinenSayfasi(), taksitler: () => taksitSayfasi(), alma: () => almaSayfasi(),
  almaekle: () => { const a = S.alma; islemFormu(null); F.tutar = a.tutar; F.hesap = a.hesap; F.taksit = hesap(a.hesap).tur === "kart" ? String(a.taksit) : "1"; islemFormuCiz(); },
  silgeri: d => { const x = D.silinen.find(y => y.i.id === d.id), yok = x && !D.hesaplar.some(h => h.id === x.i.hesap), l = x && x.i.grup ? D.silinen.filter(y => y.i.grup === x.i.grup && y.z === x.z).map(y => y.i.id) : [d.id], n = silinenGeriAl(l); ciz(); if (D.silinen.length) silinenSayfasi(); else sayfaKapat(); tost(n ? (n === 1 ? "İşlem geri geldi." : n + " taksit geri geldi.") + (yok ? ` Hesabı silinmiş, "${D.hesaplar[0].ad}" hesabına yazıldı.` : "") : "Geri alınamadı: hesabı artık yok."); },
  silbosalt: () => { if (!confirm("Son silinenler tamamen silinsin mi? Bundan sonra geri alınamaz.")) return; silinenTemizle(true); kaydet(); sayfaKapat(); ciz(); tost("Son silinenler boşaltıldı."); },
  abonelikler: () => abonelikSayfasi(),
  aboneyeni: () => { planFormu(null); Object.assign(F, {kat: "dijital", alt: "", abone: "1", ad: ""}); planFormuCiz(); },
  etiketler: () => etiketlerSayfasi(),
  etiketgit: d => { sayfaKapat(); S.fetiket = d.v; S.sekme = "islemler"; S.arama = ""; ciz(); window.scrollTo(0, 0); },
  etiketsuz: d => { S.fetiket = S.fetiket === d.v ? "" : d.v; ciz(); },
  etiketkapat: () => { S.fetiket = ""; ciz(); },
  gelismis: () => { S.gelismis = !S.gelismis; ciz(); },
  suztemizle: () => { Object.assign(S, {ft1: "", ft2: "", fmin: "", fmax: "", fetiket: "", fkat: "", fhesap: ""}); ciz(); },
  fetiket: d => { formOku(); const l = etiketCoz(F.etiket); F.etiket = (l.includes(d.v) ? l.filter(x => x !== d.v) : [...l, d.v]).join(", "); const y = $("#sayfa").scrollTop; islemFormuCiz(); $("#sayfa").scrollTop = y; },
  fisekle: () => { formOku(); yerel("fisSec", F.id); },
  denetim: () => denetimYap(),
  yaklasan: () => yaklasanAc(),
  faturakapat: () => { const p = D.planlar.find(x => x.id === S.gelenPlan); S.gelenFatura = null; S.gelenPlan = null; if (!p) return sayfaKapat();
    planOdeFormu(p); },
  faturaodendi: () => { const f = S.gelenFatura; S.gelenFatura = null; sayfaKapat(); if (f) tarayiciFisiAc(f, true); },
  faturabekle: () => { const f = S.gelenFatura; S.gelenFatura = null; if (!f) return sayfaKapat();
    const k = sade(f.firma || ""), once = k && D.islemler.filter(i => i.t === "gider" && i.kat && sade(i.isyeri || i.not || "") === k).sort((a, b) => b.zaman - a.zaman)[0];
    const r = tekOdemeEkle(f, once && once.kat, once && once.alt); sayfaKapat(); S.sekme = "planli"; S.ay = r.p.bas; ciz(); window.scrollTo(0, 0);
    tost(r.yeni ? "Bekleyen ödemelere eklendi. Ödeyince \"Ödendi\" de." : r.degisti ? "Bekleyen ödeme güncellendi: kalan " + para(r.p.tutar) + "." : "Bu fatura zaten bekleyen ödemelerde."); },
  denetimkopya: () => { const m = (S.denetim || []).map(x => (x.ok === true ? "✓ " : x.ok === false ? "✗ " : "• ") + x.ad + ": " + x.not).join("\n");
    const t = "Tatlı Cüzdan sistem denetimi\n" + m;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => tost("Rapor kopyalandı."), () => { const k = $("#drapor"); if (k) { k.hidden = false; k.value = t; k.select(); } tost("Metni seçip kopyala."); });
    else { const k = $("#drapor"); if (k) { k.hidden = false; k.value = t; k.select(); } } },
  fiscek: () => { formOku(); yerel("fisCek", F.id); },
  raporresim: d => { const k = d.k || S.ay; if (typeof Y.resimPaylas !== "function") return tost("Resim paylaşmak için uygulamanın 2.0 sürümü gerekir.");
    if (!(k.length === 4 ? yilIslemleri(k) : ayIslemleri(k)).length) return tost(k.length === 4 ? "Bu yılda işlem yok." : "Bu ayda işlem yok."); tost(Y.resimPaylas("TatliCuzdan_rapor_" + k, raporResmi(k)) ? "Paylaşım açılıyor…" : "Resim hazırlanamadı."); },
  tamyedek: () => { const n = Y.tamYedek("TatliCuzdan_tam_yedek_" + tarihDeger(Date.now()) + ".zip", JSON.stringify(D));
    if (n >= 0) { D.ayar.sonYedek = Date.now(); kaydet(); ciz(); } tost(n >= 0 ? `Tam yedek İndirilenler'e kaydedildi (${n} fiş fotoğrafıyla).` : "Yedek kaydedilemedi."); },
  fissil: () => { const i = F.asil; if (!i || !i.fis || !confirm("Fiş fotoğrafı kaldırılsın mı?")) return; formOku(); const fa = i.fis; delete i.fis; fisSilGuvenli(fa); kaydet(); ciz(); islemFormuCiz(); },
  fisbuyut: () => { const g = $("#sayfa img.fis"); if (g) g.classList.toggle("tam"); },
  harcamabildir: () => harcamaBildirSayfasi(), harcamasec: d => { D.ayar.harcamaBildir = d.k; if (d.k !== "kapali") yerel("bildirimIzni"); simdiKaydet(); harcamaBildirSayfasi(); ciz(); },
  haftalikac: () => { D.ayar.haftalik = !D.ayar.haftalik; if (D.ayar.haftalik) yerel("bildirimIzni"); simdiKaydet(); ciz(); tost(D.ayar.haftalik ? "Her pazartesi sabahı geçen haftanın özeti bildirim olarak gelir." : "Haftalık özet kapatıldı."); },
  otoyedek: () => { D.ayar.otoYedek = !D.ayar.otoYedek; yerel("otoYedekAyar", !!D.ayar.otoYedek); simdiKaydet(); ciz(); tost(D.ayar.otoYedek ? "Haftada bir, İndirilenler klasörüne kendiliğinden yedek alınacak." : "Otomatik yedek kapatıldı."); },
  hrenk: d => { formOku(); F.renk = d.r; const y = $("#sayfa").scrollTop; hesapFormuCiz(); $("#sayfa").scrollTop = y; },
  hizligider: () => islemFormu(null),
  fhizli: () => { const g = $("#f_hizli"), r = hizliCoz(g ? g.value : ""); if (!r) return tost("Bir tutar yaz, örn. 120 migros dün.");
    formOku(); F.t = r.t; F.tutar = String(r.tutar.toFixed(2)).replace(".", ","); F.not = r.not; F.tarih = r.tarih;
    if (r.kat) { F.kat = r.kat; F.alt = r.alt; } else if (!D.kategoriler.some(k => k.id === F.kat && k.tur === F.t)) { F.kat = ""; F.alt = ""; }
    islemFormuCiz(); tost(r.kat ? "Dolduruldu; kontrol edip Ekle'ye bas." : "Dolduruldu; kategoriyi seç, sonra Ekle."); },
  hizligelir: () => { islemFormu(null); F.t = "gelir"; F.kat = ""; islemFormuCiz(); },
  hizlitransfer: () => { islemFormu(null); F.t = "transfer"; F.kat = ""; if (F.hesap === F.hedef) F.hedef = (D.hesaplar.find(h => h.id !== F.hesap) || {}).id; islemFormuCiz(); },
  hbbilgi: () => { const hb = harcanabilir(S.ay); if (hb) tost(hb.kalan >= 0 ? `Ay sonuna ${hb.kalanGun} gün var; günde ${para(Math.floor(hb.gunluk))} harcarsan ${hb.kaynak === "butce" ? "bütçende" : "gelirinin içinde"} kalırsın.` : `Bu ay ${hb.kaynak === "butce" ? "bütçeni" : "gelirini"} ${para(-hb.kalan)} aşıyorsun${hb.bekleyen > 0.5 ? `; bunun içinde henüz ödenmemiş ${para(hb.bekleyen)} sabit ödeme de var` : ""}.`); },
  raporkapat: () => { D.ayar.raporGoruldu = ayKaydir(ayAnahtar(Date.now()), -1); kaydet(); ciz(); },
  raporgit: d => { D.ayar.raporGoruldu = d.k; kaydet(); S.ay = d.k; S.donem = "ay"; S.sekme = "analiz"; ciz(); window.scrollTo(0, 0); },
  bakiyeduzelt: d => { const h = hesap(d.id), b = hesapBakiye(d.id); F = {tip: "liste", bid: d.id};
    sayfaAc(baslik("Bakiyeyi düzelt") + `<div class="not" style="margin-top:0">${e(h.ad)} hesabında uygulamadaki bakiye <b>${para(b)}</b>. Gerçekte ne kadar var?</div>
      <input type="text" inputmode="decimal" id="f_gercek" class="tutargir" value="${_pf.format(b)}">
      <div class="not">Aradaki fark açılış bakiyesine eklenir; gelir-gider raporlarına girmez.</div>
      <div class="dugmeler"><button class="dugme ana" data-a="bakiyekaydet" style="flex:1">Düzelt</button></div>`); },
  bakiyekaydet: () => { const id = F.bid, h = hesap(id), b = hesapBakiye(id), ham = $("#f_gercek").value.trim(), eksi = /^[-−]/.test(ham), v = sayi(ham.replace(/^[-−+]/, ""));
    if (isNaN(v)) return tost("Sayı yaz."); const fark = (eksi ? -v : v) - b; if (Math.abs(fark) < 0.005) { hesapSayfasi(id); return tost("Bakiye zaten doğru."); }
    D.hesaplar.find(x => x.id === id).bas = Math.round(((+h.bas || 0) + fark) * 100) / 100; kaydet(); ciz(); hesapSayfasi(id);
    tost(`Bakiye ${para(eksi ? -v : v)} yapıldı (${fark > 0 ? "+" : "−"}${para(Math.abs(fark))}).`); },
  bolumac: d => { const g = D.ayar.gizli = D.ayar.gizli || {}; if (g[d.b]) delete g[d.b]; else g[d.b] = 1; kaydet(); ciz(); const y = $("#sayfa").scrollTop; gorunumSayfasi(); $("#sayfa").scrollTop = y; },
  fkaydetyeni: () => { formOku(); const t = F.t, h = F.hesap, tr = F.tarih; if (islemKaydet()) { islemFormu(null); Object.assign(F, {t, hesap: h, tarih: tr}); islemFormuCiz(); $("#f_tutar").focus(); } },
  planatla: d => { const p = D.planlar.find(x => x.id === d.id), ay = p && (d.k || planAyi(p, S.ay));
    if (!p || !confirm(p.tek ? `"${p.ad}" ödenmeyecek olarak işaretlensin mi? Sonra "Bu ayda geçerli olmayanlar"dan geri alabilirsin.` : `"${p.ad}" için ${ayAdi(ay)} ödemesi yok olarak işaretlensin mi?`)) return; (p.atla = p.atla || {})[ay] = 1; kaydet(); ciz(); tost("Atlandı.", "Geri al", () => { delete p.atla[ay]; kaydet(); ciz(); tost("Geri alındı."); }); },
  planfiyat: d => { const p = D.planlar.find(x => x.id === d.id); if (!p || !p.yeniTutar) return; if (confirm(`"${p.ad}" sabit ödemesi ${para(p.tutar)} yerine ${para(p.yeniTutar)} olarak güncellensin mi?\n(Vazgeç dersen eski tutar kalır ve bu uyarı kapanır.)`)) { (p.fiyatlar = p.fiyatlar || []).push({z: Date.now(), eski: p.tutar, yeni: p.yeniTutar}); p.tutar = p.yeniTutar; } delete p.yeniTutar; kaydet(); ciz(); },
  doviz: () => dovizSayfasi(),
  kurkaydet: () => { const y = {}; let hata = false; document.querySelectorAll("#sayfa input[data-kur]").forEach(g => { const v = g.value.trim(); if (!v) return; const n = sayi(v); if (!(n > 0)) hata = true; else y[g.dataset.kur] = n; });
    if (hata) return tost("Kur pozitif bir sayı olmalı (örn. 43,10).");
    D.ayar.kur = y; let n = 0; for (const i of dovizBekleyen()) if (dovizCevir(i)) n++;
    kaydet(); sayfaKapat(); ciz(); tost(n ? n + " dövizli işlem TL'ye çevrildi." : "Kurlar kaydedildi."); },
  toplukat: () => topluKatSayfasi(),
  topluuygula: () => { const yk = $("#t_kat").value, l = F.toplu || []; if (!F.secili && !confirm(`${l.length} giderin kategorisi "${kat(yk).ad}" olsun mu?`)) return;
    const geri = geriAlici(D.islemler.filter(i => l.includes(i.id)), ["kat", "alt", "yeni"]); S.secim = null;
    for (const id of l) { const i = D.islemler.find(x => x.id === id); if (i) { i.kat = yk; i.alt = ""; delete i.yeni; } }
    kaydet(); ciz(); tost(l.length + " işlem " + kat(yk).ad + " oldu.", "Geri al", geri); sayfaKapat(); },
  sifirdanbasla: () => { if (!confirm("Okunamayan kayıt dosyası bırakılıp sıfırdan başlansın mı? (Elindeki yedeği sonra yine geri yükleyebilirsin.)")) return; _bozuk = false; simdiKaydet(); ciz(); },
  kartode: d => { const kd = kartDurumu(hesap(d.id)), borc = kd.kesim ? kd.ekstre : Math.max(0, -kartBakiyeBugun(d.id)), kaynak = D.hesaplar.find(h => h.tur === "banka") || D.hesaplar.find(h => h.id !== d.id);
    if (!kaynak) return tost("Ödemenin çıkacağı başka bir hesap yok.");
    islemFormu(null); Object.assign(F, {t: "transfer", hesap: kaynak.id, hedef: d.id, tutar: _pf.format(borc), not: "Kart borcu ödemesi"}); islemFormuCiz(); },
  kurallar: () => kurallarSayfasi(),
  kuralsil: d => { const geri = durumAni(["kurallar"]); delete D.kurallar[d.id]; kaydet(); kurallarSayfasi(); aniTost("Kural silindi.", geri, kurallarSayfasi); },
  csvhepsi: () => { if (!D.islemler.length) return tost("İşlem yok."); tost(Y.dosyaKaydet("TatliCuzdan_tum_islemler_" + tarihDeger(Date.now()) + ".csv", "text/csv", csv(D.islemler)) ? D.islemler.length + " işlem İndirilenler klasörüne kaydedildi." : "Dosya kaydedilemedi."); },
  okunamayansil: () => { yerel("okunamayanSil"); otomatikSayfasi(); },
  fbolusac: () => { formOku(); F.bolus = !F.bolus; F.bol = false; islemFormuCiz(); if (F.bolus) { $("#sayfa").scrollTop = 99999; $("#f_boluskisi").focus(); } },
  fbolus: () => { formOku(); const ad = $("#f_boluskisi").value.trim(), pay = sayi($("#f_boluspay").value), i = F.asil; if (!tlMi(i)) return tost("Dövizli harcama bölüşülemez; önce Döviz kurları'ndan kur gir."); if (!ad) return tost("Kiminle bölüştüğünü yaz."); if (!(pay > 0)) return tost("Onun payını yaz.");
    const verilen = D.borclar.filter(b => b.islem === i.id).reduce((t, b) => t + b.tutar, 0); if (pay + verilen > i.tutar + 0.004) return tost("Paylar harcamadan fazla olamaz: " + para(i.tutar) + (verilen ? ", " + para(verilen) + " zaten bölüşüldü" : "") + ".");
    D.borclar.push({id: kimlik(), kisi: ad, yon: "verdim", tutar: pay, not: i.isyeri || i.not || kat(i.kat).ad, tarih: i.zaman, vade: 0, odemeler: [], islem: i.id}); F.bolus = false; kaydet(); ciz(); islemFormuCiz(); tost(ad + " için " + para(pay) + " alacak yazıldı."); },
  fbolac: () => { formOku(); F.bolus = false; F.bol = !F.bol; islemFormuCiz(); if (F.bol) { $("#sayfa").scrollTop = 99999; $("#f_boltutar").focus(); } },
  fbol: () => { const ayri = sayi($("#f_boltutar").value), yk = $("#f_bolkat").value, i = F.asil; formOku(); const top = sayi(F.tutar);
    if (!(ayri > 0)) return tost("Ayrılacak tutarı yaz."); if (!(ayri < top)) return tost("Ayrılan kısım toplamdan küçük olmalı: " + para(top));
    i.tutar = Math.round((top - ayri) * 100) / 100; delete i.yeni;
    D.islemler.push({...i, id: kimlik(), tutar: Math.round(ayri * 100) / 100, kat: yk, alt: "", anahtar: undefined, govde: undefined, kaynak: "elle", not: i.isyeri || i.not || "", bolundu: i.bolundu || i.id});
    kaydet(); donVeyaKapat(); ciz(); tost(`Bölündü: ${para(i.tutar)} ${kat(i.kat).ad}, ${para(ayri)} ${kat(yk).ad}.`); },
  fkopya: () => { formOku(); F.id = null; F.asil = null; F.tarih = tarihDeger(Date.now()); F.taksit = "1"; islemFormuCiz(); tost("Kopya açıldı: tarihi bugüne aldım, Ekle'ye dokun."); },
  tekrarekle: d => { const t = tekrarlayanlar(undefined, d.t === "gelir" ? "gelir" : "gider").find(x => x.anahtar === d.id); if (!t) return; planFormu(null);
    Object.assign(F, {t: t.t, abone: "0", ad: t.ad, tutar: String(t.tutar).replace(".", ","), kat: t.kat, alt: t.alt, hesap: D.hesaplar.some(h => h.id === t.hesap) ? t.hesap : F.hesap, gun: String(t.gun)});
    // Bu ayın ödemesi zaten kayıtlıysa plan gelecek aydan başlar; yoksa "gecikti" diye görünürdü.
    const buAy = ayAnahtar(Date.now()); if (ayIslemleri(buAy).some(i => sade((i.isyeri || i.not || "").trim()) === t.anahtar)) F.bas = ayKaydir(buAy, 1);
    planFormuCiz(); },
  tekrargizle: d => { (D.ayar.tekrarGizle = D.ayar.tekrarGizle || {})[d.id] = 1; kaydet(); ciz(); },
  apkkur: () => { simdiKaydet(); if (!yerel("apkKur")) tost("Kurulum açılamadı. İndirilenler klasöründeki TatliCuzdan-guncelleme dosyasına dokun."); },
  otogizle: () => { D.ayar.otoGizle = true; kaydet(); ciz(); },
  otomatik: () => otomatikSayfasi(), bildirimayar: () => yerel("bildirimAyarAc"), uygayar: () => yerel("uygulamaAyarAc"),
  temasec: d => { D.ayar.tema = d.t; kaydet(); ciz(); gorunumSayfasi(); },
  vurgusec: d => { D.ayar.vurgu = d.v; kaydet(); ciz(); gorunumSayfasi(); },
  katduzenle: d => kategoriFormu(D.kategoriler.find(k => k.id === d.id)),
  katkaydet: () => { kategoriFormuOku(); if (!F.ad.trim()) return tost("Ad yaz.");
    const v = {ad: F.ad.trim(), ikon: F.ikon || "i:etiket", renk: F.renk, alt: F.altlar}; let id = F.id;
    if (id) Object.assign(D.kategoriler.find(k => k.id === id), v); else { id = kimlik(); D.kategoriler.push({id, tur: F.tur, ...v}); }
    kaydet(); ciz();
    if (_donus) { donusAl(); if (F.t === v.tur || !F.id) { F.kat = id; F.alt = ""; } islemFormuCiz(); } else kategorilerSayfasi(); },
  butceler: butcelerSayfasi,
  butceartir: () => { const y = sayi(String($("#b_yuzde").value).replace("%", "")); if (!(y > 0 && y <= 300)) return tost("Yüzde olarak 1 ile 300 arası yaz."); let n = 0;
    document.querySelectorAll("#sayfa input[data-b]").forEach(g => { const v = sayi(g.value); if (v > 0) { g.value = _kf.format(Math.round(v * (1 + y / 100) / 10) * 10); n++; } }); tost(n + " sınır artırıldı. Beğenirsen Kaydet'e dokun."); },
  butcekaydet: () => { const y = {}; let hata = false;
    document.querySelectorAll("#sayfa [data-b]").forEach(i => { const h = i.value.trim(); if (!h) return; const n = sayi(h); if (n > 0) y[i.dataset.b] = n; else hata = true; });
    if (hata) return tost("Bütçe tutarları sayı olmalı."); D.butceler = y; const dv = $("#f_devret"); if (dv) D.ayar.butceDevret = dv.checked; kaydet(); sayfaKapat(); ciz(); tost("Bütçeler kaydedildi."); },
  smsizin: () => Y.izinIste(), smstara: () => smsTara(false),
  pano: () => { const m = Y.panoOku(); if (!m || !m.trim()) return tost("Pano boş. Önce banka SMS'ini kopyala."); metinEkle(m); },
  csv: () => { const il = ayIslemleri(S.ay); if (!il.length) return tost("Bu ayda işlem yok.");
    tost(Y.dosyaKaydet("TatliCuzdan_" + S.ay + ".csv", "text/csv", csv(il)) ? "İndirilenler klasörüne kaydedildi." : "Dosya kaydedilemedi."); },
  yedek: () => { const oldu = Y.dosyaKaydet("TatliCuzdan_yedek_" + tarihDeger(Date.now()) + ".json", "application/json", JSON.stringify(D));
    if (oldu) { D.ayar.sonYedek = Date.now(); kaydet(); ciz(); } tost(oldu ? "Yedek İndirilenler klasörüne kaydedildi." : "Yedek kaydedilemedi."); },
  sifreliyedek: () => sayfaAc(baslik("Şifreli yedek") + `<label>Şifre</label><input type="password" id="f_s1" autocomplete="off"><label>Şifre (tekrar)</label><input type="password" id="f_s2" autocomplete="off">
    <div class="not">En az 6 karakter. Şifre hiçbir yerde saklanmaz: unutursan bu yedek açılamaz. Yedekte bütün işlemlerin, hesapların ve ayarların var (fiş fotoğrafları yok).</div>
    <div class="dugmeler"><button class="dugme ana" data-a="sifreliyedekal" style="flex:1">Şifrele ve kaydet</button></div>`),
  sifreliyedekal: async () => { const a = $("#f_s1").value, b = $("#f_s2").value;
    if (a.length < 6) return tost("Şifre en az 6 karakter olsun."); if (a !== b) return tost("İki şifre aynı değil.");
    try { const z = await yedekSifrele(JSON.stringify(D), a);
      const oldu = Y.dosyaKaydet("TatliCuzdan_sifreli_yedek_" + tarihDeger(Date.now()) + ".json", "application/json", z);
      if (oldu) { D.ayar.sonYedek = Date.now(); kaydet(); sayfaKapat(); ciz(); } tost(oldu ? "Şifreli yedek İndirilenler klasörüne kaydedildi." : "Yedek kaydedilemedi.");
    } catch (x) { tost("Şifrelenemedi: " + (x && x.message || x)); } },
  yedekac: async () => { const z = S.sifreliZarf, s = $("#f_ysifre").value; if (!z) return;
    let metin; try { metin = await yedekCoz(z, s); } catch (x) { return tost("Şifre yanlış ya da dosya bozuk."); }
    S.sifreliZarf = null; sayfaKapat(); window.dosyaGeldi(metin); },
  yedekertele: () => { D.ayar.yedekErtele = Date.now() + 7 * 86400000; kaydet(); ciz(); },
  geriyukle: () => Y.dosyaSec(),
};
document.addEventListener("click", ev => {
  if (ev.target.id === "perde") return vazgec();
  if (ev.target.id === "ekle") return islemFormu(null);
  const el = ev.target.closest("[data-a]");
  if (el && EYLEM[el.dataset.a]) { ev.preventDefault(); EYLEM[el.dataset.a](el.dataset); }
});
// İşlemi basılı tutma: çoklu seçimi başlatır.
const _basili = {z: 0, oldu: false};
document.addEventListener("pointerdown", ev => {
  _basili.oldu = false; clearTimeout(_basili.z); const s = S.sekme === "islemler" && ev.target.closest("#liste .satir[data-id]"); if (!s) return;
  const x0 = ev.clientX, y0 = ev.clientY, son = ["pointerup", "pointercancel", "scroll"], iptal = () => { clearTimeout(_basili.z); document.removeEventListener("pointermove", hareket); for (const a of son) document.removeEventListener(a, iptal); };
  const hareket = e2 => { if (Math.hypot(e2.clientX - x0, e2.clientY - y0) > 12) iptal(); };
  document.addEventListener("pointermove", hareket); for (const a of son) document.addEventListener(a, iptal);
  _basili.z = setTimeout(() => { iptal(); _basili.oldu = true; try { navigator.vibrate && navigator.vibrate(25); } catch (x) {} S.secim = S.secim || new Set(); S.secim.add(s.dataset.id); secimTazele(); }, 450);
});
document.addEventListener("keydown", ev => { if (ev.key === "Enter" && ev.target.id === "f_hizli") { ev.preventDefault(); EYLEM.fhizli(); } });
document.addEventListener("input", ev => { if (/^h_(tutar|taksit|hesap)$/.test(ev.target.id) && S.alma) { S.alma[ev.target.id.slice(2)] = ev.target.value; almaYaz(ev.target.id === "h_hesap"); } if (ev.target.id === "ara") { S.arama = ev.target.value; $("#liste").innerHTML = islemListesi(); } });
document.addEventListener("change", ev => {
  if (ev.target.dataset.degis === "suz") { S.fkat = $("#s_kat").value; S.fhesap = $("#s_hesap").value;
    for (const [a, id] of [["ft1", "#s_t1"], ["ft2", "#s_t2"], ["fmin", "#s_min"], ["fmax", "#s_max"]]) { const g = $(id); if (g) S[a] = g.value.trim(); }
    const y = window.scrollY; ciz(); window.scrollTo(0, y); }
  if (ev.target.dataset.degis === "pkat") { formOku(); F.alt = ""; if (!F.id) F.abone = F.kat === "dijital" ? "1" : "0"; planFormuCiz(); }
  if (ev.target.dataset.degis === "pher") { formOku(); const y = $("#sayfa").scrollTop; planFormuCiz(); $("#sayfa").scrollTop = y; }
  if (ev.target.dataset.degis === "htur") { formOku(); const h = F.id ? D.hesaplar.find(x => x.id === F.id) : null; const f = F; hesapFormu(h); Object.assign(F, f); hesapFormuCiz(); }
  if (F && F.tip === "islem" && !F.id && F.t === "gider" && ev.target.id === "f_hesap") { formOku(); islemFormuCiz(); }
  // Transferde iki uç aynı hesap olamaz: biri değişince öteki başka bir hesaba kayar.
  if (F && F.tip === "islem" && F.t === "transfer" && (ev.target.id === "f_hesap" || ev.target.id === "f_hedef")) {
    formOku();
    if (F.hesap === F.hedef) {
      const baska = (D.hesaplar.find(h => h.id !== F.hesap) || {}).id;
      if (baska) { if (ev.target.id === "f_hesap") F.hedef = baska; else F.hesap = baska; islemFormuCiz(); }
    }
  }
});

// ================================================================ arayüz 49: yeni sayfalar
/** Sürüm sürüm yenilikler: [başlık, açıklama]. Güncellemeden sonra özet ekranında bir kez haber verilir; Daha → Yenilikler'de hep durur. */
const YENILIK = {59: [
  ["Düzeltmeler", "Aynı sabaha iki önemli gün denk gelirse bildirimde ikisinin de adı yazar. Yanlış yedek yüklersen önemli günlerin ve garantilerin de geri alınır."]
], 58: [
  ["Bu ay seni ne bekliyor", "Sabit ödemeler, kart, taksit, borç vadesi, garanti ve iade bitişi, doğum günü gibi önemli günlerin gün sırasıyla tek ekranda. Daha'da; ayın ilk günlerinde özet ekranında. Önemli günler bir gün önce sabah bildirimiyle de gelir."],
  ["İki yıl yan yana", "Yıl özetinde gelir, gider ve kalan para geçen yılla yan yana; en çok neyin arttığı ve azaldığı da yazar."],
  ["Düzeltmeler", "Vade günü artık “geçti” demiyor. Aylık harçlık kısa aydan sonra eski gününe dönüyor. Yedekten dönünce yeni tutarlar hemen geçerli oluyor."]
], 57: [
  ["Garanti belgen kaybolmaz", "Harcamayı silsen de fişinin fotoğrafı garanti kaydında kalır."],
  ["Sabit ödemelerde düzeltme", "Bugün değiştirdiğin tutar geçmiş ayın borcunu değiştirmez; ileriki ay için yazdığın tutar da kaybolmaz."]
], 56: [
  ["Garanti için bildirim", "Garantinin bitmesine 30 gün, iadeye 3 gün kala sabah haber verir. Uygulamanın 2.7 sürümüyle gelir."],
], 55: [
  ["Garanti ve iade", "Aldığın ürünün garanti ve iade süresini yaz, belgesinin fotoğrafını ekle; bitmeden haber verir. Daha'da ya da bir harcamanın içinde."],
  ["Almak istediklerim", "Canın çekeni hemen alma, yaz. Süresi dolunca hâlâ istiyor musun diye sorar; vazgeçtiklerinle ne kadar para kaldığını gösterir."],
  ["Harcamadığın günler", "İşlemler'de Takvim'i aç: bu ay kaç gün hiç harcamadığın yazıyor."]
], 54: [
  ["Tutarlar kesilmiyor", "Büyük tutarlar artık “92.4…” diye yarım görünmüyor; dar ekranda ve büyük yazıda da tamamı okunur."],
  ["Yazdığın kaybolmuyor", "İşlem eklerken ekran yanlışlıkla kapanırsa “Geri dön” ile kaldığın yerden sürer. Kategori seçince form başa atlamıyor."],
  ["Daha ekranı toparlandı", "Ödemeler ve borçlar, raporlar, birikim ayrı başlıklarda; açıklamalar yarım kalmıyor."]
], 53: [
  ["Tablette iki sütun", "Özet, Sabitler, Analiz ve Daha geniş ekranda yan yana iki sütun oldu; daha az kaydırırsın."]
], 52: [
  ["Yeni yıl hazırlığı", "Kira, aidat, maaş gibi sabitlerin yeni tutarını şimdiden yaz; ayı gelince kendiliğinden geçer, eski tutar geçmişte kalır. Sabitler ekranında: Yeni tutarlar."],
  ["Yıla bakış", "Daha'da: yeni yılın belli yükü ay ay, hangi kredi ve taksit ne zaman bitiyor."],
  ["Geçen aydan kalan", "Ay değişince ödenmemiş sabit ödeme artık kaybolmuyor; ödeyene ya da atlayana kadar özet ekranında durur."],
  ["Seyrek ödemeler", "Sabit ödeme artık yılda bir, 6, 4, 3 ya da 2 ayda bir de olabilir: sigorta, vergi, yıllık abonelik. Ayda ne kadar ayırman gerektiğini de yazar."],
  ["İki yıl yan yana", "Yıl özetinde aylar ve kalemler geçen yılla birlikte; yılın tablosu Excel'e aktarılır."],
  ["Bütçeleri artır", "Bütün bütçe sınırlarını tek seferde yüzdeyle yükselt."],
  ["Düzeltmeler", "Yıllık ortalamada gelecek ayların taksitleri artık sayılmıyor; ay başında bir iki gün geç ödenen kira doğru aya yazılıyor."]
], 51: [
  ["Zam Takibi", "Hangi abonelik ve fatura ne kadar arttı, geçen yıl bu ay ne ödemiştin. Kalıcı artış olunca ertesi sabah haber verir; Ayarlar'dan kapatılır. Haber için 2.6 sürümü gerekir."],
  ["Ortak harcama", "Tatilde ya da evde kim ne ödedi; en az ödemeyle hesaplaşın."],
  ["Kumbara", "Tarihi olan hedefte bu ay ne kadar ayırman gerektiğini gösterir."],
  ["Ay kapanışı", "Geçen yılın aynı ayıyla karşılaştırır, resim olarak paylaşılır."]
], 50: [
  ["Yıl özeti", "Daha'da: yılın geliri, gideri, en çok harcanan ay, gün, yer ve kalemler. Ocak ayında geçen yılın özeti ana ekranda da çıkar."]
], 49: [
  ["Kumbara", "Birikim hedeflerinde her ekleme ve çekme ayrı ayrı yazılıyor. Bu ay ne kadar eklediğini, bu hızla hedefe hangi ay varacağını görürsün; yanlış eklemeyi geri alabilirsin."],
  ["Para nereye gitti?", "Analiz ekranında ve Daha'da: ayın giderleri kategori kategori, önceki üç ayın ortalamasıyla yan yana. Hangi kalem arttı, hangisi azaldı, tek bakışta."],
  ["Ay kapanışı", "Ay bitince tek sayfalık özet: gelir, gider, bütçe sonucu, ödenmeyen sabitler, en çok artan kalemler. Yazı olarak kopyalayıp gönderebilirsin."],
  ["Harçlık defteri", "Çocuğa verdiğin harçlık, onun harcadıkları ve cebinde kalan. Harçlık günü gelince özet ekranı hatırlatır."],
  ["Bütün borçlarım", "Kredi, kart taksitleri, kart borcu ve kişilere borç tek yerde; takvimli olanların hangi ay bittiği ve \"ayda şu kadar ödersem ne zaman biter\" hesabı."],
  ["Excel'den içe aktarma", "Eski defterini ya da bankadan indirdiğin tabloyu (CSV) içeri al. Sütunları kendisi eşler, önce önizleme gösterir, zaten kayıtlı olanları atlar; beğenmezsen tek dokunuşla geri alırsın."],
  ["Kayıtlı aramalar", "Sık yaptığın aramayı (örn. \"market, son 3 ay\") kaydet; İşlemler ekranında tek dokunuşla aç."],
  ["Toplu düzenleme", "Birden çok işlemi seçip hesabını değiştirebilir, etiketini kaldırabilirsin. Kategoriler artık birleştirilebiliyor."],
  ["Ek not", "İşleme açıklamadan ayrı bir not yazabilirsin (garanti süresi, fatura no). Aramada da bulunur."],
  ["Olağan dışı harcama uyarısı", "Bir yerde her zamankinden çok fazla harcama görünürse özet ekranı haber verir."],
  ["Sabit gelirler", "Maaş gibi her ay gelen paralar geçmişten bulunup önerilir; \"Ödendi\" yerine \"Geldi\" denir."],
  ["Geri al", "Sabit ödeme, borç kaydı, hedef, hesap, kural ve kategori silince de \"Geri al\" çıkıyor. Yedekten geri yükleme de geri alınabiliyor ve önceki kayıtların dosyası İndirilenler'e bırakılıyor."],
  ["Düzeltilen hatalar", "30 günlük tahminde kartın sıradaki ekstresi de sayılıyor. Bozuk ya da elle değiştirilmiş yedek artık ekranı kilitlemiyor. Üst üste yanlış şifrede bekleme süresi geldi."],
]};
function yenilikSeridi() {
  if (!(D.ayar.gorulenArayuz < ARAYUZ_SURUM) || !YENILIK[ARAYUZ_SURUM]) return "";
  return `<div class="serit" data-a="yenilikler">${svg("yildiz")}<span><b>Yenilikler var</b> · ${e(YENILIK[ARAYUZ_SURUM].slice(0, 3).map(x => x[0]).join(", "))}…</span><button class="dugme kucuk" data-a="yenilikkapat">Kapat</button></div>`;
}
function yenilikSayfasi() {
  F = {tip: "liste"}; if (D.ayar.gorulenArayuz !== ARAYUZ_SURUM) { D.ayar.gorulenArayuz = ARAYUZ_SURUM; kaydet(); ciz(); }
  sayfaAc(baslik("Yenilikler") + Object.keys(YENILIK).sort((a, b) => b - a).map(sr => `<div class="not" style="margin-top:0">Arayüz ${sr}</div>` + YENILIK[sr].map(x => `<div style="padding:9px 0;border-bottom:1px solid var(--cizgi)"><b>${e(x[0])}</b><div class="solgun" style="font-size:13.5px;line-height:1.45;margin-top:3px">${e(x[1])}</div></div>`).join("")).join("")
    + '<div class="dugmeler"><button class="dugme ana" data-a="kapat" style="flex:1">Tamam</button></div>');
}
/** "Geri al" düğmeli bildirim: geri() eski durumu koyar, sonra() açık sayfayı yeniler. */
function aniTost(m, geri, sonra) { tost(m, "Geri al", () => { geri(); ciz(); if (sonra && !$("#sayfa").hidden) sonra(); tost("Geri alındı."); }); }
const dosyaYaz = (ad, icerik, n) => tost(Y.dosyaKaydet(ad + "_" + tarihDeger(Date.now()) + ".csv", "text/csv", icerik) ? (n != null ? n + " satır " : "") + "İndirilenler klasörüne kaydedildi." : "Dosya kaydedilemedi.");
function katSayilari() { const m = {}; for (const i of D.islemler) if (i.kat) m[i.kat] = (m[i.kat] || 0) + 1; return m; }
const farkYazi = (f, ters) => Math.abs(f) < 0.5 ? '<span class="solgun">aynı</span>' : `<span class="${(f > 0) === !ters ? "gider" : "gelir"}">${f > 0 ? "▲ +" : "▼ −"}${kisa(Math.abs(f))}</span>`;

// ---- para nereye gitti ----
function nereyeKarti() {
  const g = nereyeGitti(S.ay); if (!g.l.length) return "";
  const t = g.toplam, sat = x => `${e(kat(x.id).ad)} ${x.fark > 0 ? "+" : "−"}${kisa(Math.abs(x.fark))}`;
  return `<h2>Para nereye gitti? <a data-a="nereye">Tümü</a></h2><div class="kart" data-a="nereye"><div style="display:flex;justify-content:space-between;font-size:14px"><span class="solgun">${g.guncel ? "Ayın " + g.gun + ". gününe kadar" : ayAdi(S.ay)}</span><b>${para(t.bu)}</b></div>
    ${t.ort != null ? `<div style="display:flex;justify-content:space-between;font-size:14px;margin-top:6px"><span class="solgun">Önceki ${g.aySay} ayın ortalaması</span><span>${para(t.ort)} · ${farkYazi(t.fark)}</span></div>` : '<div class="not" style="margin-top:6px">Karşılaştırmak için önceki aylarda kayıt yok.</div>'}
    ${g.artan.length ? `<div class="not" style="margin-top:8px">Artan: <b class="gider">${g.artan.map(sat).join(", ")}</b></div>` : ""}${g.azalan.length ? `<div class="not" style="margin-top:${g.artan.length ? 2 : 8}px">Azalan: <b class="gelir">${g.azalan.map(sat).join(", ")}</b></div>` : ""}</div>`;
}
function nereyeSayfasi() {
  F = {tip: "liste"}; const g = nereyeGitti(S.ay), t = g.toplam, en = Math.max(1, ...g.l.map(x => Math.max(x.bu, x.ort || 0)));
  if (!g.l.length) return sayfaAc(baslik("Para nereye gitti?") + bos("pasta", ayAdi(S.ay) + " ayında ve önceki üç ayda gider yok."));
  sayfaAc(baslik("Para nereye gitti?") + `<div class="${t.ort != null ? "uclu" : ""}"><div class="kutu"><small>${ayAdi(S.ay)}</small><b class="gider">${kisa(t.bu)}</b></div>${t.ort != null ? `<div class="kutu"><small>${g.aySay} ay ortalaması</small><b>${kisa(t.ort)}</b></div><div class="kutu"><small>Fark</small><b class="${t.fark > 0.5 ? "gider" : t.fark < -0.5 ? "gelir" : ""}">${t.fark > 0 ? "+" : t.fark < 0 ? "−" : ""}${kisa(Math.abs(t.fark))}</b></div>` : ""}</div>
    <div class="not">${t.ort == null ? "Karşılaştırmak için önceki aylarda kayıt yok; şimdilik yalnız bu ay görünüyor." : g.guncel ? `Ay bitmediği için önceki aylar da ayın ${g.gun}. gününe kadar sayıldı; böylece karşılaştırma adil olur.` : `Ortalama, ${ayAdi(S.ay)} öncesindeki gider yazılmış ${g.aySay} ayın ortalamasıdır.`}</div>
    <div class="kart liste" style="margin-top:10px">${g.l.map(x => `<div class="satir" data-a="katdetay" data-id="${e(x.id)}">${ki(kat(x.id))}<div class="orta"><b>${e(kat(x.id).ad)}</b>
      <div class="cubuk"><i style="width:${x.bu / en * 100}%;background:${katRenk(x.id)}"></i></div>${x.ort != null ? `<div class="cubuk" style="margin-top:3px;height:4px"><i style="width:${x.ort / en * 100}%;background:var(--solgun);opacity:.55"></i></div>` : ""}</div>
      <div class="sag">${para(x.bu)}<small>${x.ort == null ? "" : x.ort < 0.005 ? '<span class="gider">yeni</span>' : farkYazi(x.fark)}</small></div></div>`).join("")}</div>
    <div class="not">Renkli çubuk bu ay, altındaki ince gri çubuk ortalama. Satıra dokununca kategorinin ayrıntısı açılır.</div>
    <div class="dugmeler"><button class="dugme" data-a="nereyecsv" style="flex:1">Excel'e aktar</button><button class="dugme" data-a="kapanis" data-k="${S.ay}" style="flex:1">Ay kapanışı</button></div>`);
}
function olaganSayfasi() {
  F = {tip: "liste"}; const l = olaganDisi(S.ay);
  if (!l.length) { sayfaKapat(); return ciz(); }
  sayfaAc(baslik("Olağan dışı harcamalar") + `<div class="not" style="margin-top:0">Her zamankinden çok yüksek görünenler. Yanlış okunmuş ya da iki kez çekilmiş olabilir; doğruysa "Doğru" de, bir daha sorulmaz.</div>` + l.map(x => `<div class="kart" style="margin-top:10px"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div><b>${e(x.i.isyeri || x.i.not || kat(x.i.kat).ad)}</b><div class="solgun" style="font-size:13px">${gunYazi(x.i.zaman)} · ${e(kat(x.i.kat).ad)} · ${e(hesap(x.i.hesap).ad)}</div></div><b class="gider">${para(x.i.tutar)}</b></div>
      <div class="not" style="margin-top:6px">${x.tip === "yer" ? "Burada genelde" : "Bu kategoride genelde"} ${para(x.orta)} civarı harcıyorsun; bu ${String(Math.round(x.kac * 10) / 10).replace(".", ",")} katı.</div>
      <div class="dugmeler" style="margin-top:8px"><button class="dugme kucuk ana" data-a="olagantamam" data-id="${e(x.i.id)}">Doğru</button><button class="dugme kucuk" data-a="duzenle" data-id="${e(x.i.id)}">İşlemi aç</button></div></div>`).join(""));
}

// ---- ay kapanışı ----
function kapanisSayfasi(k) {
  const bu = ayAnahtar(Date.now()); k = k || (new Date().getDate() <= 10 && ayKapanisi(ayKaydir(S.ay, -1)) && S.ay === bu ? ayKaydir(bu, -1) : S.ay);
  const r = ayKapanisi(k); F = {tip: "liste", kapanis: k};
  const gez = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><button class="dugme kucuk" data-a="kapanis" data-k="${ayKaydir(k, -1)}">‹ ${AYLAR[+ayKaydir(k, -1).slice(5) - 1]}</button><b>${ayAdi(k)}</b>${k < bu ? `<button class="dugme kucuk" data-a="kapanis" data-k="${ayKaydir(k, 1)}">${AYLAR[+ayKaydir(k, 1).slice(5) - 1]} ›</button>` : '<span style="width:64px"></span>'}</div>`;
  if (!r) return sayfaAc(baslik("Ay kapanışı") + gez + bos("evrak", ayAdi(k) + " ayında işlem yok."));
  const kutu = (a, b, c) => `<div class="kutu"><small>${a}</small><b class="${c || ""}">${b}</b></div>`, t = r.ng.toplam;
  const sat = (sol, sag, alt) => `<div class="satir"><div class="orta"><b>${sol}</b>${alt ? `<small style="white-space:normal">${alt}</small>` : ""}</div><div class="sag">${sag}</div></div>`;
  sayfaAc(baslik("Ay kapanışı") + gez + `<div class="uclu">${kutu("Gelir", kisa(r.o.gelir), "gelir")}${kutu("Gider", kisa(r.o.gider), "gider")}${kutu("Net", (r.o.net < 0 ? "−" : "+") + kisa(Math.abs(r.o.net)), r.o.net < 0 ? "gider" : "gelir")}</div>
    <div class="not">${r.guncel ? "Ay henüz bitmedi; rakamlar bugüne kadarki durum. " : ""}${r.tasarruf != null ? (r.o.net >= 0 ? `Gelirinin <b style="color:var(--yazi)">%${r.tasarruf}</b>'i elinde kaldı. ` : `Gelirinden <b class="gider">${kisa(-r.o.net)}</b> fazla harcandı. `) : ""}${r.adet} gider, günde ortalama ${kisa(r.gunluk)}.</div>
    ${t.ort != null ? `<h2>Önceki ${r.ng.aySay} ayın ortalamasına göre</h2><div class="kart liste">${sat("Toplam gider", farkYazi(t.fark), "Ortalama " + para(t.ort) + (r.guncel ? " (ayın aynı gününe kadar)" : ""))}${r.ng.artan.map(x => sat(e(kat(x.id).ad), farkYazi(x.fark), para(x.bu) + " · ortalama " + para(x.ort))).join("")}${r.ng.azalan.map(x => sat(e(kat(x.id).ad), farkYazi(x.fark), para(x.bu) + " · ortalama " + para(x.ort))).join("")}</div>` : ""}
    ${r.gecenYil > 0 ? `<h2>Geçen yıl bu ay</h2><div class="kart liste">${sat("Toplam gider", farkYazi(r.o.gider - r.gecenYil), ayAdi(ayKaydir(k, -12)) + (r.guncel ? " aynı güne kadar " : " ") + para(r.gecenYil))}</div>` : ""}
    ${r.zam.length ? `<h2>Bu ay artanlar</h2><div class="kart liste">${r.zam.map(z => sat(e(z.s.ad), `<span class="gider">+${kisa(z.fark)}</span>`, kisa(z.eski) + " → " + kisa(z.yeni) + (z.deg ? ", geçen yılın aynı ayına göre" : ""))).join("")}</div>` : ""}
    ${r.butce.length ? `<h2>Bütçe sonucu</h2><div class="kart liste">${r.butce.map(b => sat(b.id === "_toplam" ? "Toplam bütçe" : e(kat(b.id).ad), b.kalan < -0.004 ? `<span class="gider">${kisa(-b.kalan)} aşıldı</span>` : `<span class="gelir">${kisa(b.kalan)} kaldı</span>`, kisa(b.harcanan) + " / " + kisa(b.limit))).join("")}</div>` : ""}
    ${r.odenmeyen.length ? `<h2>Ödenmeyen sabitler <span>${r.odenmeyen.length}</span></h2><div class="kart liste">${r.odenmeyen.map(x => sat(e(x.ad), para(x.tutar))).join("")}</div><div class="not">Ödediysen Sabitler ekranında "Ödendi" de; yoksa gelecek aya borç olarak kalır.</div>` : r.odenen ? `<div class="not">Bu ayın ${r.odenen} sabit ödemesinin hepsi ödendi.</div>` : ""}
    <h2>Öne çıkanlar</h2><div class="kart liste">${r.enBuyuk ? sat("En büyük harcama", para(r.enBuyuk.tutar), e(r.enBuyuk.isyeri || r.enBuyuk.not || kat(r.enBuyuk.kat).ad) + " · " + gunYazi(r.enBuyuk.zaman)) : ""}${r.yer.map(y => sat(e(y.ad), para(y.tutar), y.adet + " alışveriş")).join("")}${r.hedef ? sat(r.hedef > 0 ? "Kumbaraya eklenen" : "Kumbaradan alınan", para(Math.abs(r.hedef))) : ""}</div>
    <div class="dugmeler"><button class="dugme ana" data-a="kapaniskopya" style="flex:1">Yazıyı kopyala</button><button class="dugme" data-a="kapanisnereye" style="flex:1">Kalem kalem gör</button>${typeof Y.resimPaylas === "function" ? `<button class="dugme" data-a="raporresim" data-k="${k}" style="flex:1">${svg("paylas")}Resim olarak paylaş</button>` : ""}</div>`);
}

// ---- yıl özeti ----
function yilOzetSayfasi(y) {
  const bu = new Date().getFullYear(); y = +y || (new Date().getMonth() === 0 && yilOzeti(bu - 1) ? bu - 1 : bu); const r = yilOzeti(y), kk = yillikKarsilastir(y), aa = r ? yilAyAy(y) : []; F = {tip: "liste", yilozet: y};
  const gez = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><button class="dugme kucuk" data-a="yilozet" data-k="${y - 1}">‹ ${y - 1}</button><b>${y}</b>${y < bu ? `<button class="dugme kucuk" data-a="yilozet" data-k="${y + 1}">${y + 1} ›</button>` : "<span style=\"width:64px\"></span>"}</div>`;
  if (!r) return sayfaAc(baslik("Yıl özeti") + gez + bos("evrak", y + " yılında işlem yok."));
  const kutu = (a, b, c) => `<div class="kutu"><small>${a}</small><b class="${c || ""}">${b}</b></div>`, sat = (sol, sag, alt) => `<div class="satir"><div class="orta"><b>${sol}</b>${alt ? `<small style="white-space:normal">${alt}</small>` : ""}</div><div class="sag">${sag}</div></div>`, ayi = k => AYLAR[+k.slice(5) - 1];
  sayfaAc(baslik("Yıl özeti") + gez + `<div class="uclu">${kutu("Gelir", kisa(r.gelir), "gelir")}${kutu("Gider", kisa(r.gider), "gider")}${kutu("Net", (r.net < 0 ? "−" : "+") + kisa(Math.abs(r.net)), r.net < 0 ? "gider" : "gelir")}</div>
    <div class="not">${r.guncel ? "Yıl henüz bitmedi; rakamlar bugüne kadarki durum. " : ""}${r.eksik ? `Kayıtların ${ayi(r.ilkAy)} ayından başlıyor, öncesi bu özette yok. ` : ""}${r.adet} harcama, günde ortalama ${para(Math.round(r.gunluk))}.${r.tasarruf != null && r.net >= 0 ? ` Gelirinin %${r.tasarruf} kadarı elinde kaldı.` : ""}${r.fark != null ? ` Gider ${y - 1} yılının ${r.guncel ? "aynı dönemine" : "tamamına"} göre ${r.fark ? `<b class="${r.fark > 0 ? "gider" : "gelir"}">%${Math.abs(r.fark)} ${r.fark > 0 ? "fazla" : "az"}</b>` : "<b>hemen hemen aynı</b>"}.` : ""}</div>
    ${yilKarsiKutusu(y)}
    ${r.kat.length ? `<h2>Nereye gitti</h2><div class="kart liste">${r.kat.map(x => { const c = kk.varOnceki && kk.kat[x.id]; return sat(e(kat(x.id).ad), para(x.tutar), "Giderin yüzde " + x.oran + " kadarı" + (c ? c.onceki > 0 ? ` · ${y - 1}: ${kisa(c.onceki)}${c.degisim ? ` (${c.degisim > 0 ? "+" : "−"}%${Math.abs(c.degisim)})` : ""}` : ` · ${y - 1} yılında yok` : "")); }).join("")}</div>` : ""}
    ${aa.some(x => x.once > 0) ? `<h2>Ay ay, ${y - 1} ile</h2><div class="kart liste">${aa.map(x => sat(ayi(x.ay) + (x.yarim ? ` (${new Date().getDate()}. güne kadar)` : ""), kisa(x.bu), x.once > 0 ? `${y - 1}: ${kisa(x.once)} · ${farkYazi(x.fark)}` : `${y - 1}: kayıt yok`)).join("")}</div>` : ""}
    <h2>Öne çıkanlar</h2><div class="kart liste">${r.enCok ? sat("En çok harcanan ay", para(r.enCok.tutar), ayi(r.enCok.ay)) : ""}${r.enAz ? sat("En az harcanan ay", para(r.enAz.tutar), ayi(r.enAz.ay)) : ""}${r.enBuyuk ? sat("En büyük harcama", para(r.enBuyuk.tutar), e(r.enBuyuk.isyeri || r.enBuyuk.not || kat(r.enBuyuk.kat).ad) + " · " + gunYazi(r.enBuyuk.zaman)) : ""}${r.haftaGun != null ? sat("En çok harcanan gün", ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"][r.haftaGun]) : ""}</div>
    ${r.yer.length ? `<h2>En çok harcanan yerler</h2><div class="kart liste">${r.yer.map(x => sat(e(x.ad), para(x.tutar), x.adet + " alışveriş")).join("")}</div>` : ""}
    <div class="dugmeler"><button class="dugme ana" data-a="yilkopya" style="flex:1">Yazıyı kopyala</button>${typeof Y.resimPaylas === "function" ? `<button class="dugme" data-a="raporresim" data-k="${y}" style="flex:1">Resim olarak paylaş</button>` : ""}</div>
    <div class="dugmeler"><button class="dugme" data-a="yilcsv" data-k="${y}" style="flex:1">Yılın tablosu (Excel)</button><button class="dugme" data-a="yilyuku" data-k="${bu + (new Date().getMonth() === 11 ? 1 : 0)}" style="flex:1">Yeni yıla bakış</button></div>`);
}

/** Yıl özetinde iki yıl yan yana; önceki yılın kaydı yoksa boş. */
function yilKarsiKutusu(y) {
  const r = yilKarsi(y); if (!r) return ""; const sy = n => _kf.format(Math.round(Math.abs(n))), es = n => (n <= -.5 ? "−" : "") + sy(n), sat = (ad, x, iyi) => { const f = kurus(x.bu - x.once); return `<tr><th>${ad}</th><td>${es(x.once)}</td><td><b>${es(x.bu)}</b></td><td class="${Math.abs(f) < .5 ? "solgun" : f > 0 === iyi ? "gelir" : "gider"}">${Math.abs(f) < .5 ? "aynı" : (f > 0 ? "+" : "−") + sy(f)}</td></tr>`; };
  const kalem = (l, c) => l.map(x => `<div class="satir"><div class="orta"><b>${e(kat(x.id).ad)}</b><small>${kisa(x.once)} → ${kisa(x.bu)}</small></div><div class="sag ${c}">${x.fark > 0 ? "+" : "−"}${kisa(Math.abs(x.fark))}</div></div>`).join("");
  return `<h2>${y - 1} ile yan yana</h2><div class="kart"><table class="yanyana"><tr><th>₺</th><td>${y - 1}</td><td>${y}</td><td>Fark</td></tr>${sat("Gelir", r.gelir, true)}${sat("Gider", r.gider, false)}${sat("Kalan", r.net, true)}</table>${r.yarim || r.onceEksik ? `<div class="not" style="margin-bottom:0">${r.yarim ? `İki yıl da ${e(gunAyKisa(Date.now()))} gününe kadar. ` : ""}${r.onceEksik ? `${y - 1} kayıtların ${AYLAR[+r.onceEksik.slice(5) - 1]} ayında başlıyor; fark olduğundan büyük görünür.` : ""}</div>` : ""}</div>
    ${r.artan.length ? `<h2>En çok artanlar</h2><div class="kart liste">${kalem(r.artan, "gider")}</div>` : ""}${r.azalan.length ? `<h2>En çok azalanlar</h2><div class="kart liste">${kalem(r.azalan, "gelir")}</div>` : ""}`;
}

// ---- yıla bakış ve yeni tutarlar ----
function yilYukuSayfasi(y) {
  const bu = new Date().getFullYear(); y = +y || (new Date().getMonth() === 11 ? bu + 1 : bu); const r = yilYuku(y), en = Math.max(1, ...r.aylar.map(x => x.sabit + x.taksit)), kutu = (a, b, c) => `<div class="kutu"><small>${a}</small><b class="${c || ""}">${b}</b></div>`; F = {tip: "liste"};
  const gez = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">${y > bu ? `<button class="dugme kucuk" data-a="yilyuku" data-k="${y - 1}">‹ ${y - 1}</button>` : '<span style="width:64px"></span>'}<b>${y}</b>${y < bu + 3 ? `<button class="dugme kucuk" data-a="yilyuku" data-k="${y + 1}">${y + 1} ›</button>` : '<span style="width:64px"></span>'}</div>`;
  if (!(r.sabit + r.taksit + r.gelir > 0.5)) return sayfaAc(baslik("Yıla bakış") + gez + bos("takvim", `${y} için yazılmış sabit ödeme ya da taksit yok.`));
  sayfaAc(baslik("Yıla bakış") + gez + `<div class="uclu">${kutu("Sabit gider", kisa(r.sabit), "gider")}${kutu("Kart taksiti", kisa(r.taksit), "gider")}${kutu("Sabit gelir", kisa(r.gelir), "gelir")}</div>
    <div class="not">${y === bu ? "Bu aydan yıl sonuna kadar ödenmemiş olanlar. " : ""}Yalnız şimdiden belli olanlar; market, yakıt gibi değişken harcamalar ve yazmadığın zamlar yok.</div>
    <h2>Ay ay</h2>${r.aylar.map(x => `<div style="padding:7px 0"><div style="display:flex;justify-content:space-between;font-size:13.5px"><span>${AYLAR[+x.ay.slice(5) - 1]}${x.taksit ? ` <span class="solgun">· ${kisa(x.taksit)} taksit</span>` : ""}</span><span>${kisa(x.sabit + x.taksit)}</span></div><div class="cubuk"><i style="width:${(x.sabit + x.taksit) / en * 100}%;background:var(--transfer)"></i></div></div>`).join("")}
    ${r.biten.length ? `<h2>${y} içinde bitenler</h2><div class="kart liste">${r.biten.map(x => `<div class="satir"><div class="orta"><b>${e(x.ad)}</b></div><div class="sag gelir">${AYLAR[+x.ay.slice(5) - 1]}</div></div>`).join("")}</div>` : ""}
    <div class="dugmeler"><button class="dugme ana" data-a="tutarlar" style="flex:1">Yeni tutarları yaz</button></div>`);
}
/** Sabit ödemelerin yeni tutarları tek ekranda; seçilen aydan itibaren geçer, o güne kadar eski tutar sürer. */
function tutarlarSayfasi() {
  const bu = ayAnahtar(Date.now()), son = ayKaydir(bu, 1), l = D.planlar.filter(p => !p.tek && p.aktif !== false && !(p.bitis && p.bitis < bu)); F = {tip: "liste"};
  if (!l.length) return sayfaAc(baslik("Yeni tutarlar") + bos("artis", "Süren sabit ödeme yok."));
  const sira = l.slice().sort((a, b) => (a.t === "gelir") - (b.t === "gelir") || b.tutar - a.tutar);
  sayfaAc(baslik("Yeni tutarlar") + `<div class="not" style="margin-top:0">Yalnız değişenlerin yeni tutarını yaz. Eski tutar geçmişte durur, Zam Takibi'nde görünür.</div>
    <label>Hangi aydan itibaren</label><select id="t_ay">${[bu, son, ayKaydir(bu, 2)].map(k => `<option value="${k}" ${k === (new Date().getDate() > 20 ? son : bu) ? "selected" : ""}>${ayAdi(k)}</option>`).join("")}</select>
    <div style="display:flex;align-items:center;margin-top:10px"><input type="text" inputmode="decimal" id="t_yuzde" placeholder="% 25" aria-label="Artış yüzdesi" style="width:90px;margin-right:8px"><button class="dugme" data-a="tutaryuzde" style="flex:1">Boş giderlere bu yüzdeyi uygula</button></div>
    ${sira.map(p => `<div class="satir">${ki(kat(p.kat))}<div class="orta"><b>${e(p.ad)}</b><small>Şimdi ${para(p.tutar)}${p.t === "gelir" ? " · gelir" : p.bitis ? " · taksitli, genelde değişmez" : ""}${p.sonraki ? ` · ${AYLAR[+p.sonraki.ay.slice(5) - 1]}: ${kisa(p.sonraki.tutar)}` : ""}</small></div><input type="text" inputmode="decimal" data-yt="${e(p.id)}" aria-label="${e(p.ad)} yeni tutar" placeholder="aynı" style="width:104px;text-align:right"></div>`).join("")}
    <div class="dugmeler"><button class="dugme ana" data-a="tutarkaydet" style="flex:1">Kaydet</button></div>`);
}

// ---- kumbara ----
function hedeflerSayfasi() {
  F = {tip: "liste"}; const o = hedefOzeti();
  sayfaAc(baslik("Birikim hedefleri") + `<div class="dugmeler" style="margin-top:0"><button class="dugme ana" data-a="hedefyeni">+ Hedef ekle</button>${D.hedefler.length ? '<button class="dugme" data-a="hedefcsv">Excel\'e aktar</button>' : ""}</div>
    ${D.hedefler.length ? `<div class="iki"><div class="kutu"><small>Kumbaralarda</small><b class="gelir">${para(o.biriken)}</b></div><div class="kutu"><small>Hedeflere kalan</small><b>${para(o.kalan)}</b></div></div>
      ${(a => a.adet ? `<div class="kutu" style="margin-top:8px"><small>Tarihli hedefler için bu ay</small><b>${a.kalan > 0.5 ? para(a.kalan) + " daha" : "Bu ayın payı tamam"}</b><div class="cubuk"><i style="width:${a.gerek > 0 ? Math.min(100, a.ayrilan / a.gerek * 100) : 0}%"></i></div><small style="white-space:normal">Gereken ${para(a.gerek)} · ayrılan ${para(a.ayrilan)}</small></div>` : "")(hedefAylik())}
      ${o.biriken > o.para + 0.5 ? `<div class="not gider">Kumbaralarda ${para(o.biriken)} görünüyor ama hesaplarında (kart hariç) ${o.para < 0 ? "−" : ""}${para(Math.abs(o.para))} var. Birikimin bir kısmı harcanmış olabilir; hedeflerdeki tutarı düzelt ya da hesap bakiyelerini denetle.</div>` : ""}
      ${D.hedefler.map(hedefSatiri).join("")}<div class="not">Kumbara, hesaplarındaki paranın ne kadarını hangi iş için ayırdığını gösterir; hesap bakiyelerini değiştirmez.</div>`
      : '<div class="bos">Bir hedef koy: tatil, araba peşinatı, acil durum fonu. Biriktirdikçe ekle, ne kadar kaldığını gör.</div>'}`);
}
function hedefFormu(h) {
  F = h ? {tip: "hedef", id: h.id, ad: h.ad, ikon: h.ikon, hedeftutar: String(h.hedef).replace(".", ","), biriken: String(h.biriken).replace(".", ","), vade: h.tarih ? tarihDeger(h.tarih) : ""} : {tip: "hedef", ad: "", ikon: "", hedeftutar: "", biriken: "", vade: ""};
  const d = h ? hedefDurumu(h) : null, pl = d && d.plan, hr = h ? (h.hareket || []).map((x, j) => ({x, j})).sort((a, b) => b.x.z - a.x.z || b.j - a.j).slice(0, 30) : [];
  sayfaAc(baslik(h ? "Hedefi düzenle" : "Yeni hedef") + (h ? `<div class="kutu"><small>${e(h.ad)}</small><b>${para(h.biriken)} <span class="solgun" style="font-size:14px;font-weight:500">/ ${para(h.hedef)}</span></b><div class="cubuk"><i style="width:${d.oran * 100}%"></i></div>
      <small style="white-space:normal">${d.kalan > 0 ? "Kalan " + para(d.kalan) : "Hedefe ulaşıldı 🎉"}${d.buAy ? ` · bu ay ${d.buAy > 0 ? "eklenen" : "çekilen"} ${kisa(Math.abs(d.buAy))}` : ""}${d.kalan > 0 && d.tahminAy ? ` · bu hızla (ayda ${kisa(d.hiz)}) ${ayAdi(d.tahminAy)} gibi tamamlanır` : ""}</small></div>
    ${pl ? `<div class="not">${pl.gecti ? "Hedef tarihi geçti; kalan " + para(pl.kalan) + "." : `Tarihe ${pl.ay} ay var: ayda <b style="color:var(--yazi)">${para(Math.ceil(pl.aylik))}</b> biriktirmelisin.${d.hiz > 0 && d.hiz + 0.5 < pl.aylik ? ` Şimdiki hızın ayda ${kisa(d.hiz)}; bu yetmez.` : ""}`}</div>` : ""}
    ${`<h2>Kumbaraya ekle ya da çek</h2><div class="iki"><input type="text" inputmode="decimal" id="f_ekle" placeholder="Tutar"><div style="display:flex"><button class="dugme ana" data-a="hedefekle" style="flex:1;margin-right:6px">Ekle</button><button class="dugme" data-a="hedefcikar" style="flex:1">Çek</button></div></div>`}
    ${hr.length ? `<h2>Hareketler <span>${(h.hareket || []).length}</span></h2>` + hr.map(o => `<div class="satir"><div class="orta"><b>${gunYazi(o.x.z)}</b>${o.x.not ? `<small>${e(o.x.not)}</small>` : ""}</div><div class="sag ${o.x.tutar < 0 ? "gider" : "gelir"}">${o.x.tutar < 0 ? "−" : "+"}${para(Math.abs(o.x.tutar))}<small><button class="dugme kucuk" data-a="hedefharsil" data-j="${o.j}">Sil</button></small></div></div>`).join("") : ""}<h2>Hedefin bilgileri</h2>` : "") + `
    <div class="iki"><div><label>Ad</label><input type="text" id="f_ad" placeholder="örn. Yaz tatili" value="${e(F.ad)}"></div><div><label>Simge (emoji)</label><input type="text" id="f_ikon" placeholder="🏖️" value="${e(F.ikon)}"></div></div>
    <div class="iki"><div><label>Hedef tutar (₺)</label><input type="text" inputmode="decimal" id="f_hedeftutar" value="${e(F.hedeftutar)}"></div><div><label>Şu ana kadar biriken</label><input type="text" inputmode="decimal" id="f_biriken" placeholder="0" value="${e(F.biriken)}"></div></div>
    <label>Hedef tarihi (isteğe bağlı)</label><input type="date" id="f_vade" value="${F.vade}">
    <div class="dugmeler"><button class="dugme ana" data-a="hedefkaydet" style="flex:1">Kaydet</button>${h ? '<button class="dugme tehlike" data-a="hedefsil">Sil</button>' : ""}</div>`);
}
function hedefCsv() { const s = []; for (const h of D.hedefler) { s.push([h.ad, "", "Hedef", csvSayi(h.hedef), csvSayi(h.biriken), h.tarih ? gunYazi(h.tarih) : ""]); for (const x of h.hareket || []) s.push([h.ad, gunYazi(x.z), x.tutar < 0 ? "Çekildi" : "Eklendi", csvSayi(x.tutar), "", x.not || ""]); } return csvYaz(["Hedef", "Tarih", "Hareket", "Tutar", "Biriken", "Not / hedef tarihi"], s); }

// ---- harçlık ----
function harclikSayfasi() {
  F = {tip: "liste"}; const l = D.harclik || [];
  sayfaAc(baslik("Harçlık defteri") + `<div class="dugmeler" style="margin-top:0"><button class="dugme ana" data-a="harclikyeni">+ Çocuk ekle</button>${l.some(c => (c.hareket || []).length) ? '<button class="dugme" data-a="harclikcsv">Excel\'e aktar</button>' : ""}</div>
    ${l.length ? l.map(c => { const d = harclikDurumu(c); return `<div class="satir" data-a="harclikac" data-id="${e(c.id)}">${mi("cocuk", "#F2743E")}<div class="orta"><b>${e(c.ad)}${d.zamani && d.son ? '<span class="rozet sari">harçlık günü</span>' : ""}</b><small>${c.sure === "ay" ? "Aylık" : "Haftalık"} ${kisa(c.tutar)} · ${!d.son ? "henüz verilmedi" : d.kalanGun > 0 ? "sıradaki " + d.kalanGun + " gün sonra" : d.kalanGun === 0 ? "sıradaki bugün" : -d.kalanGun + " gündür bekliyor"}</small></div><div class="sag">${para(d.kalan)}<small>cebinde</small></div></div>`; }).join("")
      : '<div class="bos">Çocuğuna verdiğin harçlığı ve onun harcadıklarını buradan izle. Cebinde ne kaldığını ikiniz de görürsünüz; harçlık günü gelince hatırlatılır.</div>'}
    <div class="not">Harçlık verirken hesap seçersen tutar o hesaptan <b>Çocuk › Harçlık</b> gideri olarak da düşülür. Çocuğun kendi harcamaları senin giderlerine ayrıca yazılmaz.</div>`);
}
function harclikCocuk(id) {
  const c = (D.harclik || []).find(x => x.id === id); if (!c) return harclikSayfasi();
  F = {tip: "harclik", id}; const d = harclikDurumu(c), hs = D.ayar.harclikHesap && D.hesaplar.some(h => h.id === D.ayar.harclikHesap) ? D.ayar.harclikHesap : "";
  const hr = (c.hareket || []).slice().sort((a, b) => b.z - a.z).slice(0, 40), tl = v => String(v).replace(".", ",");
  sayfaAc(baslik(e(c.ad)) + `<div class="iki"><div class="kutu"><small>Cebinde</small><b class="${d.kalan < 0 ? "gider" : ""}">${d.kalan < 0 ? "−" : ""}${para(Math.abs(d.kalan))}</b></div><div class="kutu"><small>Bu ay verilen</small><b>${para(d.buAy)}</b></div></div>
    <div class="not">${c.sure === "ay" ? "Aylık" : "Haftalık"} harçlık ${para(c.tutar)}. ${!d.son ? "Henüz verilmedi." : "Son veriliş " + gunYazi(d.son) + "; sıradaki " + gunYazi(d.sonraki) + (d.kalanGun < 0 ? " (" + -d.kalanGun + " gün geçti)" : d.kalanGun === 0 ? " (bugün)" : "") + "."}</div>
    <h2>Harçlık ver</h2><div class="iki"><input type="text" inputmode="decimal" id="h_ver" aria-label="Verilen tutar" value="${tl(c.tutar)}"><select id="h_hesap" aria-label="Hangi hesaptan"><option value="">Hesaptan düşme</option>${D.hesaplar.map(h => `<option value="${h.id}" ${h.id === hs ? "selected" : ""}>${e(h.ad)}</option>`).join("")}</select></div>
    <div class="dugmeler" style="margin-top:8px"><button class="dugme ana" data-a="harclikver" style="flex:1">Verdim</button></div>
    <h2>Harcadı</h2><div class="iki"><input type="text" inputmode="decimal" id="h_harca" placeholder="Tutar" aria-label="Harcanan tutar"><input type="text" id="h_not" placeholder="ne aldı" maxlength="60"></div>
    <div class="dugmeler" style="margin-top:8px"><button class="dugme" data-a="harclikharca" style="flex:1">Harcamayı yaz</button></div>
    ${hr.length ? `<h2>Hareketler <span>${c.hareket.length}</span></h2>` + hr.map(x => `<div class="satir"><div class="orta"><b>${x.tur === "harca" ? e(x.not || "Harcadı") : "Harçlık verildi"}</b><small>${gunYazi(x.z)}${x.islem && D.islemler.some(i => i.id === x.islem) ? " · gider olarak da yazıldı" : ""}</small></div><div class="sag ${x.tur === "harca" ? "gider" : "gelir"}">${x.tur === "harca" ? "−" : "+"}${para(x.tutar)}<small><button class="dugme kucuk" data-a="harclikharsil" data-id="${e(x.id)}">Sil</button></small></div></div>`).join("") : ""}
    <h2>Ayar</h2><div class="iki"><div><label style="margin-top:0">Ad</label><input type="text" id="h_ad" value="${e(c.ad)}" maxlength="30"></div><div><label style="margin-top:0">Harçlık (₺)</label><input type="text" inputmode="decimal" id="h_tutar" value="${tl(c.tutar)}"></div></div>
    <label>Ne sıklıkla</label><select id="h_sure"><option value="hafta" ${c.sure !== "ay" ? "selected" : ""}>Her hafta</option><option value="ay" ${c.sure === "ay" ? "selected" : ""}>Her ay</option></select>
    <div class="dugmeler"><button class="dugme ana" data-a="harclikkaydet" style="flex:1">Kaydet</button><button class="dugme tehlike" data-a="harcliksil">Sil</button></div>`);
}
function harclikYeni() {
  F = {tip: "harclik"};
  sayfaAc(baslik("Çocuk ekle") + `<div class="iki"><div><label style="margin-top:0">Ad</label><input type="text" id="h_ad" placeholder="örn. Elif" maxlength="30"></div><div><label style="margin-top:0">Harçlık (₺)</label><input type="text" inputmode="decimal" id="h_tutar" placeholder="0"></div></div>
    <label>Ne sıklıkla</label><select id="h_sure"><option value="hafta">Her hafta</option><option value="ay">Her ay</option></select>
    <div class="dugmeler"><button class="dugme ana" data-a="harclikkaydet" style="flex:1">Ekle</button></div>`);
}
function harclikCsv() { const s = []; for (const c of D.harclik || []) for (const x of (c.hareket || []).slice().sort((a, b) => a.z - b.z)) s.push([c.ad, gunYazi(x.z), x.tur === "harca" ? "Harcadı" : "Verildi", csvSayi(x.tutar), x.not || ""]); return csvYaz(["Çocuk", "Tarih", "Hareket", "Tutar", "Not"], s); }

// ---- bütün borçlar ----
function borcPlanSayfasi() {
  F = {tip: "liste"}; const b = borcTablosu(), en = Math.max(1, ...b.aylar.map(x => x.tutar));
  if (b.toplam < 0.5) return sayfaAc(baslik("Bütün borçlarım") + bos("bayrak", "Kayıtlı borcun yok. 🎉<br>Kredi ve taksitler Sabitler'den, kişilere borç Borç defterinden eklenir."));
  const sat = (a, ad, alt, tutar, ikon, renk) => tutar > 0.004 ? `<div class="satir" data-a="${a}">${mi(ikon, renk)}<div class="orta"><b>${ad}</b><small style="white-space:normal">${alt}</small></div><div class="sag gider">${para(tutar)}</div></div>` : "";
  sayfaAc(baslik("Bütün borçlarım") + `<div class="kutu"><small>Toplam borç</small><b class="gider">${para(b.toplam)}</b></div>
    <div class="iki" style="margin-top:8px"><div class="kutu"><small>Takvimi belli</small><b>${kisa(b.planli)}</b><small>${b.son ? "bitişi " + ayAdi(b.son) : "yok"}</small></div><div class="kutu"><small>Takvimi olmayan</small><b>${kisa(b.plansiz)}</b><small>kart borcu, kişiler</small></div></div>
    <div class="kart liste" style="margin-top:10px">${sat("taksitler", "Krediler", "Ay sayısı yazılmış sabit ödemelerin kalan taksitleri", b.kredi, "banka", "#5B8DEF")}${sat("taksitler", "Kart taksitleri", "İleri tarihli taksitler; ekstreye ay ay yansır", b.taksit, "kart", "#EC5C9A")}${sat("hesaplar", "Kart borcu", "Kartların bugünkü borcu (ileri taksitler hariç)", b.kart, "kart", "#EF5B6B")}${sat("borclar", "Kişilere borç", "Borç defterindeki ödenmemiş borçların", b.kisi, "kisiler", "#F5A623")}</div>
    ${b.aylar.length ? `<h2>Takvimli borçlar, aylara göre</h2>${b.aylar.slice(0, 12).map(x => `<div style="padding:7px 0"><div style="display:flex;justify-content:space-between;font-size:13.5px"><span>${ayAdi(x.ay)} <span class="solgun">· ${x.adet} taksit</span></span><span>${para(x.tutar)}</span></div><div class="cubuk"><i style="width:${x.tutar / en * 100}%;background:var(--transfer)"></i></div></div>`).join("")}${b.aylar.length > 12 ? `<div class="not">…ve ${b.aylar.length - 12} ay daha; tamamı Taksit ve krediler sayfasında.</div>` : ""}` : ""}
    ${b.plansiz > 0.5 ? `<h2>Takvimi olmayan ${kisa(b.plansiz)} ne zaman biter?</h2><label style="margin-top:0">Her ay bu borçlar için ayırabileceğin tutar (₺)</label><input type="text" inputmode="decimal" id="bp_aylik" placeholder="örn. 2.500" value="${e(S.bpAylik || "")}"><div class="not" id="bp_sonuc">${borcPlanYazi(b)}</div>` : ""}
    <div class="not">Faiz hesaba katılmaz. Kart borcunun tamamını son ödeme gününe kadar ödemezsen banka kalan kısma faiz işletir; önce en yüksek faizli borcu (çoğu zaman kart) kapatmak en ucuzudur.</div>`);
}
function borcPlanYazi(b) {
  const a = S.bpAylik ? kurus(sayi(S.bpAylik)) : 0; if (!(a > 0)) return "Bir tutar yaz; kaç ayda biteceğini hesaplayayım.";
  const r = borcBitis(b.plansiz, a); if (!r) return "Bu tutarla bitmesi çok uzun sürer.";
  const hepsi = [r.bitis, b.son].sort().pop();
  return `Ayda ${para(a)} ile <b style="color:var(--yazi)">${r.ay} ayda</b>, ${ayAdi(r.bitis)} sonunda biter.${b.planli > 0.5 ? ` Takvimli olanlarla birlikte borcun tamamen bittiği ay: <b style="color:var(--yazi)">${ayAdi(hepsi)}</b>.` : ""}`;
}

// ---- kayıtlı aramalar ----
const ARAMA_ALAN = ["arama", "tur", "fkat", "fhesap", "ft1", "ft2", "fmin", "fmax", "fetiket"];
const aramaSimdi = () => { const o = {}; for (const a of ARAMA_ALAN) if (S[a] && !(a === "tur" && S[a] === "tumu")) o[a] = a === "arama" ? S[a].trim() : S[a]; return o; };
const aramaAyni = (a, b) => ARAMA_ALAN.every(k => (a[k] || "") === (b[k] || ""));
function aramaAdi(o) {
  const p = []; if (o.arama) p.push(o.arama); if (o.fetiket) p.push("#" + o.fetiket); if (o.fkat) p.push(kat(o.fkat).ad); if (o.fhesap) p.push(hesap(o.fhesap).ad); if (o.tur) p.push({gider: "gider", gelir: "gelir", transfer: "transfer"}[o.tur] || "");
  const g = t => { const [y, m, d] = t.split("-"); return +d + "." + +m + "." + y.slice(2); };
  if (o.ft1 || o.ft2) p.push((o.ft1 ? g(o.ft1) : "…") + "–" + (o.ft2 ? g(o.ft2) : "…")); if (o.fmin || o.fmax) p.push((o.fmin || "0") + "–" + (o.fmax || "…") + " ₺");
  return p.filter(Boolean).join(" · ").slice(0, 40) || "Arama";
}
function kayitliAramalar() {
  const l = D.ayar.aramalar || [], s = aramaSimdi(), dolu = Object.keys(s).some(k => k !== "tur"), kayitli = l.some(x => aramaAyni(x, s));
  if (!l.length && !dolu) return "";
  return `<div class="cipler" style="margin-top:8px;flex-wrap:wrap">${l.map((x, j) => `<button class="cip ${aramaAyni(x, s) ? "secili" : ""}" data-a="aramaac" data-j="${j}" style="margin-bottom:6px">${svg("yildiz")}${e(x.ad || aramaAdi(x))}<u data-a="aramasil" data-j="${j}">✕</u></button>`).join("")}${dolu && !kayitli ? `<button class="cip kesik" data-a="aramakaydet" style="margin-bottom:6px">${svg("arti")}Bu aramayı kaydet</button>` : ""}</div>`;
}

// ---- Excel / CSV'den içe aktarma ----
function iceAktarSayfasi() {
  F = {tip: "liste"}; S.csv = null; const son = D.ayar.sonIc, sonVar = son && D.islemler.some(i => i.ic === son.ic);
  sayfaAc(baslik("Excel'den içe aktar") + `<div class="not" style="margin-top:0">Eski defterini ya da bankanın internet şubesinden indirdiğin hesap hareketlerini içeri alabilirsin. Dosya <b>CSV</b> olmalı (Excel'de: Farklı kaydet → "CSV UTF-8"). Tarih ve tutar sütunu yeter; hangi sütunun ne olduğunu kendisi bulur, sen de düzeltebilirsin.</div>
    <div class="dugmeler"><button class="dugme ana" data-a="csvdosya" style="flex:1 1 100%">${svg("evrak")}Dosya seç</button><button class="dugme" data-a="csvpano" style="flex:1">Kopyaladığım tabloyu yapıştır</button></div>
    <div class="not">Kaydetmeden önce önizleme gösterilir. Aynı gün, aynı tutar ve aynı açıklamayla zaten kayıtlı olanlar atlanır. Buradan gelen dosya telefondan dışarı çıkmaz.</div>
    ${sonVar ? `<h2>Son aktarım</h2><div class="satir"><div class="orta"><b>${son.n} işlem</b><small>${gunYazi(son.z)}</small></div><div class="sag"><button class="dugme kucuk tehlike" data-a="csvgerial">Geri al</button></div></div>` : ""}`);
}
function csvGibi(metin) { if (typeof metin !== "string" || metin.length < 8 || /^\s*[{[]/.test(metin)) return false; const t = csvCoz(metin.slice(0, 6000)).tablo; return t.length > 0 && t.slice(0, 6).some(r => r.length >= 2 && r.some(x => !isNaN(csvTarih(x)))); }
function csvIceBasla(metin) {
  const c = csvCoz(metin);
  if (!c.tablo.length || !c.tablo.slice(0, 20).some(r => r.length >= 2)) return tost("Bu dosyada tablo bulunamadı. Excel dosyasını önce CSV olarak kaydet.");
  if (c.tablo.length > 20001) return tost("Dosyada " + c.tablo.length + " satır var; en çok 20.000 satır alınabilir. Dosyayı ikiye böl.");
  const es = csvEsle(c.tablo);
  S.csv = {tablo: c.tablo, baslikVar: es.baslikVar, es: es.es, hesap: D.ayar.sonHesap && D.hesaplar.some(h => h.id === D.ayar.sonHesap) ? D.ayar.sonHesap : D.hesaplar[0].id, arti: "gider", cift: false, genis: false, bozukHarf: metin.indexOf("\uFFFD") >= 0};
  csvIceSayfasi();
}
function csvIceSayfasi() {
  const c = S.csv; if (!c) return iceAktarSayfasi(); F = {tip: "csv"};
  const sat = csvSatirlar(c.tablo, c), iyi = sat.filter(o => !o.hata), cift = iyi.filter(o => o.cift), hata = sat.filter(o => o.hata), alinacak = iyi.length - (c.cift ? 0 : cift.length);
  const n = Math.max.apply(null, c.tablo.slice(0, 50).map(r => r.length)), ornek = c.tablo[c.baslikVar ? 1 : 0] || [];
  const sutunAd = j => (c.baslikVar && String(c.tablo[0][j] || "").trim() ? String(c.tablo[0][j]).trim().slice(0, 22) : (j + 1) + ". sütun") + (ornek[j] != null && String(ornek[j]).trim() ? " (" + String(ornek[j]).trim().slice(0, 16) + ")" : "");
  const sec = a => `<div><label>${CSV_ALAN[a]}</label><select id="c_${a}" data-degis="csv" style="font-size:13.5px"><option value="-1">— yok —</option>${Array.from({length: n}, (_, j) => `<option value="${j}" ${c.es[a] === j ? "selected" : ""}>${e(sutunAd(j))}</option>`).join("")}</select></div>`;
  const isaretsiz = c.es.tutar >= 0 && c.es.tur < 0 && !iyi.some(o => o.t === "gelir" && c.arti !== "gelir") ;
  const y = $("#sayfa").scrollTop, acikti = !$("#sayfa").hidden && $("#c_tarih");
  sayfaAc(baslik("İçe aktar · önizleme") + `<div class="uclu"><div class="kutu"><small>Alınacak</small><b class="gelir">${alinacak}</b></div><div class="kutu"><small>Zaten kayıtlı</small><b>${cift.length}</b></div><div class="kutu"><small>Okunamayan</small><b class="${hata.length ? "gider" : ""}">${hata.length}</b></div></div>
    ${c.bozukHarf ? '<div class="not gider">Türkçe harfler bozuk görünüyor. Dosyayı Excel\'de "CSV UTF-8" olarak kaydedip yeniden seçersen düzgün gelir.</div>' : ""}
    <h2>Sütunlar</h2><div class="iki">${sec("tarih")}${sec("tutar")}</div><div class="iki">${sec("aciklama")}${c.genis ? sec("tur") : `<div><label>&nbsp;</label><button class="dugme" data-a="csvgenis" style="width:100%">Başka sütunlar…</button></div>`}</div>
    ${c.genis ? `<div class="iki">${sec("giren")}${sec("cikan")}</div><div class="iki">${sec("kat")}${sec("alt")}</div><div class="iki">${sec("hesap")}${sec("hedef")}</div><div class="not">Banka dökümünde giren ve çıkan ayrı sütundaysa "Tutar"ı boş bırakıp o ikisini seç.</div>` : ""}
    <div class="cipler" style="margin-top:10px;flex-wrap:wrap"><button class="cip ${c.baslikVar ? "secili" : ""}" data-a="csvbaslik" style="margin-bottom:6px">${c.baslikVar ? svg("tamam") : ""}İlk satır başlık</button>${cift.length ? `<button class="cip ${c.cift ? "secili" : ""}" data-a="csvcift" style="margin-bottom:6px">${c.cift ? svg("tamam") : ""}Zaten kayıtlı görünen ${cift.length} işlemi de al</button>` : ""}</div>
    <div class="iki"><div><label>Hangi hesaba yazılsın</label><select id="c_hesapsec" data-degis="csv">${hesapSecenekleri(c.hesap)}</select></div><div><label>Artı tutarlar</label><select id="c_arti" data-degis="csv"><option value="gider" ${c.arti !== "gelir" ? "selected" : ""}>Gider</option><option value="gelir" ${c.arti === "gelir" ? "selected" : ""}>Gelir</option></select></div></div>
    <div class="not">Dosyada eksi (−) tutar varsa eksiler gider, artılar gelir sayılır; hiç eksi yoksa artılar yukarıda seçtiğin tür olur.${c.es.hesap >= 0 ? " Hesap sütunundaki ad bir hesabınla aynıysa o hesaba yazılır." : ""}</div>
    <h2>Önizleme <span>${iyi.length}</span></h2>${iyi.length ? `<div class="kart liste">${iyi.slice(0, 8).map(o => `<div class="satir"><div class="orta"><b>${e(o.not || (o.t === "transfer" ? "Transfer" : kat(o.kat).ad))}${o.cift ? '<span class="rozet">kayıtlı</span>' : ""}</b><small>${gunYazi(o.zaman)} · ${o.t === "transfer" ? e(hesap(o.hesap).ad + " → " + hesap(o.hedef).ad) : e(kat(o.kat).ad + " · " + hesap(o.hesap).ad)}</small></div><div class="sag ${o.t}">${o.t === "gelir" ? "+" : o.t === "gider" ? "−" : ""}${para(o.tutar)}</div></div>`).join("")}</div>${iyi.length > 8 ? `<div class="not">…ve ${iyi.length - 8} satır daha.</div>` : ""}` : '<div class="bos">Okunabilen satır yok. Tarih ve tutar sütunlarını yukarıdan seç.</div>'}
    ${hata.length ? `<div class="not gider">Okunamayan satırlar alınmaz: ${hata.slice(0, 4).map(o => o.sira + ". satır (" + o.hata + ")").join(", ")}${hata.length > 4 ? " ve " + (hata.length - 4) + " satır daha" : ""}.</div>` : ""}
    <div class="dugmeler"><button class="dugme ana" data-a="csvaktar" style="flex:1" ${alinacak ? "" : "disabled"}>${alinacak ? alinacak + " işlemi içe aktar" : "Alınacak işlem yok"}</button><button class="dugme" data-a="iceaktar">Vazgeç</button></div>`);
  if (acikti) $("#sayfa").scrollTop = y;
}
function geriYuklemeyiGeriAl() {
  const o = S.geriYukleOnce; if (!o) return; let d = null; try { d = durumDogrula(JSON.parse(o)); } catch (x) {}
  if (!d) return tost("Önceki kayıtlar geri getirilemedi; İndirilenler'deki \"geri_yukleme_oncesi\" dosyasını Yedekten geri yükle ile seç.");
  delete d._atilan; D = d; for (const [k, v] of Object.entries(yeniDurum())) if (D[k] === undefined) D[k] = v;
  kayitGocu();
  S.geriYukleOnce = null; S.secim = null; simdiKaydet(); sayfaKapat(); ciz(); tost("Geri yükleme geri alındı; önceki kayıtların duruyor.");
}

Object.assign(EYLEM, EYLEM_ZAM, EYLEM_ORTAK, EYLEM_GARANTI, EYLEM_BEKLIYOR);
Object.assign(EYLEM, {
  yenilikler: yenilikSayfasi,
  yenilikkapat: () => { D.ayar.gorulenArayuz = ARAYUZ_SURUM; kaydet(); ciz(); },
  feknot: () => { formOku(); F.ekGir = true; const y = $("#sayfa").scrollTop; islemFormuCiz(); $("#sayfa").scrollTop = y; const g = $("#f_ek"); if (g) g.focus(); },
  nereye: nereyeSayfasi, nereyecsv: () => dosyaYaz("TatliCuzdan_nereye_gitti_" + S.ay, nereyeCsv(S.ay)),
  olagan: olaganSayfasi,
  olagantamam: d => { (D.ayar.olaganGor = D.ayar.olaganGor || {})[d.id] = 1; const an = Object.keys(D.ayar.olaganGor); if (an.length > 300) for (const k of an.slice(0, an.length - 300)) delete D.ayar.olaganGor[k]; kaydet(); ciz(); olaganSayfasi(); },
  kapanis: d => kapanisSayfasi(d && d.k),
  yilozet: d => { if (d && d.k && new Date().getMonth() === 0 && +d.k === new Date().getFullYear() - 1 && D.ayar.yilGoruldu !== +d.k) { D.ayar.yilGoruldu = +d.k; kaydet(); ciz(); } yilOzetSayfasi(d && d.k); }, yilkapat: () => { D.ayar.yilGoruldu = new Date().getFullYear() - 1; kaydet(); ciz(); }, yilkopya: () => panoyaYaz(yilMetni(F.yilozet), "Yıl özeti kopyalandı."),
  yilcsv: d => dosyaYaz("TatliCuzdan_" + d.k + "_tablosu", yilCsv(d.k)), yilyuku: d => yilYukuSayfasi(d && d.k), tutarlar: tutarlarSayfasi,
  yeniyilkapat: () => { const d = new Date(); D.ayar.yeniYilGoruldu = d.getFullYear() + (d.getMonth() === 11 ? 1 : 0); kaydet(); ciz(); },
  tutaryuzde: () => { const y = sayi(String($("#t_yuzde").value).replace("%", "")); if (!(y > 0 && y <= 300)) return tost("Yüzde olarak 1 ile 300 arası yaz."); let n = 0;
    for (const p of D.planlar) { const g = p.t === "gider" && !p.bitis && document.querySelector(`#sayfa input[data-yt="${p.id}"]`); if (g && !g.value.trim()) { g.value = String(kurus(p.tutar * (1 + y / 100))).replace(".", ","); n++; } }
    tost(n ? n + " ödemeye yazıldı; taksitlilere dokunulmadı. Kontrol edip Kaydet'e dokun." : "Uygulanacak boş alan yok."); },
  tutarkaydet: () => { const ay = $("#t_ay").value, yaz = []; let hata = "";
    document.querySelectorAll("#sayfa input[data-yt]").forEach(g => { if (!g.value.trim() || hata) return; const p = D.planlar.find(x => x.id === g.dataset.yt), t = kurus(sayi(g.value)); if (!(t > 0)) { hata = p.ad; return; } yaz.push([p, t]); });
    if (hata) return tost(`"${hata}" için yazılan tutar okunamadı.`); if (!yaz.length) return tost("Değişen bir tutar yaz.");
    const bu = ayAnahtar(Date.now()), ileri = yaz.filter(([p]) => p.sonraki && p.sonraki.ay > ay); if (ay > bu && ileri.length && !confirm(ileri.map(([p]) => `"${p.ad}" için ${ayAdi(p.sonraki.ay)} ayına yazdığın ${para(p.sonraki.tutar)}`).join("\n") + `\n\nBunların yerine ${ayAdi(ay)} için yazdığın tutar geçsin mi?`)) return;
    const geri = durumAni(["planlar"]), eskiS = ay > bu ? [] : ileri.map(([p]) => [p, p.sonraki]); for (const [p, t] of yaz) p.sonraki = {ay, tutar: t}; tutarlariYenile(); for (const [p, x] of eskiS) if (!p.sonraki) p.sonraki = x; kaydet(); sayfaKapat(); ciz(); aniTost(`${yaz.length} ödemenin tutarı ${ayAdi(ay)} ayından itibaren yenilendi.`, geri); },
  sonrakisil: d => { const p = D.planlar.find(x => x.id === d.id); if (!p) return; const geri = durumAni(["planlar"]); delete p.sonraki; kaydet(); formOku(); planFormuCiz(); aniTost("Yeni tutar kaldırıldı.", geri); },
  kapaniskopya: () => panoyaYaz(kapanisMetni(F.kapanis), "Kapanış yazısı kopyalandı."),
  kapanisnereye: () => { S.ay = F.kapanis; ciz(); nereyeSayfasi(); },
  plancsv: () => dosyaYaz("TatliCuzdan_sabit_odemeler", planCsv(S.ay), D.planlar.length),
  borccsv: () => dosyaYaz("TatliCuzdan_borc_alacak", borcCsv(), D.borclar.length),
  borcplan: borcPlanSayfasi,
  // kumbara
  hedefler: hedeflerSayfasi, hedefcsv: () => dosyaYaz("TatliCuzdan_kumbara", hedefCsv()),
  hedefkaydet: () => { formOku(); const t = kurus(sayi(F.hedeftutar)), b = (F.biriken || "").trim() ? kurus(sayi(F.biriken)) : 0; if (!F.ad.trim()) return tost("Ad yaz."); if (!(t > 0)) return tost("Hedef tutarı yaz."); if (isNaN(b) || b < 0) return tost("Biriken sayı olmalı.");
    const v = {ad: F.ad.trim(), ikon: (F.ikon || "").trim() || "🎯", hedef: t, tarih: F.vade ? new Date(F.vade + "T12:00").getTime() : 0};
    let h = F.id && D.hedefler.find(x => x.id === F.id);
    if (h) { Object.assign(h, v); hedefHareket(h, b - (+h.biriken || 0), "düzeltme"); } else { h = Object.assign({id: kimlik(), biriken: 0}, v); D.hedefler.push(h); hedefHareket(h, b, "başlangıç"); }
    kaydet(); ciz(); hedeflerSayfasi(); },
  hedefekle: () => { const h = D.hedefler.find(x => x.id === F.id), t = kurus(sayi($("#f_ekle").value)); if (!h) return; if (!(t > 0)) return tost("Eklenecek tutarı yaz.");
    const geri = durumAni(["hedefler"]), once = h.biriken; hedefHareket(h, t); kaydet(); ciz(); hedeflerSayfasi();
    if (once < h.hedef && h.biriken >= h.hedef) { konfeti(); aniTost("Hedefe ulaştın! 🎉", geri, hedeflerSayfasi); } else aniTost("Birikime eklendi.", geri, hedeflerSayfasi); },
  hedefcikar: () => { const h = D.hedefler.find(x => x.id === F.id), t = kurus(sayi($("#f_ekle").value)); if (!h) return; if (!(t > 0)) return tost("Çekilecek tutarı yaz."); if (t > h.biriken + 0.004) return tost("Kumbarada " + para(h.biriken) + " var; daha fazlası çekilemez.");
    const geri = durumAni(["hedefler"]); hedefHareket(h, -t); kaydet(); ciz(); hedefFormu(h); aniTost(para(t) + " kumbaradan çekildi.", geri, hedeflerSayfasi); },
  hedefharsil: d => { const h = D.hedefler.find(x => x.id === F.id), x = h && (h.hareket || [])[+d.j]; if (!x) return; const geri = durumAni(["hedefler"]);
    h.hareket.splice(+d.j, 1); h.biriken = kurus(Math.max(0, h.biriken - x.tutar)); kaydet(); ciz(); hedefFormu(h); aniTost("Hareket silindi; biriken " + para(h.biriken) + ".", geri, hedeflerSayfasi); },
  hedefsil: () => { if (!confirm("Bu hedef silinsin mi?")) return; const geri = durumAni(["hedefler"]); D.hedefler = D.hedefler.filter(h => h.id !== F.id); kaydet(); ciz(); hedeflerSayfasi(); aniTost("Hedef silindi.", geri, hedeflerSayfasi); },
  // harçlık
  harclik: harclikSayfasi, harclikyeni: harclikYeni, harclikac: d => harclikCocuk(d.id), harclikcsv: () => dosyaYaz("TatliCuzdan_harclik", harclikCsv()),
  harclikkaydet: () => { const ad = $("#h_ad").value.trim(), t = kurus(sayi($("#h_tutar").value)), sure = $("#h_sure").value === "ay" ? "ay" : "hafta"; if (!ad) return tost("Çocuğun adını yaz."); if (!(t > 0)) return tost("Harçlık tutarını yaz.");
    D.harclik = D.harclik || []; let c = F.id && D.harclik.find(x => x.id === F.id);
    if (c) Object.assign(c, {ad, tutar: t, sure}); else { c = {id: kimlik(), ad, tutar: t, sure, hareket: []}; D.harclik.push(c); }
    kaydet(); ciz(); if (F.id) { harclikSayfasi(); tost("Kaydedildi."); } else harclikCocuk(c.id); },
  harclikver: () => { const c = (D.harclik || []).find(x => x.id === F.id), t = kurus(sayi($("#h_ver").value)), hs = $("#h_hesap").value; if (!c) return; if (!(t > 0)) return tost("Verdiğin tutarı yaz.");
    const geri = durumAni(["harclik"]), h = harclikVer(c, t, hs); D.ayar.harclikHesap = hs; kaydet(); ciz(); harclikCocuk(c.id);
    tost(c.ad + " için " + para(t) + " harçlık yazıldı." + (hs ? " " + hesap(hs).ad + " hesabından düşüldü." : ""), "Geri al", () => { if (h.islem) islemSil(h.islem); geri(); ciz(); if (!$("#sayfa").hidden) harclikCocuk(c.id); tost("Geri alındı."); }); },
  harclikharca: () => { const c = (D.harclik || []).find(x => x.id === F.id), t = kurus(sayi($("#h_harca").value)); if (!c) return; if (!(t > 0)) return tost("Harcadığı tutarı yaz.");
    const geri = durumAni(["harclik"]), kalan = harclikDurumu(c).kalan; harclikHarca(c, t, $("#h_not").value.trim()); ciz(); harclikCocuk(c.id); aniTost(t > kalan + 0.004 ? "Yazıldı. Cebindekinden " + para(t - kalan) + " fazla harcamış görünüyor." : "Harcama yazıldı.", geri, () => harclikCocuk(c.id)); },
  harclikharsil: d => { const c = (D.harclik || []).find(x => x.id === F.id), x = c && (c.hareket || []).find(y => y.id === d.id); if (!x) return; const geri = durumAni(["harclik"]), bagli = x.islem && D.islemler.find(i => i.id === x.islem);
    harclikSil(c, d.id); ciz(); harclikCocuk(c.id); tost("Hareket silindi." + (bagli ? " Bağlı gider de silindi." : ""), "Geri al", () => { if (bagli) silinenGeriAl([bagli.id]); geri(); ciz(); if (!$("#sayfa").hidden) harclikCocuk(c.id); tost("Geri alındı."); }); },
  harcliksil: () => { const c = (D.harclik || []).find(x => x.id === F.id); if (!c || !confirm(`"${c.ad}" ve bütün harçlık hareketleri silinsin mi? Hesaptan düşülmüş giderler silinmez.`)) return; const geri = durumAni(["harclik"]); D.harclik = D.harclik.filter(x => x !== c); kaydet(); ciz(); harclikSayfasi(); aniTost("Silindi.", geri, harclikSayfasi); },
  // kategori
  katbirlestir: () => { const k = kat(F.id), h = kat($("#k_birles").value), n = D.islemler.filter(i => i.kat === F.id).length; if (!confirm(`"${k.ad}" kategorisi "${h.ad}" ile birleştirilsin mi?\n${n} işlem "${h.ad}" olur, "${k.ad}" silinir.`)) return;
    const r = katBirlestir(F.id, h.id); if (!r) return tost("Birleştirilemedi."); ciz(); kategorilerSayfasi(); aniTost(`${r.n} işlem "${h.ad}" oldu.`, r.geri, kategorilerSayfasi); },
  katsil: () => { const k = kat(F.id), il = D.islemler.filter(i => i.kat === F.id), n = il.length, pn = D.planlar.filter(p => p.kat === F.id).length;
    const hedef = k.tur === "gelir" ? "digergelir" : "diger";
    if (n || pn) {
      if (F.id === hedef || !D.kategoriler.some(x => x.id === hedef)) return tost(`Bu kategoride ${n} işlem var; silinemez.`);
      if (!confirm(`"${k.ad}" kategorisinde ${n} işlem${pn ? " ve " + pn + " sabit ödeme" : ""} var.\nHepsi "${kat(hedef).ad}" kategorisine taşınıp kategori silinsin mi?`)) return;
    } else if (!confirm(`"${k.ad}" kategorisi silinsin mi?`)) return;
    const ani = durumAni(["kategoriler", "planlar", "kurallar", "butceler"]), es = il.map(i => [i, i.alt]), id = F.id;
    for (const i of il) { i.kat = hedef; i.alt = ""; }
    for (const p of D.planlar) if (p.kat === id) { p.kat = hedef; p.alt = ""; }
    for (const [a, v] of Object.entries(D.kurallar)) if (v && v.kat === id) delete D.kurallar[a];
    D.kategoriler = D.kategoriler.filter(x => x.id !== id); delete D.butceler[id]; kaydet(); ciz(); kategorilerSayfasi();
    aniTost(`"${k.ad}" silindi.`, () => { ani(); for (const [i, alt] of es) { i.kat = id; i.alt = alt; } kaydet(); }, kategorilerSayfasi); },
  // toplu düzenleme
  sechesap: () => { const l = secilenler(); if (!l.length) return tost("Önce işlem seç."); F = {tip: "liste"};
    sayfaAc(baslik("Hesabını değiştir") + `<div class="not" style="margin-top:0">Seçtiğin <b>${l.length} işlem</b> aşağıdaki hesaba taşınır. Transferlerde "nereden" hesabı değişir.</div><label>Yeni hesap</label><select id="t_hesap">${hesapSecenekleri(l[0].hesap)}</select><div class="dugmeler"><button class="dugme ana" data-a="sechesapuygula" style="flex:1">Uygula</button></div>`); },
  sechesapuygula: () => { const h = $("#t_hesap").value, l = secilenler().filter(i => i.hesap !== h && i.hedef !== h), atla = secilenler().filter(i => i.hedef === h).length; if (!l.length) { sayfaKapat(); return tost(atla ? "Transferin iki ucu aynı hesap olamaz; değişen olmadı." : "Hepsi zaten bu hesapta."); }
    const geri = geriAlici(l, ["hesap"]); for (const i of l) i.hesap = h; S.secim = null; kaydet(); sayfaKapat(); ciz(); tost(`${l.length} işlem ${hesap(h).ad} hesabına taşındı.` + (atla ? ` ${atla} transfer atlandı.` : ""), "Geri al", geri); },
  secetiket: () => { const l = secilenler(); if (!l.length) return tost("Önce işlem seç."); F = {tip: "liste"}; const var_ = [...new Set(l.reduce((t, i) => t.concat(i.etiket || []), []))];
    sayfaAc(baslik("Etiket ekle ya da kaldır") + `<div class="not" style="margin-top:0">Seçtiğin <b>${l.length} işleme</b> eklenir; var olan etiketleri durur.</div><label>Etiketler</label><input type="text" id="t_etiket" placeholder="örn. tatil, ev tadilatı">
      ${tumEtiketler().length ? `<div class="cipler" style="flex-wrap:wrap;margin-top:10px">${tumEtiketler().slice(0, 12).map(t => `<button class="cip" data-a="tetiket" data-v="${e(t.ad)}">#${e(t.ad)}</button>`).join("")}</div>` : ""}
      <div class="dugmeler"><button class="dugme ana" data-a="secetiketle" style="flex:1">Ekle</button>${var_.length ? '<button class="dugme" data-a="secetiketkaldir" style="flex:1">Yazdıklarımı kaldır</button>' : ""}</div>
      ${var_.length ? `<div class="not">Seçtiklerinde olan etiketler: ${var_.map(x => "#" + e(x)).join(" ")}</div>` : ""}`); },
  secetiketkaldir: () => { const y = etiketCoz($("#t_etiket").value), l = secilenler().filter(i => (i.etiket || []).some(x => y.includes(x))); if (!y.length) return tost("Kaldırılacak etiketi yaz ya da aşağıdan seç."); if (!l.length) return tost("Seçtiklerinde bu etiket yok.");
    const geri = geriAlici(l, ["etiket"]); for (const i of l) i.etiket = i.etiket.filter(x => !y.includes(x)); S.secim = null; kaydet(); sayfaKapat(); ciz(); tost(l.length + " işlemden etiket kaldırıldı.", "Geri al", geri); },
  // kayıtlı aramalar
  aramakaydet: () => { const s = aramaSimdi(); if (!Object.keys(s).some(k => k !== "tur")) return tost("Önce bir şey ara ya da süzgeç seç."); const l = D.ayar.aramalar = D.ayar.aramalar || []; if (l.some(x => aramaAyni(x, s))) return tost("Bu arama zaten kayıtlı."); if (l.length >= 12) return tost("En çok 12 arama kaydedilir; birini sil.");
    s.ad = aramaAdi(s); l.push(s); kaydet(); ciz(); tost("Arama kaydedildi: " + s.ad); },
  aramaac: d => { const x = (D.ayar.aramalar || [])[+d.j]; if (!x) return; if (aramaAyni(x, aramaSimdi())) { for (const a of ARAMA_ALAN) S[a] = a === "tur" ? "tumu" : ""; S.gelismis = false; return ciz(); }
    for (const a of ARAMA_ALAN) S[a] = x[a] || (a === "tur" ? "tumu" : ""); if (S.fkat && !D.kategoriler.some(k => k.id === S.fkat)) S.fkat = ""; if (S.fhesap && !D.hesaplar.some(h => h.id === S.fhesap)) S.fhesap = ""; S.gelismis = !!(x.ft1 || x.ft2 || x.fmin || x.fmax); S.gun = 0; S.gorunum = "liste"; ciz(); },
  aramasil: d => { const l = D.ayar.aramalar || [], x = l[+d.j]; if (!x) return; l.splice(+d.j, 1); kaydet(); ciz(); tost("Kayıtlı arama silindi.", "Geri al", () => { (D.ayar.aramalar = D.ayar.aramalar || []).splice(+d.j, 0, x); kaydet(); ciz(); }); },
  // içe aktarma
  iceaktar: iceAktarSayfasi, csvdosya: () => Y.dosyaSec(),
  csvpano: () => { const m = Y.panoOku(); if (!m || !m.trim()) return tost("Pano boş. Önce Excel'de tabloyu seçip kopyala."); if (!csvGibi(m)) return tost("Panodaki yazı tablo gibi görünmüyor; tarih ve tutar sütunu olmalı."); csvIceBasla(m); },
  csvgenis: () => { S.csv.genis = true; csvIceSayfasi(); }, csvbaslik: () => { S.csv.baslikVar = !S.csv.baslikVar; csvIceSayfasi(); }, csvcift: () => { S.csv.cift = !S.csv.cift; csvIceSayfasi(); },
  csvaktar: () => { const c = S.csv; if (!c) return; const r = csvIceAktar(csvSatirlar(c.tablo, c), c.cift); if (!r.n) return tost("Alınacak işlem yok.");
    D.ayar.sonIc = {ic: r.ic, n: r.n, z: Date.now()}; S.csv = null; kaydet(); sayfaKapat(); ciz(); tost(r.n + " işlem eklendi.", "Geri al", () => { csvGeriAl(r.ic); delete D.ayar.sonIc; kaydet(); ciz(); tost("İçe aktarılanlar geri alındı."); }); },
  csvgerial: () => { const s = D.ayar.sonIc; if (!s || !confirm(`Son aktarımla gelen ${s.n} işlem silinsin mi?`)) return; const n = csvGeriAl(s.ic); delete D.ayar.sonIc; kaydet(); ciz(); iceAktarSayfasi(); tost(n + " işlem silindi."); },
  geriyuklegeri: () => { if (confirm("Az önce yüklenen yedek bırakılıp önceki kayıtlarına dönülsün mü?")) geriYuklemeyiGeriAl(); },
});
document.addEventListener("input", ev => { if (ev.target.id === "ara" && $("#aramalar")) $("#aramalar").innerHTML = kayitliAramalar();
  if (ev.target.id === "bp_aylik") { S.bpAylik = ev.target.value; const c = $("#bp_sonuc"); if (c) c.innerHTML = borcPlanYazi(borcTablosu()); } });
document.addEventListener("change", ev => { if (ev.target.dataset.degis === "csv" && S.csv) { for (const a of Object.keys(CSV_ALAN)) { const g = $("#c_" + a); if (g) S.csv.es[a] = +g.value; } S.csv.hesap = $("#c_hesapsec").value; S.csv.arti = $("#c_arti").value; csvIceSayfasi(); } });

yukle();
if (D.ayar.gorulenArayuz == null) D.ayar.gorulenArayuz = D.islemler.length ? 0 : ARAYUZ_SURUM;      // yeni kurulumda "yenilikler" çıkmaz
ciz();
bildirimCek();
if (D.ayar.pin) kilitle();
if (Y.smsModu() && Y.smsIzinVar()) smsTara(true);
try { Y.widget(JSON.stringify(widgetOzeti())); } catch (x) {}
