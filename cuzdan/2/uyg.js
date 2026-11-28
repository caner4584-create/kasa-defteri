"use strict";
/* Tatlı Cüzdan — arayüz. Veri ve hesaplar veri.js'te. */

const $ = s => document.querySelector(s);
const e = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const S = {sekme: "ozet", ay: ayAnahtar(Date.now()), tur: "tumu", arama: "", acik: {}, gorunum: "liste", gun: 0, donem: "ay", arka: 0};
let F = null;                      // açık formun durumu

const SEKMELER = [
  ["ozet", "Özet", '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>'],
  ["islemler", "İşlemler", '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>'],
  null,
  ["planli", "Sabitler", '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'],
  ["analiz", "Analiz", '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'],
];

function tost(m) {
  const t = $("#tost"); t.textContent = m; t.hidden = false;
  clearTimeout(tost._z); tost._z = setTimeout(() => { t.hidden = true; }, 2600);
}

// ---------------------------------------------------------------- çizim
function ciz() {
  $("#alt").innerHTML = SEKMELER.map(s => s ? `<button data-a="sekme" data-s="${s[0]}" class="${S.sekme === s[0] ? "secili" : ""}"><svg viewBox="0 0 24 24">${s[2]}</svg>${s[1]}</button>` : '<div class="bosluk"></div>').join("")
    + `<button data-a="sekme" data-s="daha" class="${S.sekme === "daha" ? "secili" : ""}"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>Daha</button>`;
  $("#uyg").innerHTML = ({ozet, islemler, planli, analiz, daha})[S.sekme]();
}

const aySec = () => `<div class="aysec"><button data-a="ay" data-n="-1">‹</button><span>${ayAdi(S.ay)}</span><button data-a="ay" data-n="1">›</button></div>`;
const ust = baslik => `<div class="ust"><h1>${baslik}</h1>${aySec()}</div>`;

function islemSatiri(i) {
  const tr = i.t === "transfer", k = tr ? null : kat(i.kat);
  const baslik = tr ? hesap(i.hesap).ad + " → " + hesap(i.hedef).ad : (i.isyeri || i.not || k.ad);
  const alt = tr ? "Transfer" + (i.not ? " · " + i.not : "") : k.ad + (i.alt ? " › " + i.alt : "") + " · " + hesap(i.hesap).ad;
  const d = new Date(i.zaman);
  const isaret = i.t === "gelir" ? "+" : i.t === "gider" ? "−" : "";
  const tutar = tlMi(i) ? para(i.tutar) : _pf.format(i.tutar) + " " + i.pb;
  return `<div class="satir" data-a="duzenle" data-id="${i.id}"><div class="ikon">${tr ? "⇄" : k.ikon}</div>
    <div class="orta"><b>${e(baslik)}${i.kaynak === "sms" ? '<span class="rozet">SMS</span>' : i.planId ? '<span class="rozet">sabit</span>' : ""}${i.taksit ? `<span class="rozet">${i.taksit.sira}/${i.taksit.toplam}</span>` : ""}</b><small>${e(alt)}</small></div>
    <div class="sag ${i.t}">${isaret}${tutar}<small>${d.toLocaleTimeString("tr-TR", {hour: "2-digit", minute: "2-digit"})}</small></div></div>`;
}

function planSatiri(x, k, dugmeli) {
  const p = x.p, tk = planTaksit(p, k);
  const durum = x.durum === "odendi" ? '<span class="rozet yesil">ödendi</span>'
    : x.durum === "gecikti" ? `<span class="rozet kirmizi">${-x.kalanGun} gün gecikti</span>`
    : `<span class="rozet ${x.kalanGun <= 3 ? "sari" : ""}">${x.kalanGun === 0 ? "bugün" : x.kalanGun + " gün"}</span>`;
  return `<div class="satir"><div class="ikon" data-a="planduzenle" data-id="${p.id}">${kat(p.kat).ikon}</div>
    <div class="orta" data-a="planduzenle" data-id="${p.id}"><b>${e(p.ad)}${durum}</b>
      <small>Her ayın ${p.gun}. günü · ${e(hesap(p.hesap).ad)}${tk ? " · taksit " + tk.sira + "/" + tk.toplam : ""}</small></div>
    <div class="sag ${p.t}">${para(x.odeme ? x.odeme.tutar : p.tutar)}
      ${dugmeli ? (x.odeme ? `<small><button class="dugme kucuk" data-a="plangeri" data-id="${p.id}">Geri al</button></small>`
                           : `<small><button class="dugme kucuk ana" data-a="planode" data-id="${p.id}">Ödendi</button></small>`) : ""}</div></div>`;
}

function butceSatiri(b) {
  const ad = b.id === "_toplam" ? "Toplam bütçe" : kat(b.id).ikon + " " + kat(b.id).ad;
  const renk = b.oran >= 1 ? "var(--gider)" : b.oran >= .8 ? "var(--uyari)" : "var(--vurgu)";
  return `<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;font-size:13px"><span>${e(ad)}</span>
    <span class="${b.oran >= 1 ? "gider" : "solgun"}">${kisa(b.harcanan)} / ${kisa(b.limit)}${b.oran >= 1 ? " · " + kisa(b.harcanan - b.limit) + " aşıldı" : ""}</span></div>
    <div class="cubuk"><i style="width:${Math.min(100, b.oran * 100)}%;background:${renk}"></i></div></div>`;
}

// ---- grafikler (SVG) ----
function halka(dokum, toplam) {
  if (!dokum.length) return '<div class="bos">Bu ayda gider yok.</div>';
  const r = 54, c = 2 * Math.PI * r; let ofs = 0;
  const dilim = dokum.map(o => { const u = o.tutar / toplam * c; const s = `<circle r="${r}" cx="80" cy="80" fill="none" stroke="${katRenk(o.id)}" stroke-width="20" stroke-dasharray="${Math.max(u - 1.5, .5)} ${c}" stroke-dashoffset="${-ofs}" transform="rotate(-90 80 80)"/>`; ofs += u; return s; }).join("");
  const efs = dokum.slice(0, 8).map(o => `<div><i style="background:${katRenk(o.id)}"></i><span>${e(kat(o.id).ad)}</span><b>%${Math.round(o.tutar / toplam * 100)}</b></div>`).join("");
  return `<div style="display:flex;align-items:center;gap:14px"><svg class="grafik" viewBox="0 0 160 160" style="flex:0 0 132px;width:132px">${dilim}
    <text x="80" y="76" text-anchor="middle" fill="#8E97A6" font-size="10">Gider</text><text x="80" y="93" text-anchor="middle" fill="#E9ECF1" font-size="14" font-weight="600">${kisa(toplam)}</text></svg>
    <div class="efsane" style="flex:1;grid-template-columns:1fr;margin:0">${efs}</div></div>`;
}

function sutunlar(seri) {
  const enCok = Math.max(1, ...seri.map(s => Math.max(s.gelir, s.gider))), G = 320, Y2 = 120, gen = G / seri.length;
  const b = seri.map((s, j) => {
    const x = j * gen + gen / 2, hg = s.gelir / enCok * Y2, hd = s.gider / enCok * Y2;
    return `<rect x="${x - 13}" y="${130 - hg}" width="11" height="${hg}" rx="3" fill="#3DD68C"/><rect x="${x + 2}" y="${130 - hd}" width="11" height="${hd}" rx="3" fill="#FF6B6B"/>
      <text x="${x}" y="146" text-anchor="middle" fill="${s.ay === S.ay ? "#E9ECF1" : "#8E97A6"}" font-size="10">${AYLAR[+s.ay.slice(5) - 1].slice(0, 3)}</text>`;
  }).join("");
  return `<svg class="grafik" viewBox="0 0 ${G} 152"><line x1="0" y1="130" x2="${G}" y2="130" stroke="#2A313D"/>${b}</svg>
    <div class="efsane"><div><i style="background:#3DD68C"></i><span>Gelir</span></div><div><i style="background:#FF6B6B"></i><span>Gider</span></div></div>`;
}

function cizgiler(bu, onceki) {
  const enCok = Math.max(1, ...bu.filter(v => v != null), ...onceki.filter(v => v != null)), G = 320, Y2 = 110, n = Math.max(bu.length, onceki.length);
  const yol = d => { let s = ""; d.forEach((v, j) => { if (v != null) s += (s ? "L" : "M") + (j / (n - 1) * G).toFixed(1) + " " + (118 - v / enCok * Y2).toFixed(1); }); return s; };
  return `<svg class="grafik" viewBox="0 0 ${G} 134"><line x1="0" y1="118" x2="${G}" y2="118" stroke="#2A313D"/>
    <path d="${yol(onceki)}" fill="none" stroke="#5A6474" stroke-width="2" stroke-dasharray="4 4"/><path d="${yol(bu)}" fill="none" stroke="#FF6B6B" stroke-width="2.5" stroke-linejoin="round"/>
    <text x="0" y="131" fill="#8E97A6" font-size="10">1</text><text x="${G}" y="131" text-anchor="end" fill="#8E97A6" font-size="10">${n}</text></svg>
    <div class="efsane"><div><i style="background:#FF6B6B"></i><span>${ayAdi(S.ay)}</span></div><div><i style="background:#5A6474"></i><span>${ayAdi(ayKaydir(S.ay, -1))}</span></div></div>`;
}

