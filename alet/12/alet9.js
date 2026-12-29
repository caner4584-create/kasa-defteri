"use strict";
/* Alet çantası — dokuzuncu çekmece (arayüz 11): sonuç defteri, şeritli hesap makinesi, "sığar mı". Yeni köprü yöntemi istemez. */
const IK9 = {
  defter: "M18 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zM6 4h2v16H6zm12 16h-8V4h8zM12 7h4v2h-4zm0 4h4v2h-4z",
  hesapmak: "M5 2h14a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 2v16h14V4zm2 2h10v4H7zm0 6h2v2H7zm4 0h2v2h-2zm4 0h2v6h-2zm-8 4h2v2H7zm4 0h2v2h-2z",
  sigar: "M3 3h2v18H3zm16 0h2v18h-2zM8 7h8v10H8zm2 2v6h4V9z"
};

// ---- sonuç defteri -----------------------------------------------------------------------------------------------------------------------
const DEF_KAC = 500, DEF_ALET = ["terazi", "boy", "pusula", "gurultu", "birim", "usta", "krono", "tarih", "aci", "yuzde", "kdv", "bolus", "hizgps", "isik", "renk", "mutfak", "beden", "titresim", "sekil", "oran", "elektrik", "sigar"];
const defBul = id => K.defter.find(x => x.id === id), defYerler = () => { const l = []; for (const x of K.defter) if (x.y && !l.includes(x.y)) l.push(x.y); return l; };
/** Açık aletin ekranındaki seçim, ölçü ve sonucu okur: {s: büyük sonuç, d: [[ad, değer]]}; sonuç yoksa null. */
function defOku() {
  const el = $("#ekran"), y = k => k.textContent.replace(/\s+/g, " ").trim(), gor = k => k.offsetParent !== null && !k.closest("[hidden]"), d = [], ek = (a, b) => { if (b && d.length < 24) d.push([a.slice(0, 60), b.slice(0, 120)]); };
  $$(".bol .sec,.cip .sec", el).filter(gor).forEach(k => ek("", y(k)));
  $$("label.alan", el).filter(gor).forEach(k => { const g = $("input,select", k), a = $("span", k); if (!g || !a || !g.value) return; ek(y(a).replace(/ \(istersen\)/, ""), g.tagName === "SELECT" ? y(g.options[g.selectedIndex]) : /^\d{4}-\d\d-\d\d$/.test(g.value) ? g.value.split("-").reverse().join(".") : g.value); });
  const say = d.length, b = $$(".dev,.kro", el).filter(gor).map(y).find(m => /[0-9A-Za-zÇĞİÖŞÜçğıöşü]/.test(m) && !/^–|^[0:,]+$/.test(m)) || "";
  $$(".altyz", el).filter(gor).slice(0, 1).forEach(k => ek("", y(k)));
  $$(".brm", el).filter(gor).forEach(k => { const a = $("span", k), c = $("b", k); if (a && c) ek(y(a), y(c)); });
  const r = $$(".brm", el).filter(gor).map(k => $("b", k)).filter(Boolean).map(y)[0]; if (!b && (d.length <= say || !r)) return null;
  return { s: (b || r).slice(0, 120), d };
}
const defSatir = l => l.map(x => x[0] ? x[0] + ": " + x[1] : x[1]).join(" · ");
const defMetin = x => (x.ad || x.b) + ": " + x.s + (x.ad && x.b ? " (" + x.b + ")" : "") + (x.d.length ? "\n  " + defSatir(x.d) : "");
const defSuz = () => { const q = sade(S.dara || ""); return K.defter.filter(x => (!S.dyer || x.y === S.dyer) && (!q || sade([x.ad, x.y, x.b, x.s, defSatir(x.d)].join(" ")).includes(q))); };
function defListe() {
  const l = defSuz(); if (!l.length) return '<p class="not" role="status">Defterde böyle bir kayıt yok.</p>';
  const kume = new Map(); for (const x of l) { const a = x.y || ""; if (!kume.has(a)) kume.set(a, []); kume.get(a).push(x); }
  return Array.from(kume).map(([a, k]) => `${kume.size > 1 || a ? `<h2 class="bs">${kac(a || "Yeri yazılmamış")}</h2>` : ""}<div class="grp">${k.map(x => `<div class="hz"><button data-a="defac" data-v="${kac(x.id)}"><b>${kac(x.ad || x.b)} <span class="dfs">${kac(x.s)}</span></b><small>${kac((x.ad && x.b ? x.b + " · " : "") + tarihYaz(x.z, new Date(x.z).getFullYear() !== new Date().getFullYear()))}${x.d.length ? " · " + kac(defSatir(x.d).slice(0, 90)) : ""}</small></button><button class="yu" data-a="kopya" data-v="${kac(x.s)}" aria-label="Sonucu kopyala: ${kac(x.ad || x.b)}">${ik("kopya")}</button></div>`).join("")}</div>`).join("");
}
ALET.defter = { ad: "Sonuç defteri",
  ciz: () => { const y = defYerler(); if (S.dyer && !y.includes(S.dyer)) S.dyer = ""; return `${ust("Sonuç defteri", yuv("defekle", "arti", "Elle ölçü ekle"))}${!K.defter.length ? bos("defter", "Defter boş", "Ölçtüğün ya da hesapladığın şeyi kaybetme: alette sonuç çıkınca üstteki defter düğmesine dokun. İstersen ölçüyü elle de yaz.", '<button class="ana" data-a="defekle">Elle ölçü ekle</button>') : `${K.defter.length > 5 ? `<label class="ara">${ik("ara")}<input id="f_dara" type="search" value="${kac(S.dara || "")}" placeholder="Defterde ara" autocomplete="off" aria-label="Defterde ara"></label>` : ""}${y.length > 1 ? cipler("defyer", [["", "Hepsi"]].concat(y.map(a => [a, a])), S.dyer || "", true) : ""}<div id="t_def">${defListe()}</div><button class="iki genis" data-a="defpaylas">${ik("paylas")}Listeyi paylaş</button>`}`; },
  kapandi: () => { S.dara = ""; } };
