"use strict";
/* Alet çantası — beşinci çekmece (arayüz 5): titreşim ölçer, ayna, mutfak ölçüsü, beden çevirici, not defteri; her alette bilgi düğmesi;
   hesap sonuçlarını paylaşma; yedekten gelen kayıtların ayıklanması. ALET (aletler.js) nesnesine eklenir. Yeni köprü yöntemi istemez. */

const IK5 = {
  yukari: "M7.400 15.400 12 10.800l4.600 4.600L18 14l-6-6-6 6z", asagi: "M7.400 8.600 12 13.200l4.600-4.600L18 10l-6 6-6-6z",
  tel: "M6.600 10.800a15.100 15.100 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.250c1.100.370 2.300.570 3.600.570a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.200 2.450.570 3.570a1 1 0 0 1-.250 1.020z",
  eposta: "M20 4H4a2 2 0 0 0-2 2v12c0 1.100.900 2 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5z", sms: "M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zM9 11H7V9h2zm4 0h-2V9h2zm4 0h-2V9h2z",
  ayna: "M19 3H5a2 2 0 0 0-2 2v14c0 1.100.900 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-7 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm6 12H6v-1c0-2 4-3.100 6-3.100s6 1.100 6 3.100z",
  titresim: "M0 15h2V9H0zm3 2h2V7H3zm19-8v6h2V9zm-3 8h2V7h-2zM16.500 3h-9C6.670 3 6 3.670 6 4.500v15c0 .830.670 1.500 1.500 1.500h9c.830 0 1.500-.670 1.500-1.500v-15c0-.830-.670-1.500-1.500-1.500zM16 19H8V5h8z",
  mutfak: "M11 9H9V2H7v7H5V2H3v7c0 2.120 1.660 3.840 3.750 3.970V22h2.500v-9.030C11.340 12.840 13 11.120 13 9V2h-2zm5-3v8h2.500v8H21V2c-2.760 0-5 2.240-5 4z",
  beden: "M21.600 18.200 13 11.750v-.910a3.500 3.500 0 1 0-4.500-3.340h2a1.500 1.500 0 1 1 1.500 1.500c-.550 0-1 .450-1 1v1.750L2.400 18.200A1 1 0 0 0 3 20h18a1 1 0 0 0 .600-1.800zM6 18l6-4.500 6 4.500z",
  notlar: "M3 18h12v-2H3zM3 6v2h18V6zm0 7h18v-2H3z"
};
Object.assign(ALET_EK, { titresim: "sarsinti sallanti deprem camasir makinesi motor ivme", ayna: "on kamera yuz makyaj selfie", mutfak: "bardak kasik gram tarif yemek un seker pirinc cup olcu", beden: "ayakkabi numara giyim kiyafet olcu small medium large xl", notlar: "not yaz karalama liste hatirlat defter" });
ALET_EK.birim += " evlek arsin okka dirhem batman kantar altin ceyrek hektar dekar kulac"; ALET_EK.fener += " flas yanip sonen imdat"; ALET_EK.aci += " cekul dusey"; ALET_EK.bolus += " garson restoran lokanta"; ALET_EK.yazi += " karakter";