// ---------------------------------------------------------------- ekranlar
function ozet() {
  const o = ayOzeti(S.ay), il = ayIslemleri(S.ay), dokum = kategoriDokumu(il, "gider");
  const buAy = ayAnahtar(Date.now()), th = aySonuTahmini(S.ay);
  const planlar = ayPlanlari(S.ay), bekleyen = planlar.filter(x => x.durum !== "odendi");
  const butceler = butceDurumu(S.ay), son = [...il].sort((a, b) => b.zaman - a.zaman).slice(0, 6);
  const gecen = ayOzeti(ayKaydir(S.ay, -1)).gider;
  const fark = gecen > 0 && S.ay !== buAy ? ` · önceki ay ${kisa(gecen)}` : "";
  return ust("Tatlı Cüzdan") + (D._bozuk ? '<div class="kart uyari">Kayıt dosyası okunamadı; boş başlatıldı. Yedeğin varsa Daha → Yedekten geri yükle.</div>' : "") + `
  <div class="kart"><small class="solgun">${ayAdi(S.ay)} gideri</small><div class="buyuk">${para(o.gider)}</div>
    <div class="solgun" style="font-size:13px">${il.filter(i => i.t === "gider").length} gider${fark}${th ? ` · ay sonu tahmini <b style="color:var(--yazi)">${kisa(th.tahmin)}</b>` : ""}</div>
    ${butceler.filter(b => b.id === "_toplam").map(butceSatiri).join("")}</div>
  <div class="uclu" style="margin-top:10px"><div class="kutu"><small>Gelir</small><b class="gelir">${kisa(o.gelir)}</b></div>
    <div class="kutu"><small>Gider</small><b class="gider">${kisa(o.gider)}</b></div>
    <div class="kutu"><small>Net</small><b class="${o.net < 0 ? "gider" : ""}">${o.net < 0 ? "−" : ""}${kisa(Math.abs(o.net))}</b></div></div>
  <h2>Hesaplar <span style="float:right;text-transform:none;letter-spacing:0">Toplam ${para(toplamVarlik())}</span></h2>
  <div class="cipler">${D.hesaplar.map(h => { const b = hesapBakiye(h.id); return `<div class="kutu" style="flex:0 0 auto;min-width:128px" data-a="hesapduzenle" data-id="${h.id}"><small>${HESAP_IKON[h.tur] || "•"} ${e(h.ad)}</small><b class="${b < 0 ? "gider" : ""}">${b < 0 ? "−" : ""}${para(Math.abs(b))}</b></div>`; }).join("")}</div>
  ${(() => { const bo = borcOzeti(); return bo.alacak + bo.borc > 0.5 ? `<div class="not" data-a="borclar">Alacakların ${para(bo.alacak)} · borçların ${para(bo.borc)} ›</div>` : ""; })()}
  ${kartlarKarti()}
  ${bekleyen.length ? `<h2>Bekleyen sabit ödemeler</h2><div class="kart" style="padding:4px 14px">${bekleyen.slice(0, 4).map(x => planSatiri(x, S.ay, true)).join("")}</div>` : ""}
  <h2>Harcama dağılımı</h2><div class="kart">${halka(dokum, o.gider)}</div>
  ${butceler.filter(b => b.id !== "_toplam").length ? `<h2>Bütçeler</h2><div class="kart" style="padding:4px 14px">${butceler.filter(b => b.id !== "_toplam").slice(0, 4).map(butceSatiri).join("")}</div>` : ""}
  ${D.hedefler.length ? `<h2>Birikim hedefleri</h2><div class="kart" style="padding:4px 14px" data-a="hedefler">${D.hedefler.slice(0, 3).map(hedefSatiri).join("")}</div>` : ""}
  <h2>Son işlemler</h2><div class="kart" style="padding:4px 14px">${son.length ? son.map(islemSatiri).join("") : '<div class="bos">Henüz işlem yok.<br>Alttaki + ile ilk gelirini ya da giderini ekle.</div>'}</div>
  ${son.length ? '<div class="dugmeler"><button class="dugme" data-a="sekme" data-s="islemler">Bütün işlemler</button></div>' : ""}`;
}

function kartlarKarti() {
  const kl = D.hesaplar.filter(h => h.tur === "kart" && (h.limit > 0 || h.kesim >= 1));
  if (!kl.length) return "";
  return `<h2>Kredi kartları</h2><div class="kart" style="padding:4px 14px">${kl.map(h => { const d = kartDurumu(h);
    const so = d.sonOdeme ? new Date(d.sonOdeme) : null;
    return `<div class="satir" data-a="hesapduzenle" data-id="${h.id}"><div class="ikon">💳</div><div class="orta"><b>${e(h.ad)}</b>
      <small>${d.donem != null ? "Bu dönem " + kisa(d.donem) : "Kesim günü tanımlı değil"}</small>
      ${so ? `<small class="${d.borc > 0.5 && d.kalanGun <= 3 ? "gider" : ""}">Son ödeme ${so.getDate()} ${AYLAR[so.getMonth()]}${d.borc > 0.5 ? " · " + (d.kalanGun < 0 ? "geçti" : d.kalanGun === 0 ? "bugün" : d.kalanGun + " gün kaldı") : ""}</small>` : ""}
      ${h.limit > 0 ? `<div class="cubuk"><i style="width:${Math.min(100, d.borc / h.limit * 100)}%;background:${d.borc / h.limit > .8 ? "var(--gider)" : "var(--transfer)"}"></i></div>` : ""}</div>
      <div class="sag gider">${para(d.borc)}<small>${h.limit > 0 ? "kalan limit " + kisa(d.limitKalan) : "borç"}</small></div></div>`; }).join("")}</div>`;
}
function hedefSatiri(h) {
  const oran = h.hedef > 0 ? Math.min(1, h.biriken / h.hedef) : 0;
  return `<div style="padding:10px 0;border-bottom:1px solid var(--cizgi)" data-a="hedefduzenle" data-id="${h.id}"><div style="display:flex;justify-content:space-between"><span>${e(h.ikon || "🎯")} ${e(h.ad)}</span>
    <span class="solgun">${kisa(h.biriken)} / ${kisa(h.hedef)} · %${Math.round(oran * 100)}</span></div><div class="cubuk"><i style="width:${oran * 100}%"></i></div></div>`;
}

function takvim() {
  const k = S.ay, n = aydakiGun(k), ilk = (new Date(+k.slice(0, 4), +k.slice(5) - 1, 1).getDay() + 6) % 7, g = {}, ge = {};
  for (const i of ayIslemleri(k)) { if (!tlMi(i)) continue; const d = new Date(i.zaman).getDate(); if (i.t === "gider") g[d] = (g[d] || 0) + i.tutar; else if (i.t === "gelir") ge[d] = (ge[d] || 0) + i.tutar; }
  const enCok = Math.max(1, ...Object.values(g)), bugun = ayAnahtar(Date.now()) === k ? new Date().getDate() : 0;
  let h = '<div class="takvim">' + ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"].map(x => `<div class="tg">${x}</div>`).join("") + "<div></div>".repeat(ilk);
  for (let d = 1; d <= n; d++) {
    const v = g[d] || 0;
    h += `<div class="th ${S.gun === d ? "secili" : ""} ${bugun === d ? "bugun" : ""}" data-a="gun" data-g="${d}" style="background:rgba(255,107,107,${v ? (.1 + .5 * v / enCok).toFixed(2) : 0})"><b>${d}</b>${v ? `<small>${_kf.format(Math.round(v))}</small>` : ""}${ge[d] ? '<i></i>' : ""}</div>`;
  }
  return h + "</div>";
}

function islemListesi() {
  const ara = S.arama.toLocaleLowerCase("tr");
  const il = ayIslemleri(S.ay).filter(i => S.tur === "tumu" || i.t === S.tur).filter(i => !S.gun || new Date(i.zaman).getDate() === S.gun).filter(i => {
    if (!ara) return true;
    const m = [i.isyeri, i.not, i.alt, i.t === "transfer" ? "transfer" : kat(i.kat).ad, hesap(i.hesap).ad, String(i.tutar)].join(" ").toLocaleLowerCase("tr");
    return m.includes(ara);
  }).sort((a, b) => b.zaman - a.zaman);
  if (!il.length) return '<div class="bos">Bu görünümde işlem yok.</div>';
  let h = "", gun = "";
  const gunToplam = {};
  for (const i of il) if (tlMi(i)) gunToplam[gunAnahtar(i.zaman)] = (gunToplam[gunAnahtar(i.zaman)] || 0) + (i.t === "gelir" ? i.tutar : i.t === "gider" ? -i.tutar : 0);
  for (const i of il) {
    const g = gunAnahtar(i.zaman);
    if (g !== gun) {
      gun = g; const d = new Date(i.zaman), t = gunToplam[g] || 0;
      h += `<div class="gun"><span>${d.getDate()} ${AYLAR[d.getMonth()]} ${GUNLER[d.getDay()]}</span><span>${t > 0 ? "+" : t < 0 ? "−" : ""}${para(Math.abs(t))}</span></div>`;
    }
    h += islemSatiri(i);
  }
  return h;
}

function islemler() {
  const o = ayOzeti(S.ay);
  return ust("İşlemler") + `<input type="text" id="ara" placeholder="Ara: yer, kategori, tutar…" value="${e(S.arama)}">
  <div class="cipler" style="margin-top:10px">${[["tumu", "Tümü"], ["gider", "Gider " + kisa(o.gider)], ["gelir", "Gelir " + kisa(o.gelir)], ["transfer", "Transfer"]].map(c => `<button class="cip ${S.tur === c[0] ? "secili" : ""}" data-a="tur" data-t="${c[0]}">${c[1]}</button>`).join("")}</div>
  <div class="cipler" style="margin-top:6px"><button class="cip ${S.gorunum === "liste" ? "secili" : ""}" data-a="gorunum" data-g="liste">Liste</button><button class="cip ${S.gorunum === "takvim" ? "secili" : ""}" data-a="gorunum" data-g="takvim">Takvim</button>
    ${S.gun ? `<button class="cip secili" data-a="gun" data-g="0">${S.gun} ${AYLAR[+S.ay.slice(5) - 1]} ✕</button>` : ""}</div>
  ${S.gorunum === "takvim" ? takvim() : ""}
  <div id="liste">${islemListesi()}</div>`;
}

