"use strict";
/* Aile masası: masa oyunlarının ortak yarısı ve Kızma Birader. Hesap (kz…) ekrandan bağımsızdır, sinama/masa.js onu tarayıcısız dener. */
if (!IK.kisi) IK.kisi = "M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 2c-2.700 0-7 1.300-7 4v2h14v-2c0-2.700-4.300-4-7-4zm8 0h-1c1.200.9 2 2 2 4v2h6v-2c0-2.700-4.300-4-7-4z";
/** Hız çarpanı: sınama küçültür. */
const MASH = { k: 1 };
const masAcik = ad => !!ustSayfa() && ustSayfa().ad === ad;
/** ad sayfası bu açılışında açık kaldıkça f'yi bir kez çağırır. Pencere, süre perdesi ya da arka planda bekler; sayfa kapanırsa düşer (o.sn her açılışta artar). */
function masSonra(ad, o, ms, f) { const n = o.sn, bak = () => { if (!masAcik(ad) || o.sn !== n) return; if (document.hidden || S.pencere || !$("#kilit").hidden) { setTimeout(bak, 250); return; } f(); }; setTimeout(bak, ms * MASH.k); }
const MASOZ = ["Çok iyi mücadele ettin, bir daha dene!", "Az kaldı! Bir sonraki senin olabilir.", "Her oyunda biraz daha ustalaşıyorsun.", "Güzel oynadın. Rövanşa ne dersin?", "Kaybetmek de oyunun parçası. Haydi yeniden!"];
const masSoz = () => MASOZ[rast(MASOZ.length)];
const MASZ = { 1: "Kolay", 2: "Orta", 3: "Zor" };
/** Giriş sayfası: yarım oyun, üç zorluk, iki kişi. alt: üç zorluğun açıklaması */
function masGiris(id, ey, alt) { const b = nesB(id), g = duzNesne(b.gal) ? b.gal : {}; return `${duzNesne(b.oyun) ? `<button class="ana genis" data-a="${ey}devam">Yarım oyuna devam et</button>` : ""}<h2 class="bs">Telefona karşı</h2><div class="grp">${[1, 2, 3].map(i => satir(ey + "yeni", "cal", MASZ[i] + (g[i] > 0 ? " · " + g[i] + " galibiyet" : ""), alt[i - 1], `data-v="${i}"`)).join("")}</div><h2 class="bs">Birlikte</h2><div class="grp">${satir(ey + "yeni", "kisi", "İki kişilik", "Aynı telefonda sırayla", 'data-v="0"')}</div>`; }
/** İki taraflı oyunun sonu. kim: 1 kazandı, 0 berabere, -1 kaybetti (sv 0 ise yalnız yazı) */
function masBitti(id, sv, kim, not) { const b = nesB(id); delete b.oyun; if (sv && kim > 0) { b.gal = duzNesne(b.gal) ? b.gal : {}; b.gal[sv] = (Number(b.gal[sv]) || 0) + 1; } turBitti(id, !sv ? 2 : kim > 0 ? sv > 1 ? 3 : 2 : kim < 0 ? 1 : 2, not + (sv && kim < 0 ? " " + masSoz() : "")); }