// ---- titreşim ölçer: tarayıcının ham ivme olayı; gelmezse köprünün (yumuşatılmış) ivmesi -------------------------------------------------
/** Bir ivme okumasındaki sarsıntı, m/s². dogrusal: okuma yer çekimsiz geliyor. Değilse yer çekimi d.g'de yavaşça izlenir ve çıkarılır. */
function titHesap(d, v, dogrusal) {
  if (dogrusal) return Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
  if (!d.g) { d.g = v.slice(); return 0; }
  const f = Math.sqrt(Math.pow(v[0] - d.g[0], 2) + Math.pow(v[1] - d.g[1], 2) + Math.pow(v[2] - d.g[2], 2)); for (let i = 0; i < 3; i++) d.g[i] += (v[i] - d.g[i]) * .1; return f;
}
/** Son okumaların etkin (karekök ortalama) değeri; anlık sıçramalar ekranı zıplatmasın. */
function titEtkin(k, f, n) { k.push(f * f); while (k.length > n) k.shift(); return Math.sqrt(k.reduce((a, b) => a + b, 0) / k.length); }
const TIT_YAZI = [[.06, "Durgun"], [.3, "Çok hafif"], [1, "Hafif titreşim"], [3, "Belirgin titreşim"], [8, "Güçlü sarsıntı"], [1e9, "Çok güçlü sarsıntı"]];
const titYazi = v => TIT_YAZI.find(x => v < x[0])[1];
const titSayi = v => { const k = v < 10 ? 2 : 1; return Number(v).toLocaleString("tr-TR", { minimumFractionDigits: k, maximumFractionDigits: k }); };
function titIsle(f) {
  if (!$("#t_tv")) return; const e = titEtkin(AL.k, f, 15); AL.n++; AL.top += e; AL.mx = Math.max(AL.mx, e); AL.l.push(e); if (AL.l.length > 200) AL.l.shift(); if (AL.n % 3) return;
  $("#t_tv").innerHTML = titSayi(e) + "<small>m/s²</small>"; const g = $("#t_tgos"); g.className = "gosterge" + (e >= 3 ? " cok" : e >= 1 ? " orta" : ""); g.firstChild.style.width = Math.min(100, Math.sqrt(e / 10) * 100) + "%"; const a = $("#t_tva"); a.className = "altyz"; a.textContent = titYazi(e) + (AL.dm ? "" : " · bu telefonda yalnız yavaş sallantıyı gösterir");
  $("#t_tmx").textContent = titSayi(AL.mx); $("#t_tor").textContent = titSayi(AL.top / AL.n); $("#t_tg").textContent = sayi(AL.mx / 9.80665, 2) + " g";
  const { c, w, h } = tuval($("#t_tgrf")), en = Math.max(1, ...AL.l); c.strokeStyle = renkO("--ana"); c.lineWidth = 2; c.beginPath(); AL.l.forEach((x, i) => { const px = w - (AL.l.length - 1 - i) * w / 199, py = h - 3 - x / en * (h - 8); if (i) c.lineTo(px, py); else c.moveTo(px, py); }); c.stroke();
}
function titOlay(v) {
  const a = v.acceleration, g = v.accelerationIncludingGravity; let f = null;
  if (a && a.x != null && a.y != null && a.z != null) f = titHesap(AL, [a.x, a.y, a.z], true); else if (g && g.x != null && g.y != null && g.z != null) f = titHesap(AL, [g.x, g.y, g.z], false);
  if (f == null) return; AL.dm = true; AL.geldi = true; titIsle(f);
}
ALET.titresim = { ad: "Titreşim ölçer",
  ciz: () => `${ust("Titreşim ölçer", yuv("titsifir", "yenile", "Sıfırla"))}<div class="kart"><div class="dev" id="t_tv">–</div><div class="gosterge" id="t_tgos"><i></i></div><div class="altyz" id="t_tva" role="status">Bekleniyor</div></div><div class="kart uc"><span><b id="t_tmx">–</b><small>En çok</small></span><span><b id="t_tor">–</b><small>Ortalama</small></span><span><b id="t_tg">–</b><small>En çok (g)</small></span></div>
    <div class="kart"><canvas id="t_tgrf" style="width:100%;height:110px;display:block" aria-hidden="true"></canvas><small>Son birkaç saniye</small></div><p class="not">Telefonu ölçeceğin şeyin üstüne düz koy, elini çek: çamaşır makinesi, motor, masa, tezgâh. Aynı yerde iki ölçümü karşılaştırmak içindir; telefon ölçü aleti değildir. Deprem ölçmez.</p>`,
  acildi() { AL = { k: [], l: [], n: 0, top: 0, mx: 0, g: null, dm: false }; const a = AL; a.olay = v => { if (AL === a) titOlay(v); }; window.addEventListener("devicemotion", a.olay); if (VAR.ivme) yerel("algi", "ivme"); yerel("ekranAcik", true); a.geldi = false; a.nobet = setTimeout(() => { const e = $("#t_tva"); if (AL === a && !a.geldi && e) { e.textContent = VAR.ivme ? "Algılayıcıdan okuma gelmiyor. Telefonu kılıfından çıkarıp yeniden dene." : "Bu telefonda ivme algılayıcısı yok, titreşim ölçülemez."; e.className = "altyz uyari"; } }, 3000); },
  kapandi() { clearTimeout(AL.nobet); if (AL.olay) window.removeEventListener("devicemotion", AL.olay); yerel("algi", ""); yerel("ekranAcik", false); },
  algi(ne, x, y, z) { if (ne !== "ivme" || AL.dm) return; titIsle(titHesap(AL, [x, y, z], false)); } };

// ---- ayna: ön kamera, ters çevrilmiş ----------------------------------------------------------------------------------------------------
const aynaYak = k => { AL.yak = k; const v = $("#t_vid"); if (v) v.style.transform = `scale(${-k},${k})`; };
ALET.ayna = { ad: "Ayna", tam: true,
  ciz: () => `${ust("Ayna")}<div class="sahne kara"><video id="t_vid" playsinline muted style="transform:scale(-1,1)"></video></div><div class="ksat">${ik("eksi")}<input class="kayd" type="range" id="f_ayk" min="1" max="4" step="0.1" value="1" aria-label="Yakınlaştırma">${ik("arti")}</div><div class="tus" style="padding-top:0"><button class="iki" data-a="aynaisik" id="t_ayi" aria-pressed="false">Ekranı parlat</button><button class="ana" data-a="aynadon" id="t_ayd">Dondur</button></div>`,
  async acildi() { AL = { yak: 1 }; yerel("ekranAcik", true); const a = await kameraAc($("#t_vid"), true); if (!a) { if ($("#t_vid")) kameraYok(); return; } AL.akis = a; },
  kapandi() { kameraKapat(); yerel("ekranAcik", false); if (AL.parlak) yerel("parlaklik", -1); } };