function planli() {
  const pl = ayPlanlari(S.ay), gid = pl.filter(x => x.p.t === "gider"), gel = pl.filter(x => x.p.t === "gelir");
  const top = l => l.reduce((t, x) => t + (x.odeme ? x.odeme.tutar : x.p.tutar), 0);
  const odenen = gid.filter(x => x.odeme).reduce((t, x) => t + x.odeme.tutar, 0);
  const pasif = D.planlar.filter(p => !planAktifMi(p, S.ay));
  return ust("Sabit ödemeler") + `
  <div class="uclu"><div class="kutu"><small>Aylık sabit gider</small><b class="gider">${kisa(top(gid))}</b></div>
    <div class="kutu"><small>Ödenen</small><b>${kisa(odenen)}</b></div>
    <div class="kutu"><small>Kalan</small><b class="${top(gid) - odenen > 0 ? "uyari" : ""}">${kisa(top(gid) - odenen)}</b></div></div>
  ${gid.length ? `<div class="cubuk" style="margin-top:10px"><i style="width:${top(gid) ? odenen / top(gid) * 100 : 0}%"></i></div>` : ""}
  <h2>Giderler</h2><div class="kart" style="padding:4px 14px">${gid.length ? gid.map(x => planSatiri(x, S.ay, true)).join("") : '<div class="bos">Kira, kredi taksiti, aidat, fatura, abonelik gibi her ay tekrarlayan ödemelerini ekle. Vadesi yaklaşınca burada ve özet ekranında görünür.</div>'}</div>
  ${gel.length ? `<h2>Sabit gelirler <span style="float:right;text-transform:none;letter-spacing:0">${kisa(top(gel))}</span></h2><div class="kart" style="padding:4px 14px">${gel.map(x => planSatiri(x, S.ay, true)).join("")}</div>` : ""}
  <div class="dugmeler"><button class="dugme ana" data-a="planyeni">+ Sabit ödeme ekle</button></div>
  ${pasif.length ? `<h2>Bu ayda geçerli olmayanlar</h2><div class="kart" style="padding:4px 14px">${pasif.map(p => `<div class="satir" data-a="planduzenle" data-id="${p.id}"><div class="ikon">${kat(p.kat).ikon}</div><div class="orta"><b>${e(p.ad)}</b><small>${p.aktif === false ? "Durduruldu" : ayAdi(p.bas) + (p.bitis ? " – " + ayAdi(p.bitis) : " başlangıçlı")}</small></div><div class="sag solgun">${para(p.tutar)}</div></div>`).join("")}</div>` : ""}`;
}

const donemSec = () => `<div class="cipler" style="margin-bottom:10px"><button class="cip ${S.donem === "ay" ? "secili" : ""}" data-a="donem" data-d="ay">Aylık</button><button class="cip ${S.donem === "yil" ? "secili" : ""}" data-a="donem" data-d="yil">Yıllık</button></div>`;
function analizYil() {
  const y = S.ay.slice(0, 4), il = yilIslemleri(y), seri = yilSerisi(y), dokum = kategoriDokumu(il, "gider"), gdokum = kategoriDokumu(il, "gelir");
  const gelir = seri.reduce((t, s) => t + s.gelir, 0), gider = seri.reduce((t, s) => t + s.gider, 0), dolu = seri.filter(s => s.gider > 0 || s.gelir > 0);
  const kutu = (a, b, c) => `<div class="kutu"><small>${a}</small><b class="${c || ""}">${b}</b></div>`;
  const enCok = Math.max(1, ...seri.map(s => Math.max(s.gelir, s.gider)));
  const cubuklar = seri.map((s, j) => `<rect x="${j * 26.6 + 3}" y="${130 - s.gelir / enCok * 120}" width="9" height="${s.gelir / enCok * 120}" rx="2" fill="#3DD68C"/><rect x="${j * 26.6 + 13}" y="${130 - s.gider / enCok * 120}" width="9" height="${s.gider / enCok * 120}" rx="2" fill="#FF6B6B"/><text x="${j * 26.6 + 12.5}" y="146" text-anchor="middle" fill="#8E97A6" font-size="9">${AYLAR[j].slice(0, 1)}</text>`).join("");
  const sat = (x, top) => `<div style="padding:9px 0;border-bottom:1px solid var(--cizgi)"><div style="display:flex;justify-content:space-between"><span>${kat(x.id).ikon} ${e(kat(x.id).ad)}</span><span>${para(x.tutar)} <span class="solgun">%${Math.round(x.tutar / top * 100)}</span></span></div><div class="cubuk"><i style="width:${x.tutar / top * 100}%;background:${katRenk(x.id)}"></i></div></div>`;
  return ust("Analiz") + donemSec() + `<div class="not" style="margin:0 0 8px">${y} yılı · yılı değiştirmek için ay okuyla ilerle</div>
  <div class="uclu">${kutu("Yıllık gelir", kisa(gelir), "gelir")}${kutu("Yıllık gider", kisa(gider), "gider")}${kutu("Net", (gelir - gider < 0 ? "−" : "") + kisa(Math.abs(gelir - gider)), gelir - gider < 0 ? "gider" : "")}</div>
  <div class="uclu" style="margin-top:8px">${kutu("Aylık ort. gider", dolu.length ? kisa(gider / dolu.length) : "—")}${kutu("Aylık ort. gelir", dolu.length ? kisa(gelir / dolu.length) : "—")}${kutu("Tasarruf oranı", gelir > 0 ? "%" + Math.round((gelir - gider) / gelir * 100) : "—")}</div>
  <h2>Aylar</h2><div class="kart"><svg class="grafik" viewBox="0 0 320 152"><line x1="0" y1="130" x2="320" y2="130" stroke="#2A313D"/>${cubuklar}</svg></div>
  <div class="kart" style="padding:4px 14px">${dolu.length ? seri.filter(s => s.gider > 0 || s.gelir > 0).map(s => `<div class="satir" data-a="ayagit" data-k="${s.ay}"><div class="orta"><b>${AYLAR[+s.ay.slice(5) - 1]}</b><small class="gelir">+${kisa(s.gelir)}</small></div><div class="sag gider">−${kisa(s.gider)}<small>net ${s.net < 0 ? "−" : ""}${kisa(Math.abs(s.net))}</small></div></div>`).join("") : '<div class="bos">Bu yılda işlem yok.</div>'}</div>
  <h2>Yıllık gider kategorileri</h2><div class="kart" style="padding:4px 14px">${dokum.length ? dokum.map(x => sat(x, gider)).join("") : '<div class="bos">Veri yok.</div>'}</div>
  ${gdokum.length ? `<h2>Yıllık gelir kaynakları</h2><div class="kart" style="padding:4px 14px">${gdokum.map(x => sat(x, gelir)).join("")}</div>` : ""}`;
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
  const kutu = (a, b, c) => `<div class="kutu"><small>${a}</small><b class="${c || ""}">${b}</b></div>`;
  const katSatir = (x, toplam, tur) => {
    const acik = S.acik[x.id], altlar = Object.entries(x.alt).sort((a, b) => b[1] - a[1]);
    const onceki = (kategoriDokumu(ayIslemleri(ayKaydir(S.ay, -1)), tur).find(y => y.id === x.id) || {tutar: 0}).tutar;
    const degisim = onceki > 0 ? Math.round((x.tutar / onceki - 1) * 100) : null;
    return `<div style="padding:9px 0;border-bottom:1px solid var(--cizgi)" data-a="katac" data-id="${x.id}">
      <div style="display:flex;justify-content:space-between;gap:8px"><span>${kat(x.id).ikon} ${e(kat(x.id).ad)}${degisim != null && Math.abs(degisim) >= 5 ? `<span class="rozet ${(degisim > 0) === (tur === "gider") ? "kirmizi" : "yesil"}">${degisim > 0 ? "▲" : "▼"} %${Math.abs(degisim)}</span>` : ""}</span>
        <span style="font-variant-numeric:tabular-nums">${para(x.tutar)} <span class="solgun">%${Math.round(x.tutar / toplam * 100)}</span></span></div>
      <div class="cubuk"><i style="width:${x.tutar / toplam * 100}%;background:${katRenk(x.id)}"></i></div>
      ${acik ? altlar.map(a => `<div style="display:flex;justify-content:space-between;font-size:13px;color:var(--solgun);padding:6px 0 0 26px"><span>${e(a[0])}</span><span>${para(a[1])}</span></div>`).join("") : ""}</div>`;
  };
  return ust("Analiz") + donemSec() + `
  <div class="uclu">${kutu("Gelir", kisa(o.gelir), "gelir")}${kutu("Gider", kisa(o.gider), "gider")}${kutu("Tasarruf oranı", o.gelir > 0 ? "%" + Math.round(o.net / o.gelir * 100) : "—", o.net < 0 ? "gider" : "")}</div>
  <h2>Son 6 ay</h2><div class="kart">${sutunlar(seri)}${ortalama > 0 ? `<div class="not">Önceki ayların ortalama gideri ${kisa(ortalama)}; bu ay ${o.gider >= ortalama ? "%" + Math.round((o.gider / ortalama - 1) * 100) + " üstünde" : "%" + Math.round((1 - o.gider / ortalama) * 100) + " altında"}.</div>` : ""}</div>
  <h2>Ay içi gidiş</h2><div class="kart">${cizgiler(birikimli(S.ay), birikimli(ayKaydir(S.ay, -1)))}
    ${th ? `<div class="not">Günde ortalama ${kisa(th.gunluk)} değişken harcama. Bu hızla ve bekleyen ${kisa(th.bekleyen)} sabit ödemeyle ay sonu tahmini <b style="color:var(--yazi)">${kisa(th.tahmin)}</b>.</div>` : ""}</div>
  <h2>Gider kategorileri</h2><div class="kart" style="padding:4px 14px">${dokum.length ? dokum.map(x => katSatir(x, o.gider, "gider")).join("") + '<div class="not" style="padding-bottom:8px">Alt kategorileri görmek için satıra dokun. Rozet önceki aya göre değişimi gösterir.</div>' : '<div class="bos">Bu ayda gider yok.</div>'}</div>
  ${gdokum.length ? `<h2>Gelir kaynakları</h2><div class="kart" style="padding:4px 14px">${gdokum.map(x => katSatir(x, o.gelir, "gelir")).join("")}</div>` : ""}
  <h2>Rakamlar</h2><div class="uclu">${kutu("Günlük ortalama", kisa(o.gider / gunSay))}${kutu("Sabit giderler", o.gider ? "%" + Math.round(sabit / o.gider * 100) : "—")}${kutu("İşlem sayısı", String(giderler.length))}</div>
  <div class="uclu" style="margin-top:8px">${kutu("En pahalı gün" + (enGun ? " · " + +enGun[0].slice(8) + " " + AYLAR[+enGun[0].slice(5, 7) - 1].slice(0, 3) : ""), enGun ? kisa(enGun[1]) : "—")}${kutu("En büyük gider", enBuyuk ? kisa(enBuyuk.tutar) : "—")}${kutu("Ortalama gider", giderler.length ? kisa(o.gider / giderler.length) : "—")}</div>
  <h2>Ödeme şekline göre</h2><div class="kart" style="padding:4px 14px">${Object.keys(hesaba).length ? Object.entries(hesaba).sort((a, b) => b[1] - a[1]).map(h => `<div class="satir"><div class="ikon">${HESAP_IKON[h[0]]}</div><div class="orta"><b>${{nakit: "Nakit", banka: "Havale / EFT / banka", kart: "Kredi kartı", dijital: "Mobil ödeme"}[h[0]]}</b></div><div class="sag">${para(h[1])}<small>%${Math.round(h[1] / o.gider * 100)}</small></div></div>`).join("") : '<div class="bos">Veri yok.</div>'}</div>
  <h2>En çok harcanan yerler</h2><div class="kart" style="padding:4px 14px">${yerler.length ? yerler.map(y => `<div class="satir"><div class="orta"><b>${e(y.ad)}</b><small>${y.adet} işlem</small></div><div class="sag">${para(y.tutar)}</div></div>`).join("") : '<div class="bos">Veri yok.</div>'}</div>`;
}