// ---- Kızma Birader ----
OYUNLAR.push({ id: "kizma", ad: "Kızma Birader", alt: "Zar at, taşını eve götür", renk: "#FFE3B8", resim: `<rect x="12" y="12" width="76" height="76" rx="10" fill="#fff" ${cizg}/><circle cx="30" cy="30" r="11" fill="#E8503A" ${cizg}/><circle cx="70" cy="30" r="11" fill="#2B7FE8" ${cizg}/><circle cx="70" cy="70" r="11" fill="#3FA35B" ${cizg}/><circle cx="30" cy="70" r="11" fill="#FFC83D" ${cizg}/><path d="M50 18v64M18 50h64" stroke="#1D2540" stroke-width="4" stroke-dasharray="1 9" stroke-linecap="round"/>` });
const KZR = [["Kırmızı", "#E8503A"], ["Mavi", "#2B7FE8"], ["Yeşil", "#3FA35B"], ["Sarı", "#FFC83D"]];
/** 40 karelik yol; renk c, 10·c'den başlar. Evler 40–43. */
const KZYOL = "0,4 1,4 2,4 3,4 4,4 4,3 4,2 4,1 4,0 5,0 6,0 6,1 6,2 6,3 6,4 7,4 8,4 9,4 10,4 10,5 10,6 9,6 8,6 7,6 6,6 6,7 6,8 6,9 6,10 5,10 4,10 4,9 4,8 4,7 4,6 3,6 2,6 1,6 0,6 0,5".split(" ").map(x => x.split(",").map(Number));
const KZEV = [[1, 5, 1, 0], [5, 1, 0, 1], [9, 5, -1, 0], [5, 9, 0, -1]], KZAH = [[.7, .7], [7.7, .7], [7.7, 7.7], [.7, 7.7]];
/** tip: her renk için "i" (insan), "t" (telefon) ya da "" (boş); h: hızlı oyun (iki taş, biri hazır; 1 ile de çıkılır) */
function kzYeni(tip, h) { const o = { h: h ? 1 : 0, tip, t: tip.map(() => h ? [0, -1] : [-1, -1, -1, -1]), s: tip.findIndex(x => x), z: 0, f: "at", hak: 1, bit: 0 }; o.hak = kzHak(o); return o; }
const kzHak = o => o.t[o.s].some(p => p >= 0 && p < 40) ? 1 : 3;
const kzKare = (s, p) => (p + 10 * s) % 40;
/** Oynanabilen taşlar: [taş, yeni yer]. Kendi taşının üstüne gelinmez, evde taş atlanmaz, eve tam sayıyla girilir. */
function kzHamle(o) {
  const t = o.t[o.s], l = [], son = 39 + t.length; t.forEach((p, i) => {
    if (p < 0) { if ((o.z === 6 || o.h && o.z === 1) && !t.includes(0)) l.push([i, 0]); return; } const q = p + o.z; if (q > son || t.includes(q)) return; for (let k = Math.max(40, p + 1); k < q; k++) if (t.includes(k)) return; l.push([i, q]);
  }); return l;
}
function kzSira(o) { do o.s = (o.s + 1) % 4; while (!o.tip[o.s]); o.z = 0; o.f = "at"; o.hak = kzHak(o); }
/** Zar geldi: hamle varsa seçime, yoksa hakkı bitince sıradakine geçer. Hamleleri döner. */
function kzAt(o, z) { o.z = z; const l = kzHamle(o); if (l.length) { o.f = "sec"; return l; } if (z !== 6 && --o.hak <= 0) kzSira(o); else { o.z = 0; o.f = "at"; } return l; }
/** Hamleyi yapar; {s, i, a, b, z, vur: [[renk, taş]]} döner. */
function kzOyna(o, h) { const s = o.s, [i, q] = h, r = { s, i, a: o.t[s][i], b: q, vur: [] }; o.t[s][i] = q; if (q < 40) o.t.forEach((t, c) => { if (c !== s && o.tip[c]) t.forEach((p, j) => { if (p >= 0 && p < 40 && kzKare(c, p) === kzKare(s, q)) { t[j] = -1; r.vur.push([c, j]); } }); }); if (o.t[s].every(p => p >= 40)) { o.bit = s + 1; o.f = "bit"; return r; } if (o.z === 6) { o.z = 0; o.f = "at"; o.hak = kzHak(o); } else kzSira(o); return r; }
/** Bu karenin arkasında (1–6 kare) rakip taşı var mı */
const kzTeh = (o, s, p) => { if (p < 0 || p > 39) return 0; const k = kzKare(s, p); let n = 0; o.t.forEach((t, c) => { if (c !== s && o.tip[c]) t.forEach(q => { if (q >= 0 && q < 40) { const f = (k - kzKare(c, q) + 40) % 40; if (f > 0 && f < 7 && q + f < 40) n++; } }); }); return n; };
function kzSec(o) { let e = -1e9, r = null; for (const h of kzHamle(o)) { const p = o.t[o.s][h[0]], q = h[1]; let d = Math.random() * 6 + q * .3; if (p < 0) d += 25; if (q >= 40 && p < 40) d += 40; if (q < 40) o.t.forEach((t, c) => { if (c !== o.s && o.tip[c]) t.forEach(x => { if (x >= 0 && x < 40 && kzKare(c, x) === kzKare(o.s, q)) d += 30 + x * .5; }); }); d += (kzTeh(o, o.s, p) - kzTeh(o, o.s, q)) * 9; if (d > e) { e = d; r = h; } } return r; }
/** Kayıttan gelen oyun sağlam mı */
function kzGecer(o) { return duzNesne(o) && Array.isArray(o.tip) && o.tip.length === 4 && o.tip.every(x => x === "i" || x === "t" || x === "") && o.tip.filter(x => x).length > 1 && o.tip.includes("i") && Array.isArray(o.t) && o.t.length === 4 && o.t.every(t => Array.isArray(t) && t.length === (o.h ? 2 : 4) && t.every((p, i) => Number.isInteger(p) && p >= -1 && p < 40 + t.length && (p < 0 || t.indexOf(p) === i))) && [0, 1, 2, 3].includes(o.s) && !!o.tip[o.s] && !o.t.some(t => t.every(p => p >= 40)) && (o.f === "at" && Number.isInteger(o.hak) && o.hak > 0 && o.hak < 4 || o.f === "sec" && Number.isInteger(o.z) && o.z > 0 && o.z < 7 && kzHamle(o).length > 0); }
/* ---- ekran ---- */
let KZM = null, KZU = null;
const kzAd = s => KZM.tip[s] === "t" ? KZR[s][0] + " (telefon)" : KZM.tip.filter(x => x === "i").length === 1 ? "Sen" : KZR[s][0];
const kzYer = (s, i, p) => { const n = KZM.h ? 2 : 4; if (p < 0) return [KZAH[s][0] + .3 + i % 2 * 1.2, KZAH[s][1] + (n === 2 ? .9 : .3) + (i >> 1) * 1.2]; if (p < 40) return KZYOL[kzKare(s, p)]; const e = KZEV[s], k = p - 40 + 4 - n; return [e[0] + e[2] * k, e[1] + e[3] * k]; };
const kzYaz = (s, i, p) => { const y = kzYer(s, i, p); return `translate(${y[0] * 10 + 5}px,${y[1] * 10 + 5}px)`; };
/** Renk körü için her rengin bir de işareti var. */
const KZIS = ['<circle r="1.300" fill="#fff"/>', '<path d="M0-1.800 1.700 1.300H-1.700z" fill="#fff"/>', '<path d="M-1.300-1.300h2.600v2.600h-2.600z" fill="#fff"/>', '<path d="M-1.600 0h3.200M0-1.600v3.200" stroke="#1D2540" stroke-width="1"/>'];
function kzTahta() {
  const n = KZM.h ? 2 : 4, l = KZM.f === "sec" && KZM.tip[KZM.s] === "i" && !KZU.mes ? kzHamle(KZM).map(h => h[0]) : [], y = (p, r) => `<circle cx="${p[0] * 10 + 5}" cy="${p[1] * 10 + 5}" r="4.100" fill="${r}" stroke="${MRK}" stroke-width=".7"/>`; let s = `<rect x=".5" y=".5" width="109" height="109" rx="5" fill="#FFF6DF" stroke="${MRK}" stroke-width="1"/>`;
  KZAH.forEach((a, c) => { s += `<rect x="${a[0] * 10}" y="${a[1] * 10}" width="26" height="26" rx="6" fill="${KZR[c][1]}" opacity="${KZM.tip[c] ? .85 : .25}" stroke="${MRK}" stroke-width=".8"/>`; if (KZM.tip[c]) KZM.t[c].forEach((x, i) => { s += y(kzYer(c, i, -1), "#fff"); }); });
  KZYOL.forEach((p, i) => { s += y(p, i % 10 ? "#fff" : KZR[i / 10][1]); }); KZR.forEach((r, c) => { for (let i = 0; i < n; i++) s += y([KZEV[c][0] + KZEV[c][2] * (4 - n + i), KZEV[c][1] + KZEV[c][3] * (4 - n + i)], r[1]); });
  let t = ""; KZM.tip.forEach((x, c) => { if (x) KZU.g[c].forEach((p, i) => { const o = c === KZM.s && l.includes(i); t += `<g class="kzt${o ? " oy2" : ""}" id="kz${c}_${i}" style="transform:${kzYaz(c, i, p)}" ${o ? `data-a="kztas" data-v="${i}" role="button" aria-label="${KZR[c][0]} taş, oyna"` : ""}>${o ? '<circle r="7.500" fill="transparent"/><circle class="hal" r="4.900" fill="none" stroke="#1D2540" stroke-width="1.400"/>' : ""}<circle r="3.500" fill="${KZR[c][1]}" stroke="${MRK}" stroke-width="1"/>${KZIS[c]}</g>`; }); });
  return `<svg viewBox="0 0 110 110" class="mass" id="kzsvg" aria-label="Kızma Birader tahtası">${s}${t}</svg>`;
}
const KZNOK = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
const zarSvg = z => `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="8" fill="#fff" stroke="${MRK}" stroke-width="2.500"/>${z ? KZNOK[z].map(p => `<circle cx="${20 + p[0] * 9}" cy="${20 + p[1] * 9}" r="3.600" fill="${MRK}"/>`).join("") : `<path d="M13 24a8 8 0 1 1 3 4M12 19l1 6 5-2" fill="none" stroke="${MRK}" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>`}</svg>`;
const kzDurum = () => { const o = KZM, ben = o.tip[o.s] === "i", ad = kzAd(o.s); return KZU.not || (ben ? o.f === "sec" ? "Hangi taş gitsin?" : (ad === "Sen" ? "Sıra sende. Zarı at!" : ad + ", zarı at!") + (o.hak === 3 ? " Üç hakkın var." : "") : ad + " oynuyor…"); };
SAYFA.kizma = { ciz: () => { const b = nesB("kizma"), k = kzAyar(b); return ust("Kızma Birader") + `${duzNesne(b.oyun) ? '<button class="ana genis" data-a="kzdevam">Yarım oyuna devam et</button>' : ""}<h2 class="bs">Kaç kişi oynuyor?</h2>${bolme("kzkisi", [[1, "1"], [2, "2"], [3, "3"], [4, "4"]], k.kisi)}<h2 class="bs">Masada kaç renk olsun?</h2>${bolme("kzrenk", [2, 3, 4].filter(x => x >= k.kisi).map(x => [x, x]), k.renk)}<p class="not">${k.renk > k.kisi ? "Eksik " + (k.renk - k.kisi > 1 ? k.renk - k.kisi + " yere" : "yere") + " telefon oynar." : "Telefonu sırayla elden ele verin."}</p><h2 class="bs">Oyun</h2>${bolme("kzhiz", [[1, "Hızlı"], [0, "Uzun"]], k.h)}<p class="not">${k.h ? "İki taş var, biri yolda başlar. Taş 1 ya da 6 ile çıkar." : "Dört taş var. Taş yalnız 6 ile çıkar. Yarım kalırsa sonra sürdürürsün."}</p><button class="ana genis" data-a="kzbasla">Başla</button><div class="kart"><p>Zar at, taşını tahtanın çevresinde dolaştırıp kendi renginin evine götür. Rakibin taşının üstüne gelirsen o taş başa döner: kızma birader! 6 atan bir daha atar. Eve tam sayıyla girilir.</p></div>`; } };
function kzAyar(b) { if (![1, 2, 3, 4].includes(b.kisi)) b.kisi = 1; if (![2, 3, 4].includes(b.renk)) b.renk = 2; if (b.renk < b.kisi) b.renk = b.kisi; if (b.h !== 0) b.h = 1; return b; }
SAYFA.kzoyun = { tam: true, acildi: () => { if (!KZM) return; KZU.sn++; KZU.mes = 0; KZU.g = KZM.t.map(t => t.slice()); kzDevam(); }, kapandi: () => { if (KZU) KZU.sn++; }, ciz: () => !KZM ? ust("Kızma Birader") : ust("Kızma Birader") + `<div class="mas"><div class="mast">${kzTahta()}</div><div class="masp"><p class="masd" id="kzd" aria-live="polite"><i style="background:${KZR[KZM.s][1]}"></i><span>${kac(kzDurum())}</span></p><button class="od zar" id="kzz" data-a="kzzar" ${KZM.f === "at" && KZM.tip[KZM.s] === "i" && !KZU.mes ? "" : "disabled"} aria-label="Zarı at">${zarSvg(KZU.z || KZM.z)}<b>${KZM.f === "at" && KZM.tip[KZM.s] === "i" && !KZU.mes ? "Zarı at" : ""}</b></button></div></div>` };
const kzSakla = () => { const b = nesB("kizma"); if (KZM.bit) delete b.oyun; else b.oyun = { h: KZM.h, tip: KZM.tip, t: KZM.t, s: KZM.s, z: KZM.z, f: KZM.f, hak: KZM.hak, bit: 0 }; kaydet(); };
function kzAc(o) { KZM = o; KZU = { sn: 0, mes: 0, g: o.t.map(t => t.slice()), not: "", z: 0 }; sayfaAc("kzoyun"); }
/** Sıradaki iş: bittiyse son, telefonsa oynar, tek seçenek varsa kendiliğinden gider. */
function kzDevam() {
  const o = KZM, u = KZU; u.mes = 0; if (o.bit) { ciz(); masSonra("kzoyun", u, 900, () => kzSon()); return; } const tel = o.tip[o.s] === "t"; if (o.f === "at") { ciz(); if (tel) masSonra("kzoyun", u, 650, () => kzZar()); return; }
  const l = kzHamle(o), tek = l.length === 1 || l.every(h => o.t[o.s][h[0]] < 0); if (tel || tek) { u.mes = 1; ciz(); masSonra("kzoyun", u, 450, () => kzGit(tel ? kzSec(o) : l[0])); } else ciz();
}
function kzZar() {
  const o = KZM, u = KZU; if (u.mes || o.f !== "at") return; u.mes = 1; u.not = ""; let n = 0; const don = () => { u.z = rast(6) + 1; if (n++ < 6) { const e = $("#kzz"); if (e) { e.disabled = true; e.innerHTML = zarSvg(u.z) + "<b></b>"; } masSonra("kzoyun", u, 70, don); return; }
    const s = o.s, z = u.z, l = kzAt(o, z); kzSakla(); if (l.length) { u.not = ""; kzDevam(); u.z = 0; return; } u.not = kzAdsiz(s) + z + " geldi, " + (o.t[s].some(p => p >= 0 && p < 40) ? "oynayacak taş yok." : "taş çıkmıyor."); ciz(); masSonra("kzoyun", u, 900, () => { u.not = ""; u.z = 0; kzDevam(); }); }; don();
}
const kzAdsiz = s => kzAd(s) === "Sen" ? "" : KZR[s][0] + ": ";
function kzGit(h) {
  const o = KZM, u = KZU; u.mes = 1; u.z = o.z; const r = kzOyna(o, h); kzSakla(); const yol = []; if (r.a < 0) yol.push(r.b); else for (let p = r.a + 1; p <= r.b; p++) yol.push(p); const koy = (s, i, p) => { u.g[s][i] = p; const e = $("#kz" + s + "_" + i); if (e) e.style.transform = kzYaz(s, i, p); }; $$(".kzt.oy2").forEach(e => e.classList.remove("oy2"));
  const e = $("#kz" + r.s + "_" + r.i); if (e) e.parentNode.appendChild(e); const adim = () => { koy(r.s, r.i, yol.shift()); if (yol.length) { masSonra("kzoyun", u, 130, adim); return; } if (r.vur.length) { yerel("titre", 40); r.vur.forEach(v => koy(v[0], v[1], -1)); u.not = "Kızma birader!"; const d = $("#kzd span"); if (d) d.textContent = u.not; } masSonra("kzoyun", u, r.vur.length ? 1100 : 280, () => { u.not = ""; u.z = 0; kzDevam(); }); }; adim();
}
function kzSon() { const o = KZM, k = o.bit - 1, ins = o.tip.map((x, i) => i).filter(i => o.tip[i] === "i"), top = t => t.reduce((a, p) => a + p, 0); KZM = null; if (ins.length > 1) { turBitti("kizma", 2, KZR[k][0] + " kazandı! Hepinizin eline sağlık."); return; } const b = nesB("kizma"), ben = ins[0], sira = o.t.filter((t, i) => o.tip[i] && top(t) > top(o.t[ben])).length; if (k === ben) { b.g = (Number(b.g) || 0) + 1; turBitti("kizma", 3, "Bütün taşların evde. Kazandın!"); } else turBitti("kizma", sira < 2 && o.tip.filter(x => x).length > 2 ? 2 : 1, KZR[k][0] + " kazandı. " + masSoz()); }
Object.assign(EYLEM, {
  kzkisi: d => { nesB("kizma").kisi = Number(d.v); kzAyar(nesB("kizma")); kaydet(); ciz(); }, kzrenk: d => { nesB("kizma").renk = Number(d.v); kaydet(); ciz(); }, kzhiz: d => { nesB("kizma").h = Number(d.v); kaydet(); ciz(); },
  /** İki renk varsa karşılıklı köşeler; insanlar önce, telefon sona. */
  kzbasla: () => { const b = kzAyar(nesB("kizma")), yer = b.renk === 2 ? [0, 2] : b.renk === 3 ? [0, 1, 2] : [0, 1, 2, 3], tip = ["", "", "", ""]; yer.forEach((y, i) => { tip[y] = i < b.kisi ? "i" : "t"; }); kzAc(kzYeni(tip, b.h)); kzSakla(); },
  kzdevam: () => { const b = nesB("kizma"); if (!kzGecer(b.oyun)) { delete b.oyun; kaydet(); ciz(); serit("Yarım oyun açılamadı, yenisini başlatalım."); return; } kzAc(cozJ(JSON.stringify(b.oyun), null)); },
  kzzar: () => { if (KZM && KZM.tip[KZM.s] === "i") kzZar(); }, kztas: d => { if (!KZM || KZU.mes || KZM.f !== "sec" || KZM.tip[KZM.s] !== "i") return; const h = kzHamle(KZM).find(x => x[0] === Number(d.v)); if (h) kzGit(h); }
});
ROZET.push(["kizma", "🎲", "Kızmaz birader", () => oynaNo("kizma") >= 5]);