// ---- mutfak ölçüsü: bardak ve kaşık kaç gram -----------------------------------------------------------------------------------------------
/** [kimlik, ad, bir su bardağı (200 ml) kaç gram]. Silme ölçü, yaklaşık. */
const MUTFAK = [["un", "Un", 110], ["toz", "Toz şeker", 170], ["pudra", "Pudra şekeri", 100], ["tuz", "Tuz", 240], ["pirinc", "Pirinç", 180], ["bulgur", "Bulgur", 160], ["mercimek", "Kırmızı mercimek", 170], ["nohut", "Nohut, kuru fasulye", 170], ["irmik", "İrmik", 150], ["nisasta", "Nişasta", 110], ["kakao", "Kakao", 90], ["galeta", "Galeta unu", 100], ["yulaf", "Yulaf ezmesi", 80], ["ceviz", "Ceviz içi", 100], ["uzum", "Kuru üzüm", 140], ["su", "Su", 200], ["sut", "Süt", 205], ["yogurt", "Yoğurt", 210], ["siviyag", "Sıvı yağ", 180], ["tereyag", "Tereyağı (erimiş)", 185], ["bal", "Bal", 280], ["pekmez", "Pekmez", 270]];
/** [kimlik, ad, hacim mi, mililitre ya da gram karşılığı]. */
const MUTFAK_B = [["su", "su bardağı", true, 200], ["cay", "çay bardağı", true, 100], ["fincan", "kahve fincanı", true, 75], ["yk", "yemek kaşığı", true, 15], ["tk", "tatlı kaşığı", true, 10], ["ck", "çay kaşığı", true, 5], ["cup", "cup (yabancı tarif)", true, 240], ["ml", "mililitre", true, 1], ["l", "litre", true, 1000], ["g", "gram", false, 1], ["kg", "kilogram", false, 1000], ["oz", "ons (oz)", false, 28.349523125]];
function mutfakCevir(m, a, b, v) { const y = MUTFAK.find(x => x[0] === m)[2] / 200, x = MUTFAK_B.find(q => q[0] === a), z = MUTFAK_B.find(q => q[0] === b), ml = x[2] ? v * x[3] : v * x[3] / y; return z[2] ? ml / z[3] : ml * y / z[3]; }
const mutfakYaz = n => sayi(n, n >= 100 ? 0 : n >= 10 ? 1 : n >= .1 ? 2 : 3);
function mutfakSat() { const k = K.mutfak, v = sayiOku(k.d); return v == null || v < 0 ? null : MUTFAK_B.filter(b => b[0] !== k.b).map(b => [b[1], mutfakYaz(mutfakCevir(k.m, k.b, b[0], v))]); }
function mutfakSonuc() { const l = mutfakSat(); return l ? l.map(x => `<button class="brm" data-a="kopya" data-v="${x[1]}"><span>${x[0]}</span><b>${x[1]}</b></button>`).join("") : '<p class="not">Ne kadar olduğunu yaz.</p>'; }
ALET.mutfak = { ad: "Mutfak ölçüsü", ciz: () => { const k = K.mutfak; return `${ust("Mutfak ölçüsü")}<label class="alan"><span>Malzeme</span><select id="f_mm">${MUTFAK.map(x => `<option value="${x[0]}" ${x[0] === k.m ? "selected" : ""}>${x[1]}</option>`).join("")}</select></label><div class="ikialan"><label class="alan buyuk"><span>Ne kadar</span><input id="f_md" inputmode="decimal" value="${kac(k.d)}" autocomplete="off"></label><label class="alan"><span>Ölçü</span><select id="f_mb" style="min-height:62px">${MUTFAK_B.map(b => `<option value="${b[0]}" ${b[0] === k.b ? "selected" : ""}>${b[1]}</option>`).join("")}</select></label></div><div class="grp" id="t_mu">${mutfakSonuc()}</div><button class="iki genis" data-a="mutfakpaylas">${ik("paylas")}Paylaş</button>
  <p class="not">Su bardağı 200 ml, çay bardağı 100 ml, kahve fincanı 75 ml, yemek kaşığı 15 ml sayılır; hepsi silme ölçüdür. Gramlar yaklaşıktır: un sıkıştırılırsa, pirinç iriyse değişir. Kopyalamak için sonuca dokun.</p>`; } };