function daha() {
  const sms = Y.smsModu(), izin = sms && Y.smsIzinVar();
  const m = (a, baslik, alt, ikon) => `<div class="satir" data-a="${a}"><div class="ikon">${ikon}</div><div class="orta"><b>${baslik}</b><small>${alt}</small></div><div class="sag solgun">›</div></div>`;
  return `<div class="ust"><h1>Daha</h1></div>
  <h2>Düzen</h2><div class="kart" style="padding:4px 14px">
    ${m("hesaplar", "Hesaplar", D.hesaplar.length + " hesap · toplam " + para(toplamVarlik()), "👛")}
    ${m("kategoriler", "Kategoriler", D.kategoriler.length + " kategori, alt kategorileriyle", "🗂️")}
    ${m("butceler", "Bütçeler", Object.values(D.butceler).filter(x => x > 0).length + " bütçe tanımlı", "🎯")}
    ${m("borclar", "Borç ve alacak defteri", (() => { const b = borcOzeti(); return "Alacak " + kisa(b.alacak) + " · borç " + kisa(b.borc); })(), "🤝")}
    ${m("hedefler", "Birikim hedefleri", D.hedefler.length ? D.hedefler.length + " hedef" : "Tatil, araba, acil durum fonu…", "🏁")}</div>
  <h2>Güvenlik ve bildirim</h2><div class="kart" style="padding:4px 14px">
    ${m("kilit", "Uygulama kilidi", D.ayar.pin ? "Açık · 4 haneli şifreyle" : "Kapalı", "🔒")}
    ${m("hatirlat", "Ödeme hatırlatmaları", D.ayar.hatirlat ? "Açık · vadesinden bir gün önce ve vade günü" : "Kapalı", "🔔")}</div>
  <h2>Banka ve Vodafone Pay SMS'leri</h2><div class="kart" style="padding:4px 14px">
    ${sms ? (izin ? m("smstara", "SMS'leri şimdi tara", "Uygulama her açılışta kendisi de tarar", "📩")
                  : m("smsizin", "SMS okuma iznini ver", "Harcamalar SMS'ten kendiliğinden eklenir", "🔓")) : ""}
    ${m("pano", "Kopyalanan SMS'i ekle", "Banka SMS'ini kopyala, buraya dokun", "📋")}
    <div class="not" style="padding:8px 0">Mesajlar'da SMS'e basılı tutup Paylaş → Tatlı Cüzdan da diyebilirsin. Veriler yalnızca bu telefonda durur; uygulamanın internet izni yok.</div></div>
  <h2>Veri</h2><div class="kart" style="padding:4px 14px">
    ${m("csv", "Excel'e aktar", ayAdi(S.ay) + " işlemleri, İndirilenler klasörüne", "📊")}
    ${m("yedek", "Yedek al", "Bütün veriler tek dosya olarak İndirilenler'e", "💾")}
    ${m("geriyukle", "Yedekten geri yükle", "Daha önce aldığın yedek dosyasını seç", "♻️")}</div>
  <div class="not" style="text-align:center;margin-top:18px">Tatlı Cüzdan ${e(Y.surum())} · arayüz ${ARAYUZ_SURUM} · ${D.islemler.length} işlem<br>${e(yerel("guncellemeDurumu") || "")}</div>`;
}

// ---------------------------------------------------------------- alt sayfa (form)
function sayfaAc(html) { $("#sayfa").innerHTML = html; $("#sayfa").hidden = false; $("#perde").hidden = false; $("#sayfa").scrollTop = 0; }
function sayfaKapat() { $("#sayfa").hidden = true; $("#perde").hidden = true; F = null; if (S.guncelle) { yenidenAc(); } }
const baslik = t => `<h3>${t}<button data-a="kapat">✕</button></h3>`;
const tarihDeger = t => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const hesapSecenekleri = sec => D.hesaplar.map(h => `<option value="${h.id}" ${h.id === sec ? "selected" : ""}>${HESAP_IKON[h.tur] || ""} ${e(h.ad)}</option>`).join("");