/** v: {id?, a, b, s, d, ad, y}. Elle eklenen kayıtta b (alet adı) boştur ve sonucu kişi yazar. */
function defPencere(v) {
  S.def = v; const elle = !v.b, y = defYerler().slice(0, 12);
  pencere("def", `<h2>${v.id ? "Kaydı düzenle" : elle ? "Elle ölçü ekle" : "Deftere yaz"}</h2>${elle ? "" : `<div class="kart dfk"><b>${kac(v.s)}</b><small>${kac(v.b)}${v.d.length ? " · " + kac(defSatir(v.d)) : ""}</small></div>`}<form id="g_def">${alan("f_dad", elle ? "Neyin ölçüsü?" : "Bu ne? (istersen)", v.ad || "", 'maxlength="60" placeholder="Pencere eni"')}${elle ? alan("f_ds", "Ölçü ya da sonuç", v.s || "", 'maxlength="120" placeholder="145 cm"') : ""}${alan("f_dy", "Nereye ait? (istersen)", v.y || "", 'maxlength="40" placeholder="Salon, araba, yazlık…"')}${y.length ? `<div class="cip">${y.map(a => `<button type="button" data-a="defyaz" data-v="${kac(a)}">${kac(a)}</button>`).join("")}</div>` : ""}<button class="ana genis">${v.id ? "Kaydet" : "Deftere yaz"}</button></form>${v.id ? `<div class="cift"><button class="iki" data-a="deftek">${ik("paylas")}Paylaş</button><button class="iki" data-a="defsil">${ik("cop")}Sil</button></div>${v.a && ALET[v.a] ? `<button class="bag" data-a="defalet">${kac(ALET[v.a].ad)} aletini aç</button>` : ""}` : ""}`);
}
const defGoster = () => { if (ustSayfa() && ustSayfa().ad === "defter") ciz(); };