// ---- beden çevirici ----------------------------------------------------------------------------------------------------------------------------
const AYK_UK = [2.5, 3.5, 4, 5, 6, 6.5, 7.5, 8, 9, 9.5, 10.5, 11, 12, 13];
const KADIN_H = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL"], ERKEK_H = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL"];
/** Ayak uzunluğu Avrupa numarasından: numara = 1,5 × (ayak + 1,5 cm). İngiltere ve ABD numaraları yaygın çizelgedendir. */
const BEDEN = {
  ayk: { ad: "Ayakkabı", s: [["eu", "Türkiye, Avrupa"], ["uk", "İngiltere"], ["use", "ABD erkek"], ["usk", "ABD kadın"], ["cm", "Ayak (cm)"]], l: AYK_UK.map((u, i) => ({ eu: 35 + i, uk: u, use: u + 1, usk: u + 2.5, cm: Math.round(((35 + i) / 1.5 - 1.5) * 10) / 10 })), not: "Ayağını duvara dayayıp topuktan en uzun parmağa ölç; en sağlamı odur. Numaralar markadan markaya yarım numara oynar." },
  kadin: { ad: "Kadın giyim", s: [["eu", "Türkiye, Avrupa"], ["harf", "Harf"], ["uk", "İngiltere"], ["us", "ABD"]], l: KADIN_H.map((h, i) => ({ eu: 32 + 2 * i, harf: h, uk: 4 + 2 * i, us: 2 * i })), not: "Türkiye'de 36 S, 38 M, 40 L sayılır. Kalıplar markaya göre değişir; emin olmak için ürünün kendi ölçü çizelgesine bak." },
  erkek: { ad: "Erkek giyim", s: [["eu", "Türkiye, Avrupa"], ["harf", "Harf"], ["us", "ABD, İngiltere"]], l: ERKEK_H.map((h, i) => ({ eu: 44 + 2 * i, harf: h, us: 34 + 2 * i })), not: "Ceket, gömlek ve tişört içindir. ABD ve İngiltere bedeni göğüs çevresinin inç ölçüsüdür. Kalıplar markaya göre değişir." }
};
/** "xl", "2XL", "XXXL" → "XL", "XXL", "3XL". */
const harfDuz = s => { const h = String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, ""), m = /^(?:(\d)X|(X+))?([SML])$/.exec(h); if (!m) return h; const n = m[1] ? Number(m[1]) : m[2] ? m[2].length : 0; return (n > 2 ? n + "X" : "X".repeat(n)) + m[3]; };
/** Yazılan ölçüye en yakın satırın sırası; çizelgenin dışındaysa -1. */
function bedenBul(t, s, d) {
  const l = BEDEN[t].l; if (s === "harf") { const h = harfDuz(d); return l.findIndex(x => harfDuz(x.harf) === h); }
  const v = sayiOku(d); if (v == null) return -1; let en = -1, f = 1e9; l.forEach((x, i) => { const q = Math.abs(x[s] - v); if (q < f - 1e-9) { f = q; en = i; } });
  const pay = i => Math.abs(l[i][s] - l[i === 0 ? 1 : i - 1][s]) / 2 + 1e-9; return f <= pay(en) ? en : -1;
}
const bedenDeger = (x, s) => s === "harf" ? x[s] : sayi(x[s], 1);
function bedenSat() { const k = K.beden, t = BEDEN[k.t], i = bedenBul(k.t, k.s, k.d); return i < 0 ? null : t.s.filter(s => s[0] !== k.s).map(s => [s[1], bedenDeger(t.l[i], s[0])]); }
function bedenSonuc() {
  const k = K.beden, t = BEDEN[k.t], i = String(k.d).trim() ? bedenBul(k.t, k.s, k.d) : -2, l = bedenSat();
  return (i === -2 ? '<p class="not">Elindeki numarayı yaz ya da aşağıdaki çizelgeden bak.</p>' : !l ? '<p class="not uyari" role="status">Bu numara çizelgede yok.</p>' : `<div class="grp" role="status">${l.map(x => `<div class="brm"><span>${x[0]}</span><b>${x[1]}</b></div>`).join("")}</div><button class="iki genis" data-a="bedenpaylas">${ik("paylas")}Paylaş</button>`) +
    `<h2 class="bs">Bütün çizelge</h2><div class="kart czk"><table class="cizelge"><tr>${t.s.map(s => `<th>${s[1]}</th>`).join("")}</tr>${t.l.map((x, n) => `<tr class="${n === i ? "sec" : ""}">${t.s.map(s => `<td>${bedenDeger(x, s[0])}</td>`).join("")}</tr>`).join("")}</table></div><p class="not">${t.not}</p>`;
}
ALET.beden = { ad: "Beden çevirici", ciz: () => { const k = K.beden, t = BEDEN[k.t]; return `${ust("Beden çevirici")}${bolme("bedentur", Object.keys(BEDEN).map(x => [x, BEDEN[x].ad]), k.t)}<div class="ikialan"><label class="alan buyuk" style="flex:.7"><span>Numara</span><input id="f_bdd" value="${kac(k.d)}" autocomplete="off" autocapitalize="characters" ${k.s === "harf" ? "" : 'inputmode="decimal"'}></label><label class="alan"><span>Nerenin ölçüsü</span><select id="f_bds" style="min-height:62px">${t.s.map(s => `<option value="${s[0]}" ${s[0] === k.s ? "selected" : ""}>${s[1]}</option>`).join("")}</select></label></div><div id="t_bdn">${bedenSonuc()}</div>`; } };