function islemFormu(i) {
  F = i ? {tip: "islem", id: i.id, t: i.t, tutar: String(i.tutar).replace(".", ","), kat: i.kat, alt: i.alt || "", hesap: i.hesap, hedef: i.hedef || "", tarih: tarihDeger(i.zaman), not: i.isyeri || i.not || "", asil: i}
        : {tip: "islem", t: "gider", tutar: "", kat: "", alt: "", hesap: D.ayar.sonHesap && D.hesaplar.some(h => h.id === D.ayar.sonHesap) ? D.ayar.sonHesap : D.hesaplar[0].id, hedef: (D.hesaplar[1] || D.hesaplar[0]).id, tarih: tarihDeger(Date.now()), not: "", taksit: "1"};
  islemFormuCiz();
}
function islemFormuCiz() {
  const tr = F.t === "transfer", kl = D.kategoriler.filter(k => k.tur === F.t), secili = kl.find(k => k.id === F.kat);
  sayfaAc(baslik(F.id ? "İşlemi düzenle" : "Yeni işlem") + `
  <div class="tursec">${[["gider", "Gider"], ["gelir", "Gelir"], ["transfer", "Transfer"]].map(t => `<button data-a="ftur" data-t="${t[0]}" class="${F.t === t[0] ? "secili" : ""}">${t[1]}</button>`).join("")}</div>
  ${!F.id && !tr && sikKullanilanlar(F.t).length ? `<label>Sık kullanılanlar</label><div class="cipler">${sikKullanilanlar(F.t).map((x, j) => `<button class="cip" data-a="fsik" data-j="${j}">${kat(x.kat).ikon} ${e(x.not || x.alt || kat(x.kat).ad)}</button>`).join("")}</div>` : ""}
  <label>Tutar (₺)</label><input type="text" inputmode="decimal" id="f_tutar" class="tutargir ${F.t}" placeholder="0,00" value="${e(F.tutar)}">
  ${tr ? "" : `<label>Kategori</label><div class="katizgara">${kl.map(k => `<button data-a="fkat" data-id="${k.id}" class="${F.kat === k.id ? "secili" : ""}"><span>${k.ikon}</span><em>${e(k.ad)}</em></button>`).join("")}</div>
    ${secili && secili.alt.length ? `<label>Alt kategori</label><div class="cipler">${secili.alt.map(a => `<button class="cip ${F.alt === a ? "secili" : ""}" data-a="falt" data-v="${e(a)}">${e(a)}</button>`).join("")}</div>` : ""}`}
  <div class="iki"><div><label>${tr ? "Nereden" : F.t === "gelir" ? "Hangi hesaba" : "Nereden ödendi"}</label><select id="f_hesap">${hesapSecenekleri(F.hesap)}</select></div>
    <div>${tr ? `<label>Nereye</label><select id="f_hedef">${hesapSecenekleri(F.hedef)}</select>` : `<label>Tarih</label><input type="date" id="f_tarih" value="${F.tarih}">`}</div></div>
  ${tr ? `<label>Tarih</label><input type="date" id="f_tarih" value="${F.tarih}">` : ""}
  ${!F.id && F.t === "gider" && hesap(F.hesap).tur === "kart" ? `<label>Taksit</label><select id="f_taksit">${[1, 2, 3, 4, 5, 6, 9, 12, 18, 24, 36].map(n => `<option value="${n}" ${+F.taksit === n ? "selected" : ""}>${n === 1 ? "Tek çekim" : n + " taksit"}</option>`).join("")}</select>` : ""}
  <label>${tr ? "Not" : "Açıklama (yer, kişi, not)"}</label><input type="text" id="f_not" placeholder="${tr ? "örn. ATM'den çekim" : F.t === "gelir" ? "örn. Kasım maaşı" : "örn. Migros, elektrik faturası"}" value="${e(F.not)}">
  ${F.asil && F.asil.govde ? `<label>Kaynak SMS</label><div class="not" style="margin:0">${e(F.asil.govde)}</div>` : ""}
  ${F.asil && F.asil.taksit ? `<div class="not">Taksitli alışverişin ${F.asil.taksit.sira}. taksiti (${F.asil.taksit.toplam} taksit). Silersen bütün taksitleri silmek isteyip istemediğin sorulur.</div>` : ""}
  <div class="dugmeler"><button class="dugme ana" data-a="fkaydet" style="flex:1">${F.id ? "Kaydet" : "Ekle"}</button>${F.id ? '<button class="dugme tehlike" data-a="fsil">Sil</button>' : ""}</div>`);
}
function formOku() {
  for (const a of ["tutar", "hesap", "hedef", "tarih", "not", "ad", "gun", "bas", "taksit", "kat", "alt", "tur", "bakiye", "ikon", "altlar", "limit", "kesim", "sonodeme", "kisi", "yon", "vade", "hedeftutar", "biriken"]) {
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
  const tutar = sayi(F.tutar);
  if (!(tutar > 0)) return tost("Tutarı yaz.");
  if (F.t !== "transfer" && !F.kat) return tost("Kategori seç.");
  if (F.t === "transfer" && F.hesap === F.hedef) return tost("Transferde iki hesap farklı olmalı.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(F.tarih)) return tost("Tarihi seç.");
  const eski = F.asil;
  const yeni = {t: F.t, tutar, kat: F.t === "transfer" ? "" : F.kat, alt: F.t === "transfer" ? "" : F.alt, hesap: F.hesap,
                hedef: F.t === "transfer" ? F.hedef : "", zaman: zamanDeger(F.tarih, eski && eski.zaman)};
  if (eski) {
    const katDegisti = eski.kat !== yeni.kat || (eski.alt || "") !== yeni.alt;
    Object.assign(eski, yeni);
    if (eski.kaynak === "sms") eski.isyeri = F.not; else { eski.not = F.not; eski.isyeri = F.not; }
    if (katDegisti && eski.t === "gider") { const n = isyeriKurali(eski, yeni.kat, yeni.alt); if (n) tost(`${n} benzer işlem de ${kat(yeni.kat).ad} oldu; bundan sonra hep böyle.`); }
    kaydet();
  } else {
    const n = F.t === "gider" && hesap(F.hesap).tur === "kart" ? (parseInt(F.taksit, 10) || 1) : 1;
    if (n > 1) taksitliEkle({...yeni, not: F.not, isyeri: F.not, kaynak: "elle"}, n);
    else islemEkle({...yeni, not: F.not, isyeri: F.not, kaynak: "elle"});
    D.ayar.sonHesap = F.hesap;
    S.ay = ayAnahtar(yeni.zaman);
    tost(n > 1 ? `${n} taksit olarak eklendi; her ay ${para(Math.floor(tutar / n * 100) / 100)}.` : F.t === "gelir" ? "Gelir eklendi." : F.t === "gider" ? "Gider eklendi." : "Transfer eklendi.");
  }
  sayfaKapat(); ciz();
}

function planFormu(p) {
  const tk = p && p.bitis ? planTaksit(p, p.bitis).toplam : "";
  F = p ? {tip: "plan", id: p.id, ad: p.ad, t: p.t, tutar: String(p.tutar).replace(".", ","), kat: p.kat, alt: p.alt || "", hesap: p.hesap, gun: String(p.gun), bas: p.bas, taksit: String(tk), aktif: p.aktif !== false}
        : {tip: "plan", ad: "", t: "gider", tutar: "", kat: "konut", alt: "Kira", hesap: (D.hesaplar.find(h => h.tur === "banka") || D.hesaplar[0]).id, gun: "1", bas: ayAnahtar(Date.now()), taksit: "", aktif: true};
  planFormuCiz();
}
function planFormuCiz() {
  const kl = D.kategoriler.filter(k => k.tur === F.t), secili = kl.find(k => k.id === F.kat) || kl[0];
  if (secili && secili.id !== F.kat) { F.kat = secili.id; F.alt = ""; }
  sayfaAc(baslik(F.id ? "Sabit ödemeyi düzenle" : "Yeni sabit ödeme") + `
  <div class="tursec" style="grid-template-columns:1fr 1fr">${[["gider", "Sabit gider"], ["gelir", "Sabit gelir"]].map(t => `<button data-a="ptur" data-t="${t[0]}" class="${F.t === t[0] ? "secili" : ""}">${t[1]}</button>`).join("")}</div>
  <label>Ad</label><input type="text" id="f_ad" placeholder="${F.t === "gider" ? "örn. Ev kirası, konut kredisi, aidat" : "örn. Maaş, kira geliri"}" value="${e(F.ad)}">
  <div class="iki"><div><label>Aylık tutar (₺)</label><input type="text" inputmode="decimal" id="f_tutar" placeholder="0,00" value="${e(F.tutar)}"></div>
    <div><label>Ayın kaçında</label><select id="f_gun">${Array.from({length: 31}, (_, j) => `<option ${+F.gun === j + 1 ? "selected" : ""}>${j + 1}</option>`).join("")}</select></div></div>
  <div class="iki"><div><label>Kategori</label><select id="f_kat" data-degis="pkat">${kl.map(k => `<option value="${k.id}" ${k.id === F.kat ? "selected" : ""}>${k.ikon} ${e(k.ad)}</option>`).join("")}</select></div>
    <div><label>Alt kategori</label><select id="f_alt"><option value="">—</option>${(secili ? secili.alt : []).map(a => `<option ${a === F.alt ? "selected" : ""}>${e(a)}</option>`).join("")}</select></div></div>
  <label>${F.t === "gider" ? "Hangi hesaptan" : "Hangi hesaba"}</label><select id="f_hesap">${hesapSecenekleri(F.hesap)}</select>
  <div class="iki"><div><label>İlk ay</label><input type="month" id="f_bas" value="${F.bas}"></div>
    <div><label>Kaç ay (taksit)</label><input type="text" inputmode="numeric" id="f_taksit" placeholder="boş = süresiz" value="${e(F.taksit)}"></div></div>
  <div class="not">Kredi ve taksitlerde ay sayısını yaz; son taksitten sonra kendiliğinden biter. Kira, aidat gibi süresiz ödemelerde boş bırak. Tutarı değişen faturalarda ortalamayı yaz; "Ödendi" derken gerçek tutarı girebilirsin.</div>
  <div class="dugmeler"><button class="dugme ana" data-a="pkaydet" style="flex:1">${F.id ? "Kaydet" : "Ekle"}</button>
    ${F.id ? `<button class="dugme" data-a="pdurdur">${F.aktif ? "Durdur" : "Sürdür"}</button><button class="dugme tehlike" data-a="psil">Sil</button>` : ""}</div>`);
}
function planKaydet() {
  formOku();
  const tutar = sayi(F.tutar), taksit = F.taksit.trim() ? parseInt(F.taksit, 10) : 0;
  if (!F.ad.trim()) return tost("Ad yaz.");
  if (!(tutar > 0)) return tost("Tutarı yaz.");
  if (!/^\d{4}-\d{2}$/.test(F.bas)) return tost("İlk ayı seç.");
  if (F.taksit.trim() && !(taksit > 0 && taksit <= 600)) return tost("Ay sayısı 1 ile 600 arasında olmalı.");
  const v = {ad: F.ad.trim(), t: F.t, tutar, kat: F.kat, alt: F.alt, hesap: F.hesap, gun: +F.gun, bas: F.bas, bitis: taksit ? ayKaydir(F.bas, taksit - 1) : "", aktif: F.aktif};
  if (F.id) Object.assign(D.planlar.find(p => p.id === F.id), v); else D.planlar.push({id: kimlik(), ...v});
  kaydet(); sayfaKapat(); ciz();
}
function planOdeFormu(p) {
  F = {tip: "ode", id: p.id, tutar: String(p.tutar).replace(".", ","), tarih: tarihDeger(Date.now()), hesap: p.hesap};
  sayfaAc(baslik(e(p.ad) + " · " + ayAdi(S.ay)) + `<label>Ödenen tutar (₺)</label><input type="text" inputmode="decimal" id="f_tutar" class="tutargir" value="${e(F.tutar)}">
    <div class="iki"><div><label>Ödeme tarihi</label><input type="date" id="f_tarih" value="${F.tarih}"></div><div><label>Hesap</label><select id="f_hesap">${hesapSecenekleri(F.hesap)}</select></div></div>
    <div class="dugmeler"><button class="dugme ana" data-a="odekaydet" style="flex:1">Ödendi olarak kaydet</button></div>`);
}

function hesaplarSayfasi() {
  F = {tip: "liste"};
  sayfaAc(baslik("Hesaplar") + D.hesaplar.map(h => { const b = hesapBakiye(h.id); return `<div class="satir" data-a="hesapduzenle" data-id="${h.id}"><div class="ikon">${HESAP_IKON[h.tur]}</div><div class="orta"><b>${e(h.ad)}</b><small>${HESAP_TUR_AD[h.tur]}</small></div><div class="sag ${b < 0 ? "gider" : ""}">${b < 0 ? "−" : ""}${para(Math.abs(b))}</div></div>`; }).join("")
    + `<div class="dugmeler"><button class="dugme ana" data-a="hesapyeni">+ Hesap ekle</button></div><div class="not">Bakiye = açılış bakiyesi + gelirler − giderler ± transferler. Kredi kartında eksi bakiye borcu gösterir; kart borcunu ödeyince bankadan karta "Transfer" gir.</div>`);
}
function hesapFormu(h) {
  F = h ? {tip: "hesap", id: h.id, ad: h.ad, tur: h.tur, bakiye: String(h.bas || 0).replace(".", ","), limit: h.limit ? String(h.limit).replace(".", ",") : "", kesim: String(h.kesim || ""), sonodeme: String(h.sonOdeme || "")}
        : {tip: "hesap", ad: "", tur: "banka", bakiye: "", limit: "", kesim: "", sonodeme: ""};
  hesapFormuCiz();
}
function hesapFormuCiz() {
  const h = F.id;
  sayfaAc(baslik(h ? "Hesabı düzenle" : "Yeni hesap") + `<label>Ad</label><input type="text" id="f_ad" placeholder="örn. Garanti maaş hesabı, Bonus kart" value="${e(F.ad)}">
    <label>Tür</label><select id="f_tur" data-degis="htur">${Object.entries(HESAP_TUR_AD).map(t => `<option value="${t[0]}" ${t[0] === F.tur ? "selected" : ""}>${HESAP_IKON[t[0]]} ${t[1]}</option>`).join("")}</select>
    <label>Açılış bakiyesi (₺)</label><input type="text" inputmode="text" id="f_bakiye" placeholder="0,00 — kart borcu için eksi yaz: -5.000" value="${e(F.bakiye)}">
    <div class="not">Uygulamayı kullanmaya başladığın andaki tutar. Kredi kartında mevcut borcu eksi olarak yaz.</div>
    ${F.tur === "kart" ? `<label>Kart limiti (₺)</label><input type="text" inputmode="decimal" id="f_limit" placeholder="boş bırakılabilir" value="${e(F.limit)}">
      <div class="iki"><div><label>Hesap kesim günü</label><select id="f_kesim"><option value="">—</option>${Array.from({length: 31}, (_, j) => `<option ${+F.kesim === j + 1 ? "selected" : ""}>${j + 1}</option>`).join("")}</select></div>
      <div><label>Son ödeme günü</label><select id="f_sonodeme"><option value="">—</option>${Array.from({length: 31}, (_, j) => `<option ${+F.sonodeme === j + 1 ? "selected" : ""}>${j + 1}</option>`).join("")}</select></div></div>
      <div class="not">Bu üçü girilince özet ekranında dönem harcaman, kalan limitin ve son ödemeye kalan gün görünür.</div>` : ""}
    <div class="dugmeler"><button class="dugme ana" data-a="hesapkaydet" style="flex:1">Kaydet</button>${h ? '<button class="dugme tehlike" data-a="hesapsil">Sil</button>' : ""}</div>`);
}
function kategorilerSayfasi() {
  F = {tip: "liste"};
  const grup = t => D.kategoriler.filter(k => k.tur === t).map(k => `<div class="satir" data-a="katduzenle" data-id="${k.id}"><div class="ikon">${k.ikon}</div><div class="orta"><b>${e(k.ad)}</b><small>${k.alt.length ? e(k.alt.join(", ")) : "Alt kategori yok"}</small></div><div class="sag solgun">›</div></div>`).join("");
  sayfaAc(baslik("Kategoriler") + `<div class="dugmeler" style="margin:0 0 6px"><button class="dugme ana" data-a="katyeni">+ Kategori ekle</button></div><h2>Gider</h2>${grup("gider")}<h2>Gelir</h2>${grup("gelir")}`);
}
function kategoriFormu(k) {
  F = k ? {tip: "kat", id: k.id, ad: k.ad, tur: k.tur, ikon: k.ikon, altlar: k.alt.join(", ")} : {tip: "kat", ad: "", tur: "gider", ikon: "", altlar: ""};
  sayfaAc(baslik(k ? "Kategoriyi düzenle" : "Yeni kategori") + `<div class="iki"><div><label>Ad</label><input type="text" id="f_ad" value="${e(F.ad)}"></div><div><label>Simge (emoji)</label><input type="text" id="f_ikon" placeholder="🐾" value="${e(F.ikon)}"></div></div>
    ${k ? "" : `<label>Tür</label><select id="f_tur"><option value="gider">Gider</option><option value="gelir">Gelir</option></select>`}
    <label>Alt kategoriler (virgülle ayır)</label><input type="text" id="f_altlar" placeholder="örn. Mama, Veteriner, Aksesuar" value="${e(F.altlar)}">
    <div class="dugmeler"><button class="dugme ana" data-a="katkaydet" style="flex:1">Kaydet</button>${k ? '<button class="dugme tehlike" data-a="katsil">Sil</button>' : ""}</div>`);
}
function butcelerSayfasi() {
  F = {tip: "butce"};
  const satir = (id, ad) => `<div class="satir"><div class="orta"><b>${ad}</b></div><input type="text" inputmode="decimal" data-b="${id}" placeholder="yok" style="width:120px;text-align:right" value="${D.butceler[id] ? String(D.butceler[id]).replace(".", ",") : ""}"></div>`;
  sayfaAc(baslik("Aylık bütçeler") + `<div class="not" style="margin:0 0 6px">Aylık üst sınırını yaz; boş bırakılan kategoride bütçe olmaz. %80'i geçince sarı, aşınca kırmızı olur.</div>`
    + satir("_toplam", "🎯 Toplam gider") + D.kategoriler.filter(k => k.tur === "gider").map(k => satir(k.id, k.ikon + " " + e(k.ad))).join("")
    + '<div class="dugmeler"><button class="dugme ana" data-a="butcekaydet" style="flex:1">Kaydet</button></div>');
}

// ---------------------------------------------------------------- SMS, dosya
function smsTara(sessiz) {
  let liste = [];
  try { liste = JSON.parse(Y.smsTara(String(D.sonSms ? D.sonSms - 86400000 : 0)) || "[]"); } catch (x) {}
  const n = smsAktar(liste);
  D.sonSms = Date.now(); kaydet();
  if (n) { ciz(); tost(n + " harcama SMS'ten eklendi."); } else if (!sessiz) tost("Yeni harcama SMS'i yok.");
}
function metinEkle(metin) {
  let liste = [];
  try { liste = JSON.parse(Y.metinCoz(metin) || "[]"); } catch (x) {}
  const n = smsAktar(liste);
  S.sekme = "islemler"; S.ay = liste.length ? ayAnahtar(liste[0].zaman) : S.ay;
  ciz();
  tost(n ? n + " harcama eklendi." : liste.length ? "Bu harcama zaten kayıtlı." : "Bu metinde harcama bulunamadı.");
}
// Java bu üçünü çağırır:
window.metinGeldi = metinEkle;
window.izinSonucu = verildi => { if (verildi) smsTara(false); else tost("İzin verilmedi. Ayarlar → Uygulamalar → Tatlı Cüzdan → İzinler'den açabilirsin."); ciz(); };
window.dosyaGeldi = metin => {
  let y; try { y = JSON.parse(metin); } catch (x) {}
  if (!y || !Array.isArray(y.islemler) || !Array.isArray(y.hesaplar)) return tost("Bu dosya bir Tatlı Cüzdan yedeği değil.");
  if (!confirm(`Yedekte ${y.islemler.length} işlem var. Şimdiki ${D.islemler.length} işlemin yerine bu yedek gelsin mi?`)) return;
  D = y; for (const [k, v] of Object.entries(yeniDurum())) if (D[k] === undefined) D[k] = v;
  simdiKaydet(); ciz(); tost("Yedek geri yüklendi.");
};
window.geri = () => {                       // Android geri tuşu: true = burada ele alındı
  if (!$("#sayfa").hidden) { if (F && ["hesap", "kat", "borc", "hedef"].includes(F.tip)) ({hesap: hesaplarSayfasi, kat: kategorilerSayfasi, borc: borclarSayfasi, hedef: hedeflerSayfasi})[F.tip](); else sayfaKapat(); return true; }
  if (S.sekme !== "ozet") { S.sekme = "ozet"; ciz(); return true; }
  return false;
};
const yenidenAc = () => { S.guncelle = false; simdiKaydet(); if (typeof Y.yenidenYukle === "function") Y.yenidenYukle(); else location.reload(); };
window.arkaPlana = () => { S.arka = Date.now(); };
window.onePlana = () => {
  if (D.ayar.pin && S.arka && Date.now() - S.arka > 60000) kilitle();
  if (Y.smsModu() && Y.smsIzinVar()) smsTara(true);
  if ($("#sayfa").hidden) ciz();
};
// Yeni arayüz indi (Guncelleyici.java): açık form yoksa hemen, varsa form kapanınca yeniden yüklenir.
window.guncellemeHazir = () => { S.guncelle = true; if ($("#sayfa").hidden) { yenidenAc(); } };

// ---- borç / alacak, hedefler, kilit ----
function borclarSayfasi() {
  F = {tip: "liste"};
  const bo = borcOzeti(), sat = b => { const k = borcKalan(b), v = b.vade ? new Date(b.vade) : null;
    return `<div class="satir" data-a="borcduzenle" data-id="${b.id}"><div class="ikon">${b.yon === "verdim" ? "↗️" : "↙️"}</div><div class="orta"><b>${e(b.kisi)}${k < 0.005 ? '<span class="rozet yesil">kapandı</span>' : v && b.vade < Date.now() ? '<span class="rozet kirmizi">vadesi geçti</span>' : ""}</b>
      <small>${b.yon === "verdim" ? "Borç verdim" : "Borç aldım"}${v ? " · vade " + v.toLocaleDateString("tr-TR") : ""}${b.not ? " · " + e(b.not) : ""}</small></div>
      <div class="sag ${b.yon === "verdim" ? "gelir" : "gider"}">${para(k)}<small>${k < b.tutar - 0.004 ? para(b.tutar) + " idi" : ""}</small></div></div>`; };
  const acik = D.borclar.filter(b => borcKalan(b) >= 0.005), kapali = D.borclar.filter(b => borcKalan(b) < 0.005);
  sayfaAc(baslik("Borç ve alacak defteri") + `<div class="iki"><div class="kutu"><small>Alacaklarım</small><b class="gelir">${para(bo.alacak)}</b></div><div class="kutu"><small>Borçlarım</small><b class="gider">${para(bo.borc)}</b></div></div>
    <div class="dugmeler"><button class="dugme ana" data-a="borcyeni">+ Kayıt ekle</button></div>
    ${acik.length ? acik.map(sat).join("") : '<div class="bos">Açık borç ya da alacak yok.</div>'}${kapali.length ? "<h2>Kapananlar</h2>" + kapali.map(sat).join("") : ""}
    <div class="not">Bu defter hesap bakiyelerini değiştirmez; kime ne verdiğini, kimden ne aldığını ve ne kadarının ödendiğini tutar.</div>`);
}
function borcFormu(b) {
  F = b ? {tip: "borc", id: b.id, kisi: b.kisi, yon: b.yon, tutar: String(b.tutar).replace(".", ","), not: b.not || "", tarih: tarihDeger(b.tarih), vade: b.vade ? tarihDeger(b.vade) : ""}
        : {tip: "borc", kisi: "", yon: "verdim", tutar: "", not: "", tarih: tarihDeger(Date.now()), vade: ""};
  const k = b ? borcKalan(b) : 0;
  sayfaAc(baslik(b ? "Kaydı düzenle" : "Yeni borç / alacak") + `<label>Yön</label><select id="f_yon"><option value="verdim" ${F.yon === "verdim" ? "selected" : ""}>Borç verdim (alacağım var)</option><option value="aldim" ${F.yon === "aldim" ? "selected" : ""}>Borç aldım (borcum var)</option></select>
    <div class="iki"><div><label>Kişi</label><input type="text" id="f_kisi" value="${e(F.kisi)}"></div><div><label>Tutar (₺)</label><input type="text" inputmode="decimal" id="f_tutar" value="${e(F.tutar)}"></div></div>
    <div class="iki"><div><label>Tarih</label><input type="date" id="f_tarih" value="${F.tarih}"></div><div><label>Vade (isteğe bağlı)</label><input type="date" id="f_vade" value="${F.vade}"></div></div>
    <label>Not</label><input type="text" id="f_not" value="${e(F.not)}">
    <div class="dugmeler"><button class="dugme ana" data-a="borckaydet" style="flex:1">Kaydet</button>${b ? '<button class="dugme tehlike" data-a="borcsil">Sil</button>' : ""}</div>
    ${b && k >= 0.005 ? `<h2>Ödeme işle · kalan ${para(k)}</h2><div class="iki"><input type="text" inputmode="decimal" id="f_odeme" placeholder="Ödenen tutar" value="${String(k).replace(".", ",")}"><button class="dugme" data-a="borcode">${b.yon === "verdim" ? "Tahsil ettim" : "Ödedim"}</button></div>` : ""}
    ${b && b.odemeler.length ? "<h2>Ödemeler</h2>" + b.odemeler.map(o => `<div class="satir"><div class="orta"><small>${new Date(o.zaman).toLocaleDateString("tr-TR")}</small></div><div class="sag">${para(o.tutar)}</div></div>`).join("") : ""}`);
}
function hedeflerSayfasi() {
  F = {tip: "liste"};
  sayfaAc(baslik("Birikim hedefleri") + `<div class="dugmeler" style="margin-top:0"><button class="dugme ana" data-a="hedefyeni">+ Hedef ekle</button></div>
    ${D.hedefler.length ? D.hedefler.map(hedefSatiri).join("") : '<div class="bos">Bir hedef koy: tatil, araba peşinatı, acil durum fonu. Biriktirdikçe ekle, ne kadar kaldığını gör.</div>'}`);
}
function hedefFormu(h) {
  F = h ? {tip: "hedef", id: h.id, ad: h.ad, ikon: h.ikon, hedeftutar: String(h.hedef).replace(".", ","), biriken: String(h.biriken).replace(".", ",")} : {tip: "hedef", ad: "", ikon: "", hedeftutar: "", biriken: ""};
  sayfaAc(baslik(h ? "Hedefi düzenle" : "Yeni hedef") + `<div class="iki"><div><label>Ad</label><input type="text" id="f_ad" placeholder="örn. Yaz tatili" value="${e(F.ad)}"></div><div><label>Simge (emoji)</label><input type="text" id="f_ikon" placeholder="🏖️" value="${e(F.ikon)}"></div></div>
    <div class="iki"><div><label>Hedef tutar (₺)</label><input type="text" inputmode="decimal" id="f_hedeftutar" value="${e(F.hedeftutar)}"></div><div><label>Şu ana kadar biriken</label><input type="text" inputmode="decimal" id="f_biriken" placeholder="0" value="${e(F.biriken)}"></div></div>
    <div class="dugmeler"><button class="dugme ana" data-a="hedefkaydet" style="flex:1">Kaydet</button>${h ? '<button class="dugme tehlike" data-a="hedefsil">Sil</button>' : ""}</div>
    ${h ? `<h2>Birikime ekle · kalan ${para(Math.max(0, h.hedef - h.biriken))}</h2><div class="iki"><input type="text" inputmode="decimal" id="f_ekle" placeholder="Tutar"><button class="dugme" data-a="hedefekle">Ekle</button></div>` : ""}`);
}
function kilitAyari() {
  F = {tip: "kilit"};
  sayfaAc(baslik("Uygulama kilidi") + (D.ayar.pin ? `<div class="not" style="margin-top:0">Kilit açık. Uygulama açılırken ve bir dakikadan uzun arka planda kaldıktan sonra şifre sorulur.</div><div class="dugmeler"><button class="dugme tehlike" data-a="kilitkaldir">Kilidi kaldır</button></div><h2>Şifreyi değiştir</h2>` : `<div class="not" style="margin-top:0">4 haneli bir şifre belirle. <b>Şifreyi unutursan veriye ulaşmanın yolu yedekten geri yüklemektir</b>; önce Daha → Yedek al ile yedek almanı öneririm.</div>`)
    + `<div class="iki"><div><label>Yeni şifre</label><input type="text" inputmode="numeric" maxlength="4" id="f_pin1" style="-webkit-text-security:disc"></div><div><label>Tekrar</label><input type="text" inputmode="numeric" maxlength="4" id="f_pin2" style="-webkit-text-security:disc"></div></div>
    <div class="dugmeler"><button class="dugme ana" data-a="kilitkur" style="flex:1">${D.ayar.pin ? "Şifreyi değiştir" : "Kilidi aç"}</button></div>`);
}
let _pin = "";
function kilitle() {
  _pin = ""; sayfaKapat();
  $("#kilit").hidden = false;
  $("#kilit").innerHTML = `<div class="kb">Tatlı Cüzdan</div><div class="kn" id="kn">${"○".repeat(4)}</div><div class="kt">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].map(t => t === "" ? "<span></span>" : `<button data-a="pt" data-t="${t}">${t}</button>`).join("")}</div>`;
}
function pinTus(t) {
  if (t === "⌫") _pin = _pin.slice(0, -1); else if (_pin.length < 4) _pin += t;
  $("#kn").textContent = "●".repeat(_pin.length) + "○".repeat(4 - _pin.length);
  if (_pin.length === 4) setTimeout(() => {
    if (pinOzet(_pin) === D.ayar.pin) { $("#kilit").hidden = true; ciz(); }
    else { _pin = ""; $("#kn").textContent = "○".repeat(4); $("#kn").classList.add("yanlis"); setTimeout(() => $("#kn").classList.remove("yanlis"), 500); }
  }, 120);
}

// ---------------------------------------------------------------- olaylar
const EYLEM = {
  sekme: d => { S.sekme = d.s; S.arama = ""; ciz(); window.scrollTo(0, 0); },
  ay: d => { S.ay = ayKaydir(S.ay, +d.n); ciz(); },
  tur: d => { S.tur = d.t; ciz(); },
  katac: d => { S.acik[d.id] = !S.acik[d.id]; ciz(); },
  kapat: () => sayfaKapat(),
  duzenle: d => islemFormu(D.islemler.find(i => i.id === d.id)),
  ftur: d => { formOku(); if (F.t !== d.t) { F.t = d.t; F.kat = ""; F.alt = ""; } islemFormuCiz(); },
  fkat: d => { formOku(); F.kat = d.id; F.alt = ""; islemFormuCiz(); },
  falt: d => { formOku(); F.alt = F.alt === d.v ? "" : d.v; islemFormuCiz(); },
  fkaydet: islemKaydet,
  fsil: () => { const i = F.asil;
    if (i && i.grup && confirm(`Bu, ${i.taksit.toplam} taksitli bir alışveriş. BÜTÜN taksitler silinsin mi?\n(Vazgeç dersen yalnızca bu taksit için sorulur.)`)) { D.islemler = D.islemler.filter(x => x.grup !== i.grup); kaydet(); sayfaKapat(); ciz(); return; }
    if (confirm("Bu işlem silinsin mi?")) { islemSil(F.id); sayfaKapat(); ciz(); } },
  fsik: d => { formOku(); const x = sikKullanilanlar(F.t)[+d.j]; if (!x) return; F.kat = x.kat; F.alt = x.alt; F.not = x.not; if (D.hesaplar.some(h => h.id === x.hesap)) F.hesap = x.hesap; if (!F.tutar) F.tutar = String(x.tutar).replace(".", ","); islemFormuCiz(); },
  gorunum: d => { S.gorunum = d.g; ciz(); },
  gun: d => { S.gun = S.gun === +d.g ? 0 : +d.g; ciz(); },
  donem: d => { S.donem = d.d; ciz(); },
  ayagit: d => { S.ay = d.k; S.donem = "ay"; ciz(); window.scrollTo(0, 0); },
  borclar: () => borclarSayfasi(), borcyeni: () => borcFormu(null), borcduzenle: d => borcFormu(D.borclar.find(b => b.id === d.id)),
  borckaydet: () => { formOku(); const t = sayi(F.tutar); if (!F.kisi.trim()) return tost("Kişi adını yaz."); if (!(t > 0)) return tost("Tutarı yaz.");
    const v = {kisi: F.kisi.trim(), yon: F.yon, tutar: t, not: F.not || "", tarih: zamanDeger(F.tarih), vade: F.vade ? new Date(F.vade + "T12:00").getTime() : 0};
    if (F.id) Object.assign(D.borclar.find(b => b.id === F.id), v); else D.borclar.push({id: kimlik(), odemeler: [], ...v});
    kaydet(); ciz(); borclarSayfasi(); },
  borcode: () => { const b = D.borclar.find(x => x.id === F.id), t = sayi($("#f_odeme").value); if (!(t > 0)) return tost("Ödenen tutarı yaz.");
    if (t > borcKalan(b) + 0.004) return tost("Kalan tutardan fazla olamaz: " + para(borcKalan(b)));
    b.odemeler.push({tutar: t, zaman: Date.now()}); kaydet(); ciz(); borclarSayfasi(); tost(borcKalan(b) < 0.005 ? "Tamamı kapandı." : "Ödeme işlendi."); },
  borcsil: () => { if (confirm("Bu kayıt silinsin mi?")) { D.borclar = D.borclar.filter(b => b.id !== F.id); kaydet(); ciz(); borclarSayfasi(); } },
  hedefler: () => hedeflerSayfasi(), hedefyeni: () => hedefFormu(null), hedefduzenle: d => hedefFormu(D.hedefler.find(h => h.id === d.id)),
  hedefkaydet: () => { formOku(); const t = sayi(F.hedeftutar), b = (F.biriken || "").trim() ? sayi(F.biriken) : 0; if (!F.ad.trim()) return tost("Ad yaz."); if (!(t > 0)) return tost("Hedef tutarı yaz."); if (isNaN(b)) return tost("Biriken sayı olmalı.");
    const v = {ad: F.ad.trim(), ikon: (F.ikon || "").trim() || "🎯", hedef: t, biriken: b};
    if (F.id) Object.assign(D.hedefler.find(h => h.id === F.id), v); else D.hedefler.push({id: kimlik(), ...v});
    kaydet(); ciz(); hedeflerSayfasi(); },
  hedefekle: () => { const h = D.hedefler.find(x => x.id === F.id), t = sayi($("#f_ekle").value); if (!(t > 0)) return tost("Eklenecek tutarı yaz.");
    h.biriken += t; kaydet(); ciz(); hedeflerSayfasi(); tost(h.biriken >= h.hedef ? "Hedefe ulaştın! 🎉" : "Birikime eklendi."); },
  hedefsil: () => { if (confirm("Bu hedef silinsin mi?")) { D.hedefler = D.hedefler.filter(h => h.id !== F.id); kaydet(); ciz(); hedeflerSayfasi(); } },
  kilit: () => kilitAyari(),
  kilitkaldir: () => { delete D.ayar.pin; kaydet(); sayfaKapat(); ciz(); tost("Uygulama kilidi kaldırıldı."); },
  kilitkur: () => { const a = $("#f_pin1").value, b = $("#f_pin2").value; if (!/^\d{4}$/.test(a)) return tost("Şifre 4 rakam olmalı."); if (a !== b) return tost("İki şifre aynı değil.");
    D.ayar.pin = pinOzet(a); kaydet(); sayfaKapat(); ciz(); tost("Uygulama kilidi açıldı."); },
  hatirlat: () => { D.ayar.hatirlat = !D.ayar.hatirlat; simdiKaydet(); if (D.ayar.hatirlat) yerel("bildirimIzni"); else yerel("hatirlat", "[]"); ciz();
    tost(D.ayar.hatirlat ? "Hatırlatmalar açık. Xiaomi'de Otomatik başlatma izni de gerekir." : "Hatırlatmalar kapalı."); },
  pt: d => pinTus(d.t),
  planyeni: () => planFormu(null),
  planduzenle: d => planFormu(D.planlar.find(p => p.id === d.id)),
  ptur: d => { formOku(); F.t = d.t; F.kat = ""; planFormuCiz(); },
  pkaydet: planKaydet,
  pdurdur: () => { formOku(); F.aktif = !F.aktif; planKaydet(); },
  psil: () => { if (confirm("Bu sabit ödeme silinsin mi? Geçmişte kaydedilen ödemeleri silinmez.")) { D.planlar = D.planlar.filter(p => p.id !== F.id); kaydet(); sayfaKapat(); ciz(); } },
  planode: d => planOdeFormu(D.planlar.find(p => p.id === d.id)),
  plangeri: d => { const o = planOdemesi(D.planlar.find(p => p.id === d.id), S.ay); if (o && confirm("Ödeme kaydı geri alınsın mı?")) { islemSil(o.id); ciz(); } },
  odekaydet: () => { formOku(); const t = sayi(F.tutar), p = D.planlar.find(x => x.id === F.id); if (!(t > 0)) return tost("Tutarı yaz.");
    const i = planOde(p, S.ay, t, zamanDeger(F.tarih)); i.hesap = F.hesap; kaydet(); sayfaKapat(); ciz(); tost(p.ad + " ödendi olarak kaydedildi."); },
  hesaplar: hesaplarSayfasi, hesapyeni: () => hesapFormu(null),
  hesapduzenle: d => hesapFormu(D.hesaplar.find(h => h.id === d.id)),
  hesapkaydet: () => { formOku(); const ham = F.bakiye.trim(), eksi = /^[-−]/.test(ham), b = ham ? sayi(ham.replace(/^[-−+]/, "")) : 0;
    if (!F.ad.trim()) return tost("Ad yaz."); if (isNaN(b)) return tost("Bakiye sayı olmalı.");
    const lim = F.tur === "kart" && (F.limit || "").trim() ? sayi(F.limit) : 0;
    if (isNaN(lim)) return tost("Limit sayı olmalı.");
    const v = {ad: F.ad.trim(), tur: F.tur, bas: eksi ? -b : b, limit: lim, kesim: F.tur === "kart" ? +F.kesim || 0 : 0, sonOdeme: F.tur === "kart" ? +F.sonodeme || 0 : 0};
    if (F.id) Object.assign(D.hesaplar.find(h => h.id === F.id), v); else D.hesaplar.push({id: kimlik(), ...v});
    kaydet(); ciz(); hesaplarSayfasi(); },
  hesapsil: () => { const n = D.islemler.filter(i => i.hesap === F.id || i.hedef === F.id).length;
    if (D.hesaplar.length < 2) return tost("En az bir hesap kalmalı.");
    if (n) return tost(`Bu hesapta ${n} işlem var; önce onları başka hesaba taşı ya da sil.`);
    if (D.planlar.some(p => p.hesap === F.id)) return tost("Bu hesabı kullanan sabit ödeme var.");
    D.hesaplar = D.hesaplar.filter(h => h.id !== F.id); kaydet(); ciz(); hesaplarSayfasi(); },
  kategoriler: kategorilerSayfasi, katyeni: () => kategoriFormu(null),
  katduzenle: d => kategoriFormu(D.kategoriler.find(k => k.id === d.id)),
  katkaydet: () => { formOku(); if (!F.ad.trim()) return tost("Ad yaz.");
    const alt = F.altlar.split(",").map(s => s.trim()).filter(Boolean), v = {ad: F.ad.trim(), ikon: F.ikon.trim() || "•", alt};
    if (F.id) Object.assign(D.kategoriler.find(k => k.id === F.id), v); else D.kategoriler.push({id: kimlik(), tur: F.tur, ...v});
    kaydet(); ciz(); kategorilerSayfasi(); },
  katsil: () => { const n = D.islemler.filter(i => i.kat === F.id).length;
    if (n) return tost(`Bu kategoride ${n} işlem var; silinemez.`);
    if (D.planlar.some(p => p.kat === F.id)) return tost("Bu kategoriyi kullanan sabit ödeme var.");
    D.kategoriler = D.kategoriler.filter(k => k.id !== F.id); delete D.butceler[F.id]; kaydet(); ciz(); kategorilerSayfasi(); },
  butceler: butcelerSayfasi,
  butcekaydet: () => { const y = {}; let hata = false;
    document.querySelectorAll("#sayfa [data-b]").forEach(i => { const h = i.value.trim(); if (!h) return; const n = sayi(h); if (n > 0) y[i.dataset.b] = n; else hata = true; });
    if (hata) return tost("Bütçe tutarları sayı olmalı."); D.butceler = y; kaydet(); sayfaKapat(); ciz(); tost("Bütçeler kaydedildi."); },
  smsizin: () => Y.izinIste(), smstara: () => smsTara(false),
  pano: () => { const m = Y.panoOku(); if (!m || !m.trim()) return tost("Pano boş. Önce banka SMS'ini kopyala."); metinEkle(m); },
  csv: () => { const il = ayIslemleri(S.ay); if (!il.length) return tost("Bu ayda işlem yok.");
    tost(Y.dosyaKaydet("TatliCuzdan_" + S.ay + ".csv", "text/csv", csv(il)) ? "İndirilenler klasörüne kaydedildi." : "Dosya kaydedilemedi."); },
  yedek: () => tost(Y.dosyaKaydet("TatliCuzdan_yedek_" + tarihDeger(Date.now()) + ".json", "application/json", JSON.stringify(D)) ? "Yedek İndirilenler klasörüne kaydedildi." : "Yedek kaydedilemedi."),
  geriyukle: () => Y.dosyaSec(),
};
document.addEventListener("click", ev => {
  if (ev.target.id === "perde") return sayfaKapat();
  if (ev.target.id === "ekle") return islemFormu(null);
  const el = ev.target.closest("[data-a]");
  if (el && EYLEM[el.dataset.a]) { ev.preventDefault(); EYLEM[el.dataset.a](el.dataset); }
});
document.addEventListener("input", ev => { if (ev.target.id === "ara") { S.arama = ev.target.value; $("#liste").innerHTML = islemListesi(); } });
document.addEventListener("change", ev => {
  if (ev.target.dataset.degis === "pkat") { formOku(); F.alt = ""; planFormuCiz(); }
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

yukle();
ciz();
if (D.ayar.pin) kilitle();
if (Y.smsModu() && Y.smsIzinVar()) smsTara(true);
try { Y.widget(JSON.stringify(widgetOzeti())); } catch (x) {}