// ---- şeritli hesap makinesi -------------------------------------------------------------------------------------------------------------------
/** "120+%18", "(3+4)×2,5" → sayı; yarım ya da hatalıysa null. "a+%b" ve "a+b%" a'nın yüzdesini ekler. */
function hesapla(m) {
  const t = String(m).replace(/\s/g, "").match(/\d[\d.]*(?:,\d*)?|,\d+|[-+×÷*/()%]/g) || []; let i = 0; if (t.join("") !== String(m).replace(/\s/g, "")) return null;
  const HATA = {}, oku = s => { const n = Number(s.replace(/\./g, "").replace(",", ".")); if (!Number.isFinite(n)) throw HATA; return n; };
  // {n, y}: y doğruysa sayı yüzdedir (n = b/100)
  const tek = () => { const x = t[i++]; if (x === "-") { const r = tek(); return { n: -r.n, y: r.y }; } if (x === "+") return tek(); if (x === "%") { const r = tek(); return { n: r.n / 100, y: true }; } let r; if (x === "(") { r = { n: top(), y: false }; if (t[i++] !== ")") throw HATA; } else if (x && /[\d,]/.test(x[0])) r = { n: oku(x), y: false }; else throw HATA; while (t[i] === "%") { const s = t[i + 1]; if (s && /[\d,(]/.test(s[0])) throw HATA; i++; r = { n: r.n / 100, y: true }; } return r; };
  const carp = () => { let a = tek(); while (/^[×÷*/]$/.test(t[i] || "")) { const o = t[i++], b = tek(); if (/[÷/]/.test(o) && !b.n) throw HATA; a = { n: /[÷/]/.test(o) ? a.n / b.n : a.n * b.n, y: false }; } return a; };
  const top = () => { const ilk = carp(); let a = ilk.n; while (t[i] === "+" || t[i] === "-") { const o = t[i++], b = carp(), k = b.y ? a * b.n : b.n; a = o === "+" ? a + k : a - k; } return a; };
  try { if (!t.length) return null; const r = top(); return i === t.length && Number.isFinite(r) ? Number(r.toPrecision(14)) || 0 : null; } catch (x) { if (x === HATA) return null; throw x; }
}
const hesYaz = n => Math.abs(n) >= 1e15 || (n && Math.abs(n) < 1e-6) ? n.toExponential(6).replace(/\.?0*e/, "e").replace(".", ",").replace(/e\+?/, " × 10^") : sayi(n, 6);
/** İfadedeki sayıları binlik ayraçla gösterir; yazılan ondalık olduğu gibi kalır. */
const hesGoster = m => String(m).replace(/\d+(,\d*)?/g, s => { const p = s.split(","); return p[0].replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (p.length > 1 ? "," + p[1] : ""); }).replace(/([-+×÷])/g, " $1 ").replace(/^ - /, "-").replace(/\( - /g, "(-").trim();
/** Sonucu sıradaki hesaba verilecek düz yazı: 14 anlamlı basamak, üstel gösterim yok. Yazılamayacak kadar büyükse "". */
const hesDuz = n => { if (!n) return "0"; const a = Math.abs(n); return a >= 1e21 ? "" : Number(n.toPrecision(14)).toFixed(Math.max(0, Math.min(40, 13 - Math.floor(Math.log10(a))))).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "").replace(".", ","); };
/** Elle düzeltilen satır: "1.250" binliktir, "0.125" ve "1.5" ondalık. */
const hesNokta = m => m.replace(/\d[\d.]*(?:,\d*)?/g, x => /^[1-9]\d{0,2}(?:\.\d{3})+(?:,|$)/.test(x) ? x.replace(/\./g, "") : x.replace(/\./g, ","));
const HES_KAC = 200, HES_TUS = [["C", "C", "Temizle"], ["()", "( )", "Parantez"], ["%", "%", "Yüzde"], ["÷", "÷", "Böl"], ["7"], ["8"], ["9"], ["×", "×", "Çarp"], ["4"], ["5"], ["6"], ["-", "−", "Çıkar"], ["1"], ["2"], ["3"], ["+", "+", "Topla"], ["0"], [","], ["sil", "⌫", "Son yazılanı sil"], ["=", "=", "Hesapla ve şeride yaz"]];
const hesTop = () => K.hesap.l.reduce((a, x) => a + (hesapla(x.i) || 0), 0);
const hesSerit = () => !K.hesap.l.length ? '<p class="not">Her “=” burada bir satır olur; satıra dokunup ad verebilir, düzeltebilirsin. Hepsinin toplamı altta durur.</p>' : K.hesap.l.map((x, i) => { const r = hesapla(x.i); return `<button class="hss" data-a="hessat" data-i="${i}"><span>${x.ad ? `<b>${kac(x.ad)}</b>` : ""}<small>${kac(hesGoster(x.i))}</small></span><strong>${r == null ? "–" : hesYaz(r)}</strong></button>`; }).join("");
function hesTaze() { const h = K.hesap, r = hesapla(h.y), g = $("#t_hsy"); if (!g) return; g.textContent = h.y ? hesGoster(h.y) : "0"; g.className = "hsy" + (g.textContent.length > 24 ? " cu" : g.textContent.length > 13 ? " u" : ""); g.scrollLeft = 1e6; $("#t_hsr").textContent = r != null && /[-+×÷%]/.test(h.y.slice(1)) ? "= " + hesYaz(r) : ""; }
function hesTus(t) {
  const h = K.hesap, y = h.y, son = y.slice(-1); let n = y; if (t !== "C") S.hesE = "";
  if (t === "C") { if (!y) return; S.hesE = y; h.y = ""; h.t = 0; kaydet(); hesTaze(); return; }
  if (t === "=") return hesEsit(); if (t === "sil") n = y.slice(0, -1);
  else if (/\d/.test(t)) n = (h.t ? "" : y) + (!h.t && son === ")" ? "×" : !h.t && son === "%" && /[\d)]%$/.test(y) ? "×" : "") + t;
  else if (t === ",") { const p = h.t ? "" : (y.match(/[\d,]*$/) || [""])[0]; if (p.includes(",")) return; n = (h.t ? "" : y) + (p ? "," : !h.t && /[)%]$/.test(y) ? "×0," : "0,"); }
  else if (t === "%") { if (!y || !/[\d)]/.test(son)) return; n = y + "%"; }
  else if (t === "()") { const e = h.t ? "" : y, ac = (e.match(/\(/g) || []).length - (e.match(/\)/g) || []).length; n = ac > 0 && /[\d)%]$/.test(e) ? e + ")" : e + (/[\d)%]$/.test(e) ? "×(" : "("); }
  else { if (!y || son === "(") { if (t !== "-") return; n = y + "-"; } else if (/[-+×÷,]/.test(son)) { const k = y.replace(/[-+×÷,]+$/, ""); if (!k || k.slice(-1) === "(") return; n = k + t; } else n = y + t; }
  if (n.length > 80) { serit("Bu satır doldu. “=” ile bitir."); return; } h.y = n; h.t = 0; kaydet(); hesTaze();
}
function hesEsit() {
  const h = K.hesap; if (!h.y || h.t) return; let i = h.y.replace(/[-+×÷,(]+$/, ""); for (let a = (i.match(/\(/g) || []).length - (i.match(/\)/g) || []).length; a > 0; a--) i += ")"; const r = hesapla(i);
  if (r == null) { serit(/÷0+(?![\d,])/.test(i) ? "Sıfıra bölünmez" : "Bu hesap tamam değil"); return; } if (h.l.length >= HES_KAC) { serit("Şerit doldu. Temizle ya da paylaş."); return; }
  h.l.push({ i, ad: "" }); h.y = hesDuz(r); h.t = h.y ? 1 : 0; kaydet(); hesCiz();                       // t: sonuç duruyor; rakam yazınca yenisi başlar
}
function hesCiz() { const s = $("#t_hss"); if (!s) return; s.innerHTML = hesSerit(); s.scrollTop = 1e6; $("#t_hst").innerHTML = hesAlt(); hesTaze(); }
const hesAlt = () => K.hesap.l.length ? `<span>${K.hesap.l.length} satır</span><b>Toplam ${hesYaz(hesTop())}</b>` : "";
const hesMetin = () => K.hesap.l.map(x => (x.ad ? x.ad + ": " : "") + hesGoster(x.i) + " = " + hesYaz(hesapla(x.i) || 0)).join("\n") + (K.hesap.l.length > 1 ? "\nToplam: " + hesYaz(hesTop()) : "");
ALET.hesapmak = { ad: "Hesap makinesi", tam: true,
  ciz: () => `${ust("Hesap makinesi", yuv("hespay", "paylas", "Şeridi paylaş") + yuv("hestem", "cop", "Şeridi temizle"))}<div class="hsk"><div class="hsu"><div class="hsl" id="t_hss">${hesSerit()}</div><div class="hst" id="t_hst">${hesAlt()}</div></div><div class="hsa"><div class="hsg"><div class="hsy" id="t_hsy" role="status"></div><div class="hsr" id="t_hsr"></div></div><div class="hsb">${HES_TUS.map(x => `<button data-a="hestus" data-v="${x[0]}" class="${/^[\d,]$/.test(x[0]) ? "" : x[0] === "=" ? "es" : "is"}" ${x[2] ? `aria-label="${x[2]}"` : ""}>${x[1] || x[0]}</button>`).join("")}</div></div></div>`,
  acildi: () => hesCiz(), yenilendi: () => hesCiz() };

// ---- sığar mı ----------------------------------------------------------------------------------------------------------------------------------------
/** p×q dikdörtgeni a×b açıklıktan geçer mi: 1 düz, 2 yan yatırıp çevirerek, 0 geçmez. */
function delikten(p, q, a, b) { if (p < q) [p, q] = [q, p]; if (a < b) [a, b] = [b, a]; if (p <= a && q <= b) return 1; if (q > b || p * p + q * q <= a * a) return 0; return b >= (2 * p * q * a + (p * p - q * q) * Math.sqrt(p * p + q * q - a * a)) / (p * p + q * q) ? 2 : 0; }
const SIG = { bosluk: ["Boşluğa", [["be", "Boşluğun eni"], ["bd", "Boşluğun derinliği"], ["by", "Boşluğun yüksekliği"]]], kapi: ["Kapıdan", [["ke", "Kapının eni (kasadan kasaya)"], ["ky", "Kapının yüksekliği"]]], tavan: ["Dikerken tavana", [["ty", "Tavan yüksekliği"]]] };
function sigHesap(k) {
  const o = a => sayiOku(k.v[a]), g = ["e", "d", "y"].concat(SIG[k.s][1].map(x => x[0])), v = {}; for (const a of g) { const n = o(a); if (n == null) return null; if (!(n > 0)) return { hata: "Ölçüler sıfırdan büyük olmalı." }; v[a] = n; } const cm = n => sayi(n, 1) + " cm";
  if (k.s === "bosluk") {
    const dene = (e, d) => [["Enden", v.be - e], ["Derinlikten", v.bd - d], ["Yükseklikten", v.by - v.y]], enaz = l => Math.min(...l.map(x => x[1])), a = dene(v.e, v.d), b = dene(v.d, v.e), don = enaz(a) < 0 && enaz(b) >= 0, l = don ? b : a, m = enaz(l);
    return { ok: m >= 0, bas: m >= 0 ? don ? "Yan çevirince sığar" : "Sığar" : "Sığmaz", alt: m >= 0 ? m < 1 ? "Çok dar: 1 santimden az pay kalıyor" : "En dar yerde " + cm(m) + " pay kalır" : "En çok " + cm(-m) + " taşıyor", r: l.map(x => [x[0], x[1] >= 0 ? cm(x[1]) + " boşluk" : cm(-x[1]) + " fazla"]) };
  }
  if (k.s === "kapi") {
    const YON = { 1: ", dik", 2: ", yana eğerek", 3: ", yan devirerek" }, y = [["Dik taşı", v.e, v.y, v.d], ["Dik ve yan taşı", v.d, v.y, v.e], ["Yatır", v.e, v.d, v.y]], d = y.map(x => [x[0], x[0] === "Yatır" ? delikten(x[1], x[2], v.ke, v.ky) : x[1] <= v.ke && x[2] <= v.ky ? 1 : [0, 3, 2][delikten(x[1], x[2], v.ke, v.ky)]]), i = d.find(x => x[1] === 1) || d.find(x => x[1] === 3) || d.find(x => x[1]);
    return { ok: !!i, bas: i ? { 1: "Geçer", 2: "Eğerek geçer", 3: "Devirerek geçer" }[i[1]] : "Geçmez", alt: i ? i[0] === "Yatır" ? "Boyu öne gelecek şekilde yatırarak" : i[0] === "Dik taşı" ? "Eni kapıya bakacak şekilde" + YON[i[1]] : "Yan çevirip derinliği kapıya bakacak şekilde" + YON[i[1]] : "Hiçbir yönden kapıya sığmıyor; söküp taşımak gerekir", r: d.map(x => [x[0], ["geçmez", "geçer", "eğerek geçer", "devirerek geçer"][x[1]]]) };
  }
  const en = Math.min(v.e, v.d), c = Math.hypot(v.y, en), f = v.ty - c; if (v.y > v.ty) return { ok: false, bas: "Tavandan yüksek", alt: cm(v.y - v.ty) + " fazla", r: [] };
  return { ok: f >= 0, bas: f >= 0 ? "Dikilir" : "Tavana çarpar", alt: f >= 0 ? "Kaldırırken en üst köşe ile tavan arasında " + cm(f) + " kalır" : "Yerde kurup kaldıramazsın; " + cm(-f) + " fazla. Ayakta kur.", r: [["Kaldırırken en yüksek yer", cm(c)], ["Dik durunca kalan", cm(v.ty - v.y)]] };
}
function sigSonuc() { const r = sigHesap(K.sigar); return !r ? '<p class="not">Ölçüleri santimetre olarak yazınca sonuç burada çıkar.</p>' : r.hata ? `<p class="not uyari" role="status">${r.hata}</p>` : kartSat(`<span class="${r.ok ? "sgo" : "sgy"}">${r.bas}</span>`, r.alt, r.r) + paylasD("sigpay"); }
ALET.sigar = { ad: "Sığar mı", ciz: () => { const k = K.sigar, g = a => `<label class="alan"><span>${a[1]}</span><input id="sg_${a[0]}" data-g="sigar" data-k="${a[0]}" value="${kac(k.v[a[0]] || "")}" inputmode="decimal" autocomplete="off"></label>`; return `${ust("Sığar mı")}${bolme("sigsec", Object.keys(SIG).map(a => [a, SIG[a][0]]), k.s)}<h2 class="bs">Eşya (cm)</h2><div class="uclu">${[["e", "En"], ["d", "Derinlik"], ["y", "Yükseklik"]].map(g).join("")}</div><h2 class="bs">${k.s === "bosluk" ? "Boşluk" : k.s === "kapi" ? "Kapı" : "Oda"} (cm)</h2><div class="${SIG[k.s][1].length > 1 ? "ikili" : ""}">${SIG[k.s][1].map(g).join("")}</div><div id="t_sig">${sigSonuc()}</div><p class="not">${k.s === "bosluk" ? "Süpürgelik, priz ve kapak payını ayrıca düşün; buzdolabı gibi ısınan eşyada kullanma kılavuzundaki boşluğu bırak." : k.s === "kapi" ? "Yalnız kapının açıklığına bakar. Dar koridorda ya da merdivende dönüş yeri de gerekir; kapı kolu ve menteşe payını düş." : "Yerde yatık kurulan dolabı ayağa kaldırırken köşesi, kendi boyundan daha yükseğe çıkar."}</p>`; } };

// ---- liste, yardım ----------------------------------------------------------------------------------------------------------------------------------------
{ const g = a => GRUP.find(x => x[0] === a)[2]; g("hesap").unshift("hesapmak"); g("olcum").push("sigar"); g("yazi").unshift("defter"); }
Object.assign(ALET_EK, { defter: "olcu sonuc kaydet liste oda salon sakla gecmis", hesapmak: "topla cikar carp bol serit fis toplam makine kalkulator", sigar: "dolap buzdolabi kapi esya gecer koltuk tavan bosluk mobilya tasinma" });
const YARDIM9 = {
  defter: "Aletlerde sonuç çıkınca üstteki defter düğmesine dokun; ölçü ve sonuç burada durur. “Nereye ait” yazarsan (Salon, Araba) kayıtlar ona göre toplanır. Bir satıra dokununca düzeltir, paylaşır ya da silersin.",
  hesapmak: "“=” deyince hesap şeride yazılır, sonucu sıradaki hesaba geçer. Satıra dokunup ad ver ya da düzelt; toplam kendiliğinden değişir. 200 + 18 % yazınca yüzde 18 eklenir.",
  sigar: "Eşyanın ve yerin ölçülerini santimetre yaz. Boşluğa sığıp sığmadığını, kapıdan hangi yönde geçtiğini, yerde kurulan dolabın dikilirken tavana çarpıp çarpmadığını söyler."
};
Object.assign(YARDIM, YARDIM9);
for (const a in YARDIM9) { const t = ALET[a], c = t.ciz; t.ciz = p => { const h = c.call(t, p), i = h.indexOf("</h1>") + 5; return h.slice(0, i) + yuv("yardim", "bilgi", "Nasıl kullanılır") + h.slice(i); }; }
for (const a of DEF_ALET) if (ALET[a]) { const t = ALET[a], c = t.ciz; t.ciz = p => { const h = c.call(t, p), i = h.indexOf("</h1>") + 5; return i < 5 ? h : h.slice(0, i) + yuv("defyeni", "defter", "Sonucu deftere yaz") + h.slice(i); }; }

const EK9_EYLEM = {
  defyeni: () => { const y = ustSayfa(), r = defOku(); if (!r) { serit("Önce bir sonuç çıksın"); return; } if (K.defter.length >= DEF_KAC) { serit("Defter doldu. Eskilerden sil."); return; } defPencere({ a: y.ad, b: ALET[y.ad].ad, s: r.s, d: r.d, ad: "", y: S.dsony || "" }); },
  defekle: () => { if (K.defter.length >= DEF_KAC) { serit("Defter doldu. Eskilerden sil."); return; } defPencere({ a: "", b: "", s: "", d: [], ad: "", y: S.dyer || "" }); }, defac: d => { const x = defBul(d.v); if (x) defPencere(Object.assign({}, x)); }, defyaz: d => { $("#f_dy").value = d.v; }, defyer: d => { S.dyer = d.v; ciz(); },
  defsil: () => { const i = K.defter.findIndex(x => x.id === S.def.id), x = K.defter[i]; if (!x) return; K.defter.splice(i, 1); kaydet(); pencereKapat(); defGoster(); serit("Silindi", "Geri al", () => { K.defter.splice(i, 0, x); kaydet(); defGoster(); }); },
  deftek: () => yerel("paylas", defMetin(defBul(S.def.id))), defalet: () => { const a = S.def.a; pencereKapat(); S.yol = []; sayfaAc(a); }, defgit: () => { S.sekme = "alet"; S.yol = []; sayfaAc("defter"); },
  defpaylas: () => { const l = defSuz(); if (!l.length) { serit("Paylaşılacak kayıt yok"); return; } let y = null; yerel("paylas", l.slice().sort((a, b) => (a.y || "￿").localeCompare(b.y || "￿", "tr")).map(x => { const b = x.y !== y ? (y === null ? "" : "\n") + (x.y ? x.y.toLocaleUpperCase("tr") + "\n" : "") : ""; y = x.y; return b + "• " + defMetin(x); }).join("\n")); },
  hestus: d => { yerel("titre", 8); hesTus(d.v); if (d.v === "C" && S.hesE) { const e = S.hesE; serit("Yazı alanı silindi", "Geri al", () => { K.hesap.y = e; kaydet(); hesTaze(); }); } else $("#serit").hidden = $("#serit").textContent.startsWith("Yazı alanı") || $("#serit").hidden; },
  hespay: () => { if (!K.hesap.l.length) { serit("Şerit boş"); return; } yerel("paylas", hesMetin()); }, hestem: () => { const e = K.hesap; if (!e.l.length && !e.y) { serit("Şerit zaten boş"); return; } K.hesap = { y: "", t: 0, l: [] }; kaydet(); hesCiz(); serit("Şerit temizlendi", "Geri al", () => { K.hesap = e; kaydet(); hesCiz(); }); },
  hessat: d => { const x = K.hesap.l[d.i]; if (!x) return; S.hsi = Number(d.i); pencere("hessat", `<h2>${hesYaz(hesapla(x.i) || 0)}</h2><form id="g_hes">${alan("f_hsad", "Adı (istersen)", x.ad, 'maxlength="40" placeholder="Kira, market…"')}${alan("f_hsi", "Hesap", hesGoster(x.i), 'maxlength="100" autocapitalize="off"')}<button class="ana genis">Kaydet</button></form><div class="cift"><button class="iki" data-a="hesal">Sonucu kullan</button><button class="iki" data-a="hessil">${ik("cop")}Satırı sil</button></div><button class="bag" data-a="hesdef">Deftere yaz</button>`); },
  hesal: () => { const x = K.hesap.l[S.hsi], h = K.hesap, r = hesapla(x.i); pencereKapat(); const s = hesDuz(r); if (!s) { serit("Bu sonuç sıradaki hesap için çok büyük"); return; } h.y = !h.t && /[-+×÷(]$/.test(h.y) ? h.y + (r < 0 ? "(" + s + ")" : s) : s; h.t = 0; kaydet(); hesTaze(); },
  hessil: () => { const i = S.hsi, l = K.hesap.l, x = l.splice(i, 1)[0]; kaydet(); pencereKapat(); hesCiz(); serit("Satır silindi", "Geri al", () => { K.hesap.l.splice(i, 0, x); kaydet(); hesCiz(); }); },
  hesdef: () => { const x = K.hesap.l[S.hsi]; pencereKapat(); defPencere({ a: "hesapmak", b: "Hesap makinesi", s: hesYaz(hesapla(x.i) || 0), d: [["", hesGoster(x.i)]], ad: x.ad, y: S.dsony || "" }); },
  sigsec: d => { if (!SIG[d.v]) return; K.sigar.s = d.v; kaydet(); ciz(); }, sigpay: () => { const r = sigHesap(K.sigar), k = K.sigar; if (r && !r.hata) yerel("paylas", `Eşya ${k.v.e} × ${k.v.d} × ${k.v.y} cm\n${SIG[k.s][1].map(a => a[1] + ": " + k.v[a[0]] + " cm").join("\n")}\n${r.bas}. ${r.alt}`); }
};
const EK9_GIRDI = { f_dara: x => { S.dara = x.value; $("#t_def").innerHTML = defListe(); }, sigar: x => { K.sigar.v[x.dataset.k] = x.value; kaydet(); $("#t_sig").innerHTML = sigSonuc(); } };
const EK9_GONDER = {
  g_def: () => { const v = S.def, ad = deger("f_dad").trim(), y = deger("f_dy").trim(), s = v.b ? v.s : deger("f_ds").trim(); if (!s) { serit("Ölçüyü yaz"); return; } if (!v.b && !ad) { serit("Neyin ölçüsü olduğunu yaz"); return; }
    const es = defYerler().find(a => sade(a) === sade(y)), n = { id: v.id || Date.now().toString(36) + rast(1000), z: v.z || Date.now(), a: v.a, b: v.b, s, d: v.d, ad, y: es || y }, i = K.defter.findIndex(x => x.id === n.id); if (i >= 0) K.defter[i] = n; else K.defter.unshift(n); S.dsony = n.y; if (S.dyer && S.dyer !== n.y) S.dyer = ""; kaydet(); pencereKapat(); const u = ustSayfa(); if (u && u.ad === "defter") { ciz(); serit("Kaydedildi"); } else serit("Deftere yazıldı", "Defteri aç", () => EK9_EYLEM.defgit()); },
  g_hes: () => { let i = 0; const x = K.hesap.l[S.hsi]; i = deger("f_hsi").replace(/\s/g, "").replace(/−/g, "-").replace(/[*xX]/g, "×").replace(/\//g, "÷"); i = hesNokta(i); if (hesapla(i) == null) { serit("Bu hesabı okuyamadım"); return; } x.i = i; x.ad = deger("f_hsad").trim(); kaydet(); pencereKapat(); hesCiz(); }
};
/** Arayüz 11'in kayıt alanları bozuksa düzeltir. */
function ek9Duzelt() {
  const gor = new Set(); K.defter = diz(K.defter).filter(x => x && typeof x === "object" && yz8(x.s)).slice(0, DEF_KAC).map(x => { let id = yz8(x.id) || rast(1e9).toString(36); while (gor.has(id)) id += "a"; gor.add(id); return { id, z: Number(x.z) > 0 && Number(x.z) < 8e15 ? Number(x.z) : Date.now(), a: yz8(x.a), b: yz8(x.b).slice(0, 60), s: yz8(x.s).slice(0, 120), d: diz(x.d).filter(Array.isArray).slice(0, 24).map(p => [yz8(p[0]).slice(0, 60), yz8(p[1]).slice(0, 120)]), ad: yz8(x.ad).slice(0, 60), y: yz8(x.y).slice(0, 40) }; });
  const h = nes8(K.hesap); K.hesap = { y: /^[\d,()%×÷+-]{0,80}$/.test(yz8(h.y)) ? yz8(h.y) : "", t: h.t ? 1 : 0, l: diz(h.l).filter(x => x && hesapla(yz8(x.i)) != null).slice(0, HES_KAC).map(x => ({ i: yz8(x.i), ad: yz8(x.ad).slice(0, 40) })) };
  const g = nes8(K.sigar), v = {}; for (const a in nes8(g.v)) v[a] = yz8(g.v[a]); K.sigar = { s: SIG[g.s] ? g.s : "bosluk", v };
}