// ---- not defteri: yalnız bu telefonda durur ------------------------------------------------------------------------------------------------------
const NOT_EN = 20000, NOT_SAYI = 300;
const notBas = m => { const s = String(m || "").trim().split("\n")[0].trim(); return s.length > 60 ? s.slice(0, 59) + "…" : s; };
const notBul = id => K.notlar.find(x => x.id === id);
ALET.notlar = { ad: "Not defteri",
  ciz: () => `${ust("Not defteri", yuv("notekle", "arti", "Not ekle"))}${K.notlar.length ? `${K.notlar.length > 4 ? `<label class="ara">${ik("ara")}<input id="f_nara" type="search" value="${kac(S.nara || "")}" placeholder="Notlarda ara" autocomplete="off" aria-label="Notlarda ara"></label>` : ""}<div id="t_notl">${notListe()}</div><button class="ana genis" data-a="notekle">${ik("arti")}Not ekle</button>` : bos("notlar", "Not yok", "Telefon numarası, ölçü, alınacaklar, aklına gelen… Yazdığın anda saklanır.", '<button class="ana" data-a="notekle">Not ekle</button>')}<p class="not">Notlar yalnız bu telefonda durur, hiçbir yere gönderilmez. Ayarlar sekmesindeki yedeğe dahildir.</p>` };
const NOT_DUZEN = { ad: "Not", tam: true,
  ciz: p => { const x = notBul(p.id) || { m: "" }; return `${ust("Not", yuv("notsabit", x.s ? "yildiz" : "yildizbos", x.s ? "Üstten indir" : "Üste sabitle", `aria-pressed="${!!x.s}"`) + yuv("notpaylas", "paylas", "Paylaş") + yuv("notsil", "cop", "Notu sil"))}<textarea id="f_not" class="notm" maxlength="${NOT_EN}" placeholder="Buraya yaz" aria-label="Not">${kac(x.m)}</textarea><div class="altyz" id="t_nots">${notAlt(x.m)}</div><div class="tus" style="padding-top:0"><button class="iki" data-a="notkop" data-v="${kac(p.id)}">${ik("kopya")}Kopyala</button><button class="iki" data-a="notses">${ik("mik")}Söyle</button><button class="ana" data-a="geri">Bitti</button></div>`; },
  acildi(p) { S.notid = p.id; const e = $("#f_not"); if (e && !e.value) e.focus(); }, kapandi() { const x = notBul(S.notid); if (x && !x.m.trim()) { K.notlar = K.notlar.filter(q => q !== x); kaydet(); } } };
const notAlt = m => { const s = yaziSay(m); return `${sayi(s.kar, 0)} harf · ${sayi(s.kelime, 0)} kelime · yazdıkça saklanır`; };

