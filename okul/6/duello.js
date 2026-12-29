"use strict";
/* Düello: aynı ekranda karşılıklı iki kişi ya da telefona karşı. Üst yarı 180° dönüktür. Her oyuncu kendi zorluğunda, kendi sorusunu yanıtlar; ilk 7 doğru kazanır.
   Kayıt: K.bilgi.duello {tur, alt, ust, kisi, g: kazanılan maç}. Soru üreteci (duSoru) ekrandan bağımsızdır. */
OYUNLAR.push({ id: "duello", ad: "Düello", alt: "Karşılıklı ya da telefona karşı", renk: "#FFCFC2", resim: `<rect x="22" y="8" width="56" height="84" rx="10" fill="#fff" ${cizg}/><path d="M22 50h56" ${cizg}/><circle cx="50" cy="29" r="12" fill="#2B7FE8" ${cizg}/><circle cx="50" cy="71" r="12" fill="#E8503A" ${cizg}/><path d="M54 40l-10 12h7l-5 10 14-14h-7l5-8z" fill="#FFC83D" ${cizg}/>` });
const DUTUR = [["carpim", "Çarpım"], ["islem", "Dört işlem"], ["saat", "Saat"], ["bayrak", "Bayrak"], ["baskent", "Başkent"], ["eszit", "Eş ve zıt"], ["karisik", "Karışık"]], DUSEV = [["1", "Kolay"], ["2", "Orta"], ["3", "Zor"], ["4", "Büyük"]], DUHEDEF = 7;
/** Bayrak ve başkent: ülke başına bir kez; birden çok başkenti olan sorulmaz. İlk 16'sı daha bilinen ülkeler. */
const DUKOLAY = ["FR", "GB", "IT", "DE", "ES", "GR", "NL", "JP", "CN", "US", "AZ", "EG", "BR", "KR", "CA", "AR"];
const duUlke = () => { const g = {}; return SEHIR.filter(s => !g[s.kod] && !/,| ve /.test(s.baskent) && (g[s.kod] = 1)).map(s => ({ kod: s.kod, ulke: s.ulke, bas: s.baskent })); };
/** Bayrağı birbirine çok benzeyen ülkeler aynı soruda bulunmaz. */
const DUBENZER = [["ID", "MC", "PL", "SG"], ["RO", "TD", "MD", "AD"], ["NL", "LU", "PY", "HR"], ["IE", "CI", "IT"], ["AU", "NZ", "GB", "FJ"], ["NO", "IS"], ["EG", "SY", "IQ", "YE"], ["CO", "EC", "VE"], ["SN", "ML", "GN", "CM"], ["RU", "RS", "SK", "SI"], ["SE", "FI"]];
const duBenzer = (a, b) => DUBENZER.some(g => g.includes(a.kod) && g.includes(b.kod));
const duArasi = (a, b) => a + rast(b - a + 1);
/** Doğrunun yanına iki yakın yanlış sayı */
function duSayiSik(d, l) { const y = []; for (const x of kar(l.concat([d + 1, d - 1, d + 2, d + 10]))) if (y.length < 2 && x >= 0 && x !== d && !y.includes(x)) y.push(x); return y; }
/** tur, sev 1–4 → {s: soru, d: doğru, y: [iki yanlış], dk: saat resmi (dakika), buyuk: büyük yazılacak} */
function duSoru(tur, sev) {
  sev = Number(sev) || 1; if (tur === "karisik") tur = DUTUR[rast(6)][0];
  if (tur === "carpim") { const a = sev === 1 ? duArasi(2, 5) : sev === 2 ? duArasi(2, 9) : sev === 3 ? duArasi(4, 10) : duArasi(6, 19), b = sev === 1 ? duArasi(1, 10) : sev === 4 ? duArasi(6, 12) : duArasi(3, 10); return { tur, s: a + " × " + b, d: a * b, y: duSayiSik(a * b, [a * b + a, a * b - a, a * b + b, a * b - b]), buyuk: 1 }; }
  if (tur === "islem") {
    const n = rast(sev === 1 ? 2 : sev === 2 ? 3 : 4), en = [0, 20, 100, 500, 900][sev]; let s, d;
    if (n === 0) { const a = duArasi(Math.floor(en / 10), Math.floor(en / 2)), b = duArasi(1, Math.floor(en / 2)); s = a + " + " + b; d = a + b; } else if (n === 1) { const a = duArasi(Math.floor(en / 4), en), b = duArasi(1, a); s = a + " − " + b; d = a - b; }
    else if (n === 2) { const b = duArasi(2, sev === 2 ? 5 : 10), k = duArasi(2, sev === 4 ? 25 : 10); s = b * k + " ÷ " + b; d = k; } else { const a = duArasi(2, sev === 4 ? 12 : 9), b = duArasi(2, 9), c = duArasi(1, sev === 4 ? 60 : 20); s = a + " × " + b + " + " + c; d = a * b + c; }
    return { tur, s, d, y: duSayiSik(d, d > 20 ? [d + 10, d - 10, d + 1, d - 1, d + 2] : [d + 1, d - 1, d + 2, d - 2, d + 3]), buyuk: 1 };
  }
  if (tur === "saat") { const l = sev === 1 ? [0, 30] : sev === 2 ? [0, 15, 30, 45] : [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], h = rast(12), dk = l[rast(l.length)], yaz = (a, b) => sev === 4 ? iki((a + 12) % 24) + ":" + iki(b) : saatOku(a, b), d = yaz(h, dk), y = []; for (let i = 0; y.length < 2 && i < 200; i++) { const x = yaz(rast(2) ? (h + 1 + rast(2) * 10) % 12 : h, l[rast(l.length)]); if (x !== d && !y.includes(x)) y.push(x); } while (y.length < 2) y.push(yaz((h + 3 + y.length) % 12, dk)); return { tur, s: sev === 4 ? "Öğleden sonra saat kaç?" : "Saat kaç?", dk: h * 60 + dk, d, y }; }
  if (tur === "bayrak" || tur === "baskent") { const h = duUlke(), l = sev === 1 ? h.filter(x => DUKOLAY.includes(x.kod)) : h, k = kar(l), a = k[0], y = tur === "bayrak" ? k.slice(1).filter(x => !duBenzer(a, x)) : k.slice(1), b = y[0], c = y.slice(1).find(x => tur !== "bayrak" || !duBenzer(b, x)); return tur === "bayrak" ? sev >= 3 ? { tur, s: a.ulke + " bayrağı hangisi?", d: bayrak(a.kod), y: [bayrak(b.kod), bayrak(c.kod)], im: 1 } : { tur, s: bayrak(a.kod), d: a.ulke, y: [b.ulke, c.ulke], buyuk: 1 } : sev >= 3 ? { tur, s: a.bas + " hangi ülkenin başkenti?", d: a.ulke, y: [b.ulke, c.ulke] } : { tur, s: a.ulke + ": başkenti?", d: a.bas, y: [b.bas, c.bas] }; }
  const z = sev === 1 ? true : rast(2) === 1, L = z ? ZIT : ES, hep = ES.concat(ZIT), p = L[rast(sev === 1 ? 25 : L.length)], c = rast(2), q = p[c], d = p[1 - c], y = []; for (const x of kar(hep)) { const w = x[rast(2)]; if (y.length < 2 && w !== q && w !== d && !y.includes(w) && !hep.some(e => e.includes(q) && e.includes(w)) && !hep.some(e => e.includes(d) && e.includes(w))) y.push(w); }
  return { tur: "eszit", s: q, ek: z ? "Zıt anlamlısı?" : "Eş anlamlısı?", d, y, buyuk: q.length < 9 ? 1 : 0 };
}
const duB = () => { const b = nesB("duello"); if (!DUTUR.some(t => t[0] === b.tur)) b.tur = "carpim"; ["alt", "ust"].forEach((a, i) => { if (!DUSEV.some(s => s[0] === String(b[a]))) b[a] = i ? "2" : "1"; }); if (b.kisi !== 1) b.kisi = 2; return b; };
let DU = null;
SAYFA.duello = { ciz: () => { const b = duB(); return ust("Düello") + `${bolme("dukisi", [[2, "İki kişi"], [1, "Telefona karşı"]], b.kisi)}<h2 class="bs">Ne soralım?</h2>${cipler("dutur", DUTUR, b.tur)}<h2 class="bs">${b.kisi === 2 ? "Alt taraf (telefonun önündeki)" : "Senin soruların"}</h2>${bolme("dualt", DUSEV, b.alt)}<h2 class="bs">${b.kisi === 2 ? "Üst taraf (karşıdaki)" : "Telefon ne kadar hızlı?"}</h2>${b.kisi === 2 ? bolme("duust", DUSEV, b.ust) : bolme("duust", [["1", "Yavaş"], ["2", "Orta"], ["3", "Hızlı"], ["4", "Çok hızlı"]], b.ust)}<button class="ana genis" data-a="dubasla">Başla!</button><p class="not">${b.kisi === 2 ? "Telefonu masaya yatırın, karşılıklı oturun. Büyüğe “Büyük”, çocuğa kendi seviyesi seçilirse yarış denk olur. " : ""}İlk ${DUHEDEF} doğru kazanır. Yanlışta iki saniye beklersin.</p>`; } };
const duUzun = l => Math.max(...l.map(x => Math.max(...String(x).split(" ").map(w => w.length))));
const duTaraf = i => { const o = DU.o[i], q = o.q; return `<div class="dub"><b>${i ? "Karşı" : DU.kisi === 1 ? "Sen" : "Alt"}</b><span>${Array.from({ length: DUHEDEF }, (x, k) => `<i class="${k < o.n ? "v" : ""}">★</i>`).join("")}</span></div><div class="duq ${q.dk != null ? "sa" : ""}">${q.dk != null ? `<svg viewBox="0 0 200 200" aria-label="Saat">${saatSvg(q.dk)}</svg>` : ""}<p class="${q.buyuk ? "by2" : ""}">${q.ek ? `<small>${q.ek}</small>` : ""}${kac(q.s)}</p></div><div class="dus ${q.im ? "im" : duUzun(q.l) > 10 ? "cuz" : duUzun(q.l) > 6 ? "uz" : ""}">${q.l.map((x, k) => `<button data-i="${i}" data-k="${k}">${kac(x)}</button>`).join("")}</div>`; };
const duTel = () => `<div class="dub"><b>Telefon</b><span>${Array.from({ length: DUHEDEF }, (x, k) => `<i class="${k < DU.o[1].n ? "v" : ""}">★</i>`).join("")}</span></div><div class="duq"><p>${DU.o[1].yuz || "🤔"}</p></div>`;
SAYFA.duoyun = { tam: true, kapandi: () => { if (DU) { clearTimeout(DU.z); DU.bit = 1; } }, ciz: () => !DU ? ust("Düello") : `<div class="duel ${DU.kisi === 1 ? "tek" : ""}"><div class="duy ust2 ${DU.kisi === 2 ? "ters" : "tel"}" id="du1">${DU.kisi === 1 ? duTel() : duTaraf(1)}</div><div class="duo">${yuv("dubirak", "kapat", "Düelloyu bırak")}<b id="dusk">${duSkor()}</b><span style="width:48px"></span></div><div class="duy" id="du0">${duTaraf(0)}</div></div>`, acildi: () => duBagla(), yenilendi: () => duBagla() };
const duSkor = () => DU.o[1].n + " – " + DU.o[0].n;
function duBagla() { [0, 1].forEach(i => { const e = $("#du" + i); if (!e) return; /* click yerine pointerdown: iki oyuncu aynı anda dokunabilir */ e.onpointerdown = v => { const b = v.target.closest("[data-k]"); if (b) { v.preventDefault(); duYanit(i, Number(b.dataset.k), b); } }; }); }
function duYeni(i) { const o = DU.o[i], s = o.son; let q, n = 0; do q = duSoru(DU.tur, o.sev); while (q.s === s && q.dk === o.sdk && n++ < 9); o.son = q.s; o.sdk = q.dk; q.l = kar([q.d].concat(q.y)); o.q = q; o.bek = 0; const e = $("#du" + i); if (e) e.innerHTML = i && DU.kisi === 1 ? duTel() : duTaraf(i); }
function duYanit(i, k) {
  const d = DU, o = d.o[i]; if (d.bit || o.bek) return; o.bek = 1; const dg = o.q.l[k] === o.q.d, l = $$("#du" + i + " [data-k]"); l[o.q.l.indexOf(o.q.d)].classList.add("dog"); if (!dg) { l[k].classList.add("yan"); yerel("titre", 50); }
  if (dg) { o.n++; duPuan(i); if (o.n >= DUHEDEF) { duBit(i); return; } } setTimeout(() => { if (DU === d && !d.bit) duYeni(i); }, dg ? 350 : 2000);
}
function duPuan(i) { const s = $("#dusk"); if (s) s.textContent = duSkor(); $$("#du" + i + " .dub i").forEach((e, k) => e.classList.toggle("v", k < DU.o[i].n)); }
/** Telefonun yanıt süresi (sn) ve doğru oranı; seviyeye göre */
const DUTEL = { 1: [8, .7], 2: [6, .75], 3: [4.2, .8], 4: [2.8, .85] };
function duTelefon() { const d = DU, [sn, or] = DUTEL[d.o[1].sev]; d.z = setTimeout(() => { if (DU !== d || d.bit) return; if (document.hidden || S.pencere) { duTelefon(); return; } const o = d.o[1]; if (Math.random() < or) { o.n++; o.yuz = "😎"; } else o.yuz = "😅"; const e = $("#du1"); if (e) e.innerHTML = duTel(); duPuan(1); if (o.n >= DUHEDEF) duBit(1); else duTelefon(); }, sn * (700 + Math.random() * 600)); }
function duBit(i) { const d = DU, b = duB(); d.bit = 1; clearTimeout(d.z); if (!i) b.g = (b.g || 0) + 1; const f = d.o[1 - i].n; setTimeout(() => { if (DU !== d || !ustSayfa() || ustSayfa().ad !== "duoyun") return; turBitti("duello", d.kisi === 1 ? i ? 1 : d.o[1].sev === "1" ? 2 : 3 : 2, d.kisi === 1 ? i ? "Bu kez telefon daha hızlıydı: 7 – " + f + "." : "Telefonu yendin: 7 – " + f + "!" : (i ? "Üst taraf" : "Alt taraf") + " kazandı: 7 – " + f + ". İkinizin de eline sağlık!"); }, 900); }
Object.assign(EYLEM, {
  dukisi: d => { duB().kisi = Number(d.v); kaydet(); ciz(); }, dutur: d => { duB().tur = d.v; kaydet(); ciz(); }, dualt: d => { duB().alt = d.v; kaydet(); ciz(); }, duust: d => { duB().ust = d.v; kaydet(); ciz(); },
  dubasla: () => { const b = duB(); DU = { tur: b.tur, kisi: b.kisi, o: [{ n: 0, sev: String(b.alt) }, { n: 0, sev: String(b.ust) }], bit: 0 }; duYeni(0); duYeni(1); sayfaAc("duoyun"); if (b.kisi === 1) duTelefon(); }, dubirak: () => sor("Düello bitsin mi?", "Bitir", () => sayfaGeri())
});
ROZET.push(["duello", "⚔️", "Düellocu", () => oynaNo("duello") >= 5]);
if (typeof module !== "undefined") module.exports = { duSoru, DUTUR };