// ---- her alette bilgi düğmesi -----------------------------------------------------------------------------------------------------------------------
const YARDIM = {
  cetvel: "İki kırmızı çizgiyi ölçeceğin şeyin iki ucuna sürükle; aradaki uzunluk altta yazar. Ölçü şaşıyorsa sağ üstteki ayar düğmesinden bir banka kartıyla bir kez ayarla.",
  terazi: "Telefonu yan kenarıyla rafa ya da tabloya yasla; balon ortaya gelip yeşil olunca düzdür. Masaya yatırırsan yüzeyin iki yöndeki eğimini gösterir. Kılıf ya da kamera çıkıntısı şaşırtıyorsa düz bir yere koyup “Şu anki yeri sıfır say” de.",
  aci: "“Telefonu yasla”: telefonun uzun kenarını ölçeceğin yere daya, açıyı ve eğimi okur; dik dururken düşeyden ne kadar kaçtığını da söyler (şakül). “Ekranda ölç”: küçük bir parçayı ekrana koy, iki kolu kenarlarına sürükle.",
  pusula: "Telefonu yere paralel tut. Kırmızı ok kuzeyi gösterir. Yanlış gösteriyorsa telefonu havada sekiz çizerek çevir, metalden ve mıknatıslı kılıftan uzak tut. Sağ üstteki düğme kıbleyi de gösterir; bunun için konumun bir kez okunur.",
  metal: "Telefonu duvardan uzakta açıp birkaç saniye bekle, sonra üst kenarını duvara yakın, yavaşça gezdir. Sayı ve ses arttıkça demire yaklaşıyorsun. Yalnız demir ve çelik bulur; bakır kablo ve plastik boruyu göremez.",
  gurultu: "Telefonu sesin geldiği yöne tut, mikrofonu elinle kapatma. Şimdiki, en az, ortalama ve en çok değeri gösterir. Yaklaşık ölçer; ses kaydedilmez.",
  isik: "Ekranı ışığa doğru tut; algılayıcı ön yüzde, üst kenardadır. Tezgâh ve kasa için 300–500 lüks iyidir.",
  titresim: "Telefonu ölçeceğin şeyin üstüne düz koy ve elini çek. Sayı büyüdükçe sarsıntı artar. Aynı makineyi ayar öncesi ve sonrası karşılaştırmak için kullan.",
  hizgps: "Açık havada birkaç saniye bekle; hızın, deniz seviyesinden yüksekliğin ve gittiğin yol uydudan gelir. Alttaki düğmeyle bulunduğun yeri paylaşabilirsin.",
  fener: "Ortadaki büyük düğme feneri açıp kapatır. Altından düz, yanıp sönen, hızlı ya da SOS (imdat işareti) seç. Flaşı olmayan telefonda “Ekranı ışık yap” kullanılır.",
  buyutec: "Kamerayı küçük yazıya tut, alttaki çubukla yakınlaştır. “Dondur” görüntüyü sabitler, “Işık” flaşı yakar, “Renk” yazıyı daha okunur yapar.",
  ayna: "Ön kamerayı ayna gibi gösterir. “Dondur” görüntüyü sabitler; karanlıkta “Ekranı parlat” yüzünü biraz aydınlatır. Görüntü kaydedilmez.",
  boy: "Önce artıyı ölçeceğin şeyin yere değdiği yere getirip düğmeye bas: uzaklığı bulur. Sonra tepesine nişan alıp yeniden bas: boyunu bulur. Doğru çıkması için sağ üstten telefonu tuttuğun yüksekliği yaz. Düz zeminde çalışır.",
  renk: "Ortadaki artıyı rengin üstüne getir; adını ve kodunu yazar. “Dondur” ile sabitle, kodu boyacıya göstermek için kopyala. Işığa göre renk biraz değişik görünebilir.",
  birim: "Üstten ne çevireceğini seç, değeri yaz, birimini seç; öbür birimlerin hepsi altta çıkar. Dönüm, evlek, arşın, okka gibi eski ölçüler de var.",
  yuzde: "İki sayı yaz; indirim, zam, oran ve değişim hesaplarının hepsi birlikte çıkar. Örnek: 200 ve 15 yazarsan 200'ün %15'i, %15 zamlısı ve indirimlisi görünür.",
  bolus: "Hesabı ve kişi sayısını yaz; bahşiş eklemek istersen oranını seç ya da kendin yaz. Kişi başına düşeni gösterir.",
  usta: "Üstten işi seç, ölçüleri metre olarak yaz. Kaç kutu fayans, kaç litre boya, kaç rulo kâğıt, kaç torba malzeme, kaç tuğla, kaç metre perdelik gerektiğini hesaplar; merdivenin basamağını böler.",
  mutfak: "Malzemeyi seç, tarifteki ölçüyü yaz. Bardak, kaşık, gram ve mililitre karşılıkları altta çıkar. Yabancı tariflerdeki “cup” ölçüsü de var.",
  beden: "Ayakkabı ya da giyimi seç, elindeki numarayı yaz ve o numaranın nerenin ölçüsü olduğunu seç. Öbür ülkelerdeki karşılığını gösterir.",
  iban: "IBAN'ı yaz ya da yapıştır. Yanlış ya da eksik rakam varsa söyler, bankayı gösterir. Sık kullandıklarını adıyla saklayabilirsin.",
  kura: "İsim listesinden çekiliş yap ya da takımlara böl; sayı tut, zar ya da yazı tura at. Sonuç her seferinde rastgeledir.",
  sayac: "Saymak için büyük alana dokun. Sağ üstteki artıyla ayrı ayrı sayaçlar açabilirsin; “Düzenle” ile her dokunuşta 12 artmasını ya da hedefe gelince titremesini sağla.",
  krono: "Başlat'a bas; “Tur” o ana kadarki süreyi listeye yazar. Uygulamadan çıksan da saymayı sürdürür. Sağ üstten süreyi ve turları paylaşabilirsin.",
  zaman: "Hazır sürelerden birine dokun ya da sağ üstteki artıyla adını ve süresini kendin yaz. Aynı anda birkaç zamanlayıcı çalışır. Süre dolunca öter; bunun için uygulama ekranda açık kalmalı.",
  tarih: "“Arası” iki tarih arasında kaç gün olduğunu, “Ekle” bir tarihten şu kadar gün sonrasını bulur. “Geri sayım”a önemli günleri yaz, kaç gün kaldığını göstersin.",
  saat: "Sağ üstteki artıyla şehir ekle. Orada saatin kaç olduğunu ve aradaki farkı gösterir; yaz saati kendiliğinden hesaba katılır.",
  metronom: "Hızı çubukla ayarla ya da “Ritmi dokunarak ver” düğmesine istediğin hızda art arda dokun. Başlat'a basınca vuruşları sayar; ölçünün ilk vuruşu tiz çıkar.",
  notlar: "Artıya dokun ve yaz; yazdığın anda saklanır. Listedeki nota dokununca açılır, yanındaki düğme kopyalar.",
  yazi: "Yazıyı yaz ya da yapıştır: harf, kelime ve satır sayısını gösterir. Alttaki düğmeler büyük ya da küçük harfe çevirir, fazla boşlukları siler, satırları sıralar.",
  sifre: "Her açışta tahmin edilemeyen yeni bir şifre üretir. Uzunluğu ve içinde ne olacağını seç, beğendiğini kopyala. Şifre saklanmaz, bir yere yazmayı unutma.",
  tabela: "Yazıyı yaz, rengini ve hızını seç, “Ekranda göster”e bas. Telefonu yan tut; uzaktan okunur. Kapatmak için ekrana dokun.",
  qrokut: "Kodu ekranın ortasına getir, kendiliğinden okur. Karanlıkta alttaki “Işık” düğmesini kullan. Okuttukların Karekod sekmesinde listelenir."
};
for (const a in YARDIM) if (ALET[a]) { const t = ALET[a], c = t.ciz; t.ciz = p => { const h = c.call(t, p), d = yuv("yardim", "bilgi", "Nasıl kullanılır"), i = h.indexOf("</h1>"); return i < 0 ? h : h.slice(0, i + 5) + d + h.slice(i + 5); }; }

const EK5_EYLEM = {
  yardim: () => { const y = ustSayfa(), c = y && aletBul(y.ad); if (y && YARDIM[y.ad]) pencere("yardim", `<h2>${kac(c ? c[1] : ALET[y.ad].ad)}</h2><p class="yrd">${kac(YARDIM[y.ad])}</p><button class="ana genis" data-a="kapat">Tamam</button>`); },
  titsifir: () => { AL.k = []; AL.l = []; AL.n = 0; AL.top = 0; AL.mx = 0; for (const k of ["t_tmx", "t_tor", "t_tg"]) $("#" + k).textContent = "–"; },
  aynadon: () => { const v = $("#t_vid"); if (!AL.akis || !v) return; AL.don = !AL.don; if (AL.don) v.pause(); else v.play().catch(() => {}); $("#t_ayd").textContent = AL.don ? "Devam" : "Dondur"; },
  aynaisik: (d, b) => { AL.parlak = !AL.parlak; yerel("parlaklik", AL.parlak ? 100 : -1); b.textContent = AL.parlak ? "Parlaklığı geri al" : "Ekranı parlat"; b.setAttribute("aria-pressed", !!AL.parlak); },
  mutfakpaylas: () => { const l = mutfakSat(), k = K.mutfak; if (!l) { serit("Önce ne kadar olduğunu yaz"); return; } yerel("paylas", `${k.d.trim()} ${MUTFAK_B.find(b => b[0] === k.b)[1]} ${kucukTr(MUTFAK.find(x => x[0] === k.m)[1])} (yaklaşık):\n` + l.map(x => x[1] + " " + x[0]).join("\n")); },
  bedentur: d => { if (!BEDEN[d.v]) return; K.beden = { t: d.v, s: "eu", d: "" }; kaydet(); ciz(); },
  bedenpaylas: () => { const l = bedenSat(), k = K.beden, t = BEDEN[k.t]; if (l) yerel("paylas", `${t.ad}: ${t.s.find(s => s[0] === k.s)[1]} ${bedenDeger(t.l[bedenBul(k.t, k.s, k.d)], k.s)}\n` + l.map(x => x[0] + ": " + x[1]).join("\n")); },
  notekle: () => { if (K.notlar.length >= NOT_SAYI) { serit("Not defteri doldu. Eski notlardan sil."); return; } const id = Date.now().toString(36) + rast(1000); K.notlar.push({ id, m: "", z: Date.now() }); kaydet(); sayfaAc("notduzen", { id }); },
  notac: d => { if (notBul(d.v)) sayfaAc("notduzen", { id: d.v }); }, notkop: d => { const x = notBul(d.v); if (!x || !x.m.trim()) { serit("Not boş"); return; } yerel("kopyala", x.m); serit("Not kopyalandı"); },
  notpaylas: () => { const x = notBul(S.notid); if (!x || !x.m.trim()) { serit("Not boş"); return; } yerel("paylas", x.m); },
  notsil: () => { const x = notBul(S.notid), e = K.notlar.slice(); if (!x) return; K.notlar = e.filter(q => q !== x); kaydet(); sayfaGeri(); if (x.m.trim()) serit("Not silindi", "Geri al", () => { K.notlar = e; kaydet(); ciz(); }); },
  birimpaylas: () => { const v = sayiOku(K.birim.d), t = BIRIM[K.birim.t]; if (v == null) { serit("Önce bir değer yaz"); return; } yerel("paylas", `${birimYaz(v)} ${t.b.find(b => b[0] === K.birim.b)[1]} =\n` + t.b.filter(b => b[0] !== K.birim.b).map(b => birimYaz(birimCevir(K.birim.t, K.birim.b, b[0], v)) + " " + b[1]).join("\n")); },
  yuzdepaylas: () => { const a = sayiOku(K.yuzde.a), b = sayiOku(K.yuzde.b); if (a == null || b == null) return; yerel("paylas", yuzdeSat(a, b).map(x => x[0] + ": " + x[1]).join("\n")); }
};
const EK5_GIRDI = {
  f_ayk: x => aynaYak(Number(x.value)), f_md: x => { K.mutfak.d = x.value; kaydet(); $("#t_mu").innerHTML = mutfakSonuc(); }, f_bdd: x => { K.beden.d = x.value; kaydet(); $("#t_bdn").innerHTML = bedenSonuc(); },
  f_not: x => { const n = notBul(S.notid); if (!n) return; n.m = x.value.slice(0, NOT_EN); n.z = Date.now(); kaydet(); $("#t_nots").textContent = notAlt(n.m); },
  f_bah: x => { const v = x.value.trim(); K.bolus.b = v || "0"; kaydet(); $$("[data-a=bolusbah]").forEach(e => { const s = e.dataset.v === K.bolus.b; e.classList.toggle("sec", s); e.setAttribute("aria-pressed", s); }); $("#t_bol").innerHTML = bolusSonuc(); }
};
const EK5_DEGIS = { f_mm: x => { K.mutfak.m = x.value; kaydet(); $("#t_mu").innerHTML = mutfakSonuc(); }, f_mb: x => { K.mutfak.b = x.value; kaydet(); $("#t_mu").innerHTML = mutfakSonuc(); }, f_bds: x => { K.beden.s = x.value; K.beden.d = ""; kaydet(); ciz(); } };

/** Yedekten ya da eski sürümden gelen kayıt: bozuk parça ekranı çökertmesin diye ayıklanır. */
function ek5Duzelt() {
  const dizi = (a, f) => Array.isArray(a) ? a.filter(x => x != null && f(x)) : [], o = (v, y) => Object.assign({}, y, v && typeof v === "object" && !Array.isArray(v) ? v : {}), yz = v => typeof v === "string" || typeof v === "number" ? String(v) : "", say = (v, y) => typeof v === "number" && isFinite(v) ? v : y;
  K.notlar = dizi(K.notlar, x => typeof x === "object" && typeof x.m === "string" && x.m.trim()).slice(0, NOT_SAYI).map((x, i) => Object.assign({ id: yz(x.id) || "n" + i, m: x.m.slice(0, NOT_EN), z: say(x.z, 0) }, x.s === true ? { s: true } : {})).filter((x, i, l) => l.findIndex(q => q.id === x.id) === i);
  const m = o(K.mutfak, { m: "un", b: "su", d: "1" }); K.mutfak = { m: MUTFAK.some(x => x[0] === m.m) ? m.m : "un", b: MUTFAK_B.some(x => x[0] === m.b) ? m.b : "su", d: yz(m.d) };
  const b = o(K.beden, { t: "ayk", s: "eu", d: "" }), bt = BEDEN[b.t] ? b.t : "ayk"; K.beden = { t: bt, s: BEDEN[bt].s.some(x => x[0] === b.s) ? b.s : "eu", d: yz(b.d) };
  K.qr = dizi(K.qr, x => typeof x === "object" && !!QTUR[x.t] && x.v && typeof x.v === "object").map((x, i) => { const v = {}; for (const a of QTUR[x.t].al) v[a[0]] = yz(x.v[a[0]]); return { id: yz(x.id) || "q" + i, t: x.t, v }; });
  K.okunan = dizi(K.okunan, x => typeof x === "object" && typeof x.m === "string" && !!x.m).slice(0, 40).map(x => BARKOD_AD[x.f] ? { m: x.m, z: say(x.z, 0), f: x.f } : { m: x.m, z: say(x.z, 0) });
  K.son = dizi(K.son, x => typeof x === "object" && /^\d{8,15}$/.test(x.d)).slice(0, 30).map(x => ({ d: x.d, z: say(x.z, 0), a: yz(x.a) })); K.mesaj = dizi(K.mesaj, x => typeof x === "string" && !!x.trim());
  const k = o(K.kro, {}); K.kro = { a: Math.max(0, say(k.a, 0)), b: Math.max(0, say(k.b, 0)), t: dizi(k.t, x => typeof x === "number" && isFinite(x) && x >= 0) };
  const u = o(K.kura, {}); K.kura = { t: ["ad", "sayi", "zar", "para"].includes(u.t) ? u.t : "ad", ad: yz(u.ad), n: yz(u.n) || "1", tk: yz(u.tk), a: yz(u.a) || "1", b: yz(u.b) || "100", z: [1, 2, 3].includes(u.z) ? u.z : 2}; if (u.dus === true) K.kura.dus = true; const kl = dizi(u.l, x => typeof x === "object" && typeof x.ad === "string" && typeof x.m === "string").slice(0, 30).map(x => ({ ad: x.ad.slice(0, 40), m: x.m.slice(0, 5000) })); if (kl.length) K.kura.l = kl;
  const us = o(K.usta, {}); for (const a in us) if (a !== "s" && (!USTA[a] || !us[a] || typeof us[a] !== "object")) delete us[a]; us.s = USTA[us.s] ? us.s : "fayans"; K.usta = us;
  const br = o(K.birim, {}); K.birim = { t: BIRIM[br.t] ? br.t : "uzunluk", b: yz(br.b) || "cm", d: yz(br.d) };
  K.ayar.goz = Math.max(30, Math.min(250, say(K.ayar.goz, 150))); K.ayar.db = Math.max(-15, Math.min(15, say(K.ayar.db, 0))); K.cetvel = K.cetvel > 3.5 && K.cetvel < 9 ? K.cetvel : 0;
  K.yer = K.yer && typeof K.yer === "object" && typeof K.yer.lat === "number" && typeof K.yer.lon === "number" ? { lat: K.yer.lat, lon: K.yer.lon, sapma: say(K.yer.sapma, 0) } : null;
  K.yuzde = { a: yz(K.yuzde.a), b: yz(K.yuzde.b) }; K.bolus = { t: yz(K.bolus.t), n: yz(K.bolus.n), b: yz(K.bolus.b) || "0", y: !!K.bolus.y };
}
