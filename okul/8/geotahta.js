"use strict";
/* Geometri Tahtası: simetriyi tamamlama, çevre hesabı, şekil sınıflama. Kayıt: K.bilgi.geotahta {mod, sv}. Süre ve can yoktur; ikinci yanlışta ipucu tahtada çizilir, istenirse birlikte bitirilir.
   Üreteçler (gtSim, gtCevre, gtSekil) ekrandan bağımsızdır; okul/sinama/tahta.js köşe noktalarından yeniden hesaplayarak denetler. */
OYUNLAR.push({ id: "geotahta", grup: "ders", ad: "Geometri Tahtası", alt: "Simetri, çevre ve şekiller", renk: "#D8F0D2", resim: `<rect x="10" y="12" width="80" height="76" rx="8" fill="#fff" ${cizg}/><path d="M50 12v76" stroke="#C92A2A" stroke-width="3" stroke-dasharray="6 5"/><path d="M46 28H30v16H20v26h26z" fill="#4C8BF5" ${cizg}/><path d="M54 28h16v16h10v26H54z" fill="#BFD9FF" ${cizg}/>` });
const GTMOD = [["simetri", "Simetri"], ["cevre", "Çevre"], ["sekil", "Şekiller"]], GTRENK = ["#4C8BF5", "#FF9E80", "#FFD98A", "#8FD49B", "#D9B8F0"];

// ---- simetri ----
/** e: "d" dikey, "y" yatay simetri doğrusu; W×H bütün tahta; v: verilen kareler, c: boyanacak kareler (sıra no: y * W + x). */
function gtSim(sv) {
  const e = sv === 1 || rast(2) ? "d" : "y", [k, u, n] = [[3, 4, ar(4, 6)], [3, 5, ar(6, 8)], [4, 6, ar(9, 12)]][sv - 1], W = e === "d" ? 2 * k : u, H = e === "d" ? u : 2 * k, ters = sv > 1 && rast(2);
  for (;;) {
    // k: doğruya uzaklık yönü, u: doğru boyunca. Doğruya değen bir kareden büyütülür.
    const l = [[k - 1, rast(u)]], var2 = (a, b) => l.some(x => x[0] === a && x[1] === b);
    while (l.length < n) { const [a, b] = secBir(l), [x, y] = secBir([[1, 0], [-1, 0], [0, 1], [0, -1]]); if (a + x >= 0 && a + x < k && b + y >= 0 && b + y < u && !var2(a + x, b + y)) l.push([a + x, b + y]); }
    if (l.every(x => var2(k - 1 - x[0], x[1]))) continue; // kaydırınca da aynı çıkan şekil sorulmaz
    const no = (a, b) => e === "d" ? b * W + a : a * W + b, v = l.map(x => no(x[0], x[1])), c = l.map(x => no(2 * k - 1 - x[0], x[1])), s = z => z.sort((x, y) => x - y);
    return { e, W, H, v: s(ters ? c : v), c: s(ters ? v : c) };
  }
}
function gtSimCiz() {
  const t = S.gt, q = t.q, b = 300 / Math.max(q.W, q.H), X = (300 - q.W * b) / 2, Y = (300 - q.H * b) / 2; let s = "";
  for (let i = 0; i < q.W * q.H; i++) {
    const x = X + i % q.W * b, y = Y + tam(i / q.W) * b, v = q.v.includes(i), z = t.iz.includes(i), dog = q.c.includes(i), ist = q.e === "d" ? i % q.W < q.W / 2 === q.v[0] % q.W < q.W / 2 : tam(i / q.W) < q.H / 2 === tam(q.v[0] / q.W) < q.H / 2;
    s += `<g ${ist || t.bit ? "" : `data-a="gtk" data-v="${i}" role="button" aria-pressed="${z}" aria-label="${tam(i / q.W) + 1}. sıra ${i % q.W + 1}. kare"`}><rect x="${x + 1}" y="${y + 1}" width="${b - 2}" height="${b - 2}" rx="3" fill="${v ? "#4C8BF5" : z ? "#FFC83D" : ist ? "#EEF1F7" : "#fff"}" stroke="#8A94AC" stroke-width="1.500"/>${t.ip && !t.bit && z && !dog ? `<path d="M${x + b * .3} ${y + b * .3}l${b * .4} ${b * .4}M${x + b * .7} ${y + b * .3}l${-b * .4} ${b * .4}" stroke="#C92A2A" stroke-width="4" stroke-linecap="round"/>` : ""}${t.ip && !z && dog ? `<rect x="${x + 6}" y="${y + 6}" width="${b - 12}" height="${b - 12}" rx="3" stroke="#2B8A3E" stroke-width="3" stroke-dasharray="5 4"/>` : ""}</g>`;
  }
  return s + `<path d="${q.e === "d" ? `M150 ${Y - 6}V${306 - Y}` : `M${X - 6} 150H${306 - X}`}" stroke="#C92A2A" stroke-width="4"/>`;
}

// ---- çevre ----
/** p: köşeler (saat yönünde), s: soru, c: cevap, n: açıklama, k: kareli kâğıt, et: hangi kenarların uzunluğu yazılır */
const gtKenar = p => p.map((a, i) => { const b = p[(i + 1) % p.length]; return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); });
const gtKoseli = (a, b, c, d) => [[0, 0], [a - c, 0], [a - c, d], [a, d], [a, b], [0, b]];
function gtCevre(sv) {
  const yan = p => { const k = gtKenar(p); return k.join(" + ") + " = " + k.reduce((x, y) => x + y, 0) + "."; };
  if (sv < 3) {
    let p; if (sv === 1) { const a = ar(2, 7), b = ar(2, 5); p = [[0, 0], [a, 0], [a, b], [0, b]]; } else { const a = ar(4, 7), b = ar(3, 5); p = gtKoseli(a, b, ar(1, a - 2), ar(1, b - 2)); if (rast(2)) p = p.map(x => [a - x[0], x[1]]).reverse(); }
    return { p, k: 1, et: p.map(() => 1), s: "Her karenin bir kenarı 1 cm. Şeklin çevresi kaç santimetre?", c: gtKenar(p).reduce((x, y) => x + y, 0), n: "Bir köşeden başla, kenarları dolaşarak topla: " + yan(p) };
  }
  const t = rast(3);
  if (t === 0) { const a = ar(10, 24), b = ar(9, 20), c = ar(Math.ceil(a * .35), tam(a * .6)), d = ar(Math.ceil(b * .35), tam(b * .6)), p = gtKoseli(a, b, c, d); return { p, et: p.map(() => 1), s: "Uzunluklar santimetre. Şeklin çevresi kaç santimetre?", c: 2 * (a + b), n: "Altı kenarı da toplarız: " + yan(p) }; }
  if (t === 1) { const a = ar(5, 25); return { p: [[0, 0], [a, 0], [a, a], [0, a]], et: [0, 0, 0, 0], s: "Bu karenin çevresi " + 4 * a + " cm. Bir kenarı kaç santimetre?", c: a, n: "Karenin 4 kenarı eşittir. " + 4 * a + " ÷ 4 = " + a + ", çünkü 4 × " + a + " = " + 4 * a + "." }; }
  const b = ar(6, 20), a = b + ar(3, 15); return { p: [[0, 0], [a, 0], [a, b], [0, b]], et: [1, 1, 0, 0], s: "Bu dikdörtgenin çevresi kaç santimetre?", c: 2 * (a + b), n: "Dikdörtgenin karşılıklı kenarları eşittir: " + yan([[0, 0], [a, 0], [a, b], [0, b]]) };
}
function gtCevreCiz() {
  const t = S.gt, q = t.q, en = Math.max(...q.p.map(x => x[0])), boy = Math.max(...q.p.map(x => x[1])), k = gtKenar(q.p), W = en + (q.k ? 2 : 0), H = boy + (q.k ? 2 : 0), b = q.k ? Math.min(300 / W, 250 / H, 46) : Math.min(210 / en, 170 / boy), X = 150 - en * b / 2, Y = 125 - boy * b / 2, P = q.p.map(x => [X + x[0] * b, Y + x[1] * b]); let s = "";
  if (q.k) { for (let i = 0; i <= W; i++) s += `<path d="M${X + (i - 1) * b} ${Y - b}v${H * b}" stroke="#C3CBDD" stroke-width="1.500"/>`; for (let i = 0; i <= H; i++) s += `<path d="M${X - b} ${Y + (i - 1) * b}h${W * b}" stroke="#C3CBDD" stroke-width="1.500"/>`; }
  s += `<path d="M${P.map(x => x.join(" ")).join("L")}Z" fill="#D8F0D2"${q.k ? ' fill-opacity=".85"' : ""} stroke="#1D2540" stroke-width="4" stroke-linejoin="round"/>`;
  // Kenar uzunluğu, ait olduğu kenarın tam ortasına yazılır: girintide iki sayı üst üste binmez.
  P.forEach((a, i) => { const c = P[(i + 1) % P.length], x = (a[0] + c[0]) / 2, y = (a[1] + c[1]) / 2, w = k[i] > 9 ? 15 : 10; if (q.k ? t.ip : q.et[i] || t.ip) s += `<rect x="${x - w}" y="${y - 10}" width="${2 * w}" height="20" rx="9" fill="#FFE9A8" stroke="#1D2540" stroke-width="1.500"/>` + dyz(x, y + 5.5, k[i], 15); });
  return s;
}

// ---- şekil sınıflama ----
const gtDuz = n => Array.from({ length: n }, (x, i) => [Math.sin(2 * Math.PI * i / n), -Math.cos(2 * Math.PI * i / n)]);
/** Köşe noktaları −1…1 arasında; "yuvarlak" olanların köşesi yoktur. es: bütün kenarları eşit */
const GTSEK = {
  esucgen: { p: gtDuz(3), es: 1 }, ucgen: { p: [[-.95, .6], [.95, .6], [-.5, -.75]] }, dikucgen: { p: [[-.6, -.8], [.75, .75], [-.6, .75]] }, kare: { p: [[-.7, -.7], [.7, -.7], [.7, .7], [-.7, .7]], es: 1 },
  dikdortgen: { p: [[-.92, -.46], [.92, -.46], [.92, .46], [-.92, .46]] }, uzundik: { p: [[-.96, -.3], [.96, -.3], [.96, .3], [-.96, .3]] }, yamuk: { p: [[-.4, -.6], [.4, -.6], [.95, .6], [-.95, .6]] }, baklava: { p: [[0, -.5], [.95, 0], [0, .5], [-.95, 0]], es: 1 },
  besgen: { p: gtDuz(5), es: 1 }, evbesgen: { p: [[0, -.95], [.7, -.25], [.7, .85], [-.7, .85], [-.7, -.25]] }, altigen: { p: gtDuz(6), es: 1 }, uzunalti: { p: [[-.5, -.5], [.5, -.5], [.95, 0], [.5, .5], [-.5, .5], [-.95, 0]] }, sekizgen: { p: gtDuz(8), es: 1 }, daire: { r: [.85, .85] }, oval: { r: [.95, .55] }
};
const gtN = a => GTSEK[a].p ? GTSEK[a].p.length : 0, GTAD = { 0: "köşesiz", 3: "üçgen", 4: "dörtgen", 5: "beşgen", 6: "altıgen", 8: "sekizgen" };
/** [seviye, kimlik, soru, uyan mı, açıklama, sorulmayacak şekiller: iki türlü yorumlanabilecekler] */
const GTOLC = [
  [1, "uc", "Bütün üçgenlere dokun.", a => gtN(a) === 3, "Üçgenin 3 kenarı ve 3 köşesi vardır. Boyu ve duruşu değişse de üçgendir.", []],
  [1, "dort", "Dört kenarı olan bütün şekillere dokun.", a => gtN(a) === 4, "Dört kenarlı şekillere dörtgen denir. Kare ve dikdörtgen de dörtgendir.", []],
  [1, "yuv", "Köşesi olmayan bütün şekillere dokun.", a => gtN(a) === 0, "Daire ve oval yuvarlaktır, köşeleri yoktur.", []],
  [2, "kare", "Bütün karelere dokun.", a => a === "kare", "Karenin 4 kenarı eşittir ve köşeleri kâğıdın köşesi gibidir. Döndürülünce de karedir.", []],
  [2, "dikd", "Bütün dikdörtgenlere dokun.", a => a === "dikdortgen" || a === "uzundik", "Dikdörtgenin karşılıklı kenarları eşittir, köşeleri kâğıdın köşesi gibidir.", ["kare"]],
  [2, "bes", "Bütün beşgenlere dokun.", a => gtN(a) === 5, "Beşgenin 5 kenarı ve 5 köşesi vardır.", []],
  [2, "alti", "Bütün altıgenlere dokun.", a => gtN(a) === 6, "Altıgenin 6 kenarı ve 6 köşesi vardır.", []],
  [3, "esit", "Bütün kenarları birbirine eşit olan şekillere dokun.", a => !!GTSEK[a].es, "Kenarları gözünle karşılaştır: biri uzun, biri kısaysa o şekil olmaz.", ["daire", "oval"]],
  [3, "cok", "Dörtten çok kenarı olan şekillere dokun.", a => gtN(a) > 4, "Kenarları tek tek say: 5, 6 ve 8 kenarlı olanlar dörtten çoktur.", ["daire", "oval"]],
  [3, "deg", "Dörtgen olan ama kare olmayan şekillere dokun.", a => gtN(a) === 4 && a !== "kare", "Önce 4 kenarlıları bul, sonra içlerinden kareleri ayır.", []]
];
function gtSekil(sv, eski) { const l = GTOLC.filter(x => x[0] === sv && x[1] !== eski), o = secBir(l), hep = Object.keys(GTSEK).filter(a => !o[5].includes(a)), ev = hep.filter(o[3]), ha = hep.filter(a => !o[3](a)), n = ar(3, 5), a = []; for (let i = 0; i < 9; i++) a.push(secBir(i < n ? ev : ha)); const k = kar(a); return { o: o[1], s: o[2], n: o[4], l: k.map(x => ({ a: x, r: rast(24) * 15, b: secBir([30, 34, 38]), f: secBir(GTRENK) })), c: k.map((x, i) => o[3](x) ? i : -1).filter(i => i >= 0) }; }
function gtSekilCiz() {
  const t = S.gt; return t.q.l.map((x, i) => { const z = t.iz.includes(i), g = GTSEK[x.a], cx = 50 + i % 3 * 100, cy = 50 + tam(i / 3) * 100, d = t.q.c.includes(i), st = 'stroke="#1D2540" stroke-width="3" stroke-linejoin="round"', yaz = t.ip || t.bit;
    return `<g ${t.bit ? "" : `data-a="gtk" data-v="${i}"`} role="button" aria-pressed="${z}" aria-label="${GTAD[gtN(x.a)]}"><rect x="${cx - 47}" y="${cy - 47}" width="94" height="94" rx="14" fill="${z ? "#FFE9A8" : "#fff"}" stroke="${yaz && z !== d ? d ? "#2B8A3E" : "#C92A2A" : z ? "#1D2540" : "#AAB3C8"}" stroke-width="${z || yaz && d ? 4 : 2}"${yaz && !z && d ? ' stroke-dasharray="7 5"' : ""}/><g transform="rotate(${x.r} ${cx} ${cy})">${g.p ? `<path d="M${g.p.map(p => (cx + p[0] * x.b).toFixed(1) + " " + (cy + p[1] * x.b).toFixed(1)).join("L")}Z" fill="${x.f}" ${st}/>` : `<ellipse cx="${cx}" cy="${cy}" rx="${g.r[0] * x.b}" ry="${g.r[1] * x.b}" fill="${x.f}" ${st}/>`}</g>${yaz ? `<circle cx="${cx + 33}" cy="${cy - 33}" r="11" fill="#1D2540"/><text x="${cx + 33}" y="${cy - 28}" font-size="14" font-weight="800" text-anchor="middle" fill="#fff">${gtN(x.a)}</text>` : ""}</g>`; }).join("");
}

// ---- ekran ----
const gtB = () => { const b = drlB("geotahta", { mod: "simetri", sv: 1 }); if (!GTMOD.some(x => x[0] === b.mod)) b.mod = "simetri"; return b; };
/** Rakam tuşları: 6 sütun, iki sıra */
const adTus = a => `<div class="altus adtus">${[1, 2, 3, 4, 5, "sil", 6, 7, 8, 9, 0, "tamam"].map(i => `<button class="od${i === "tamam" ? " adtam" : ""}" data-a="${a}" data-v="${i}"${i === "sil" ? ' aria-label="Sil"' : i === "tamam" ? ' aria-label="Tamam"' : ""}>${i === "sil" ? "⌫" : i === "tamam" ? ik("tamam") : i}</button>`).join("")}</div>`;
const adYaz = (y, v) => v === "sil" ? y.slice(0, -1) : y.length < 4 ? (y === "0" ? "" : y) + v : y;
function gtSoru() { const t = S.gt; t.q = t.mod === "simetri" ? gtSim(t.sv) : t.mod === "cevre" ? gtCevre(t.sv) : gtSekil(t.sv, t.q && t.q.o); Object.assign(t, { iz: [], y: "", hata: 0, ip: 0, bit: 0, mt: "", m: t.mod === "simetri" ? "Kırmızı çizgi ayna gibi. Öteki yarıyı boya." : t.q.s }); }
SAYFA.geotahta = { ciz: () => { const b = gtB(); return ust("Geometri Tahtası") + bolme("gtmod", GTMOD, b.mod) + `<div class="kart"><p>${{ simetri: "Şeklin yarısı çizili. Kırmızı <b>simetri doğrusu</b> boyunca katlansa üst üste gelecek kareleri sen boya.", cevre: "<b>Çevre</b>, bir şeklin kenarlarının toplamıdır. Bir köşeden başla, dolaş, aynı köşeye dön.", sekil: "Masada dokuz şekil var. İstenen özelliği taşıyanların <b>hepsini</b> bul. Renk, boy ve duruş önemli değil." }[b.mod]}</p></div>${bolme("gtsv", DLSV, b.sv)}<p class="not">${{ simetri: ["Küçük tahta, dikey doğru.", "Doğru dikey ya da yatay olabilir.", "Büyük tahta, daha çok kare."], cevre: ["Kareli kâğıtta kare ve dikdörtgen.", "Kareli kâğıtta girintili şekiller.", "Uzunlukları yazılı şekiller. Bazen çevreden kenar bulunur."], sekil: ["Üçgen, dörtgen, köşesiz.", "Kare, dikdörtgen, beşgen, altıgen.", "Kenarlarına göre ayır."] }[b.mod][b.sv - 1]}</p><button class="ana genis" data-a="gtbas">Tahtaya geç</button>`; } };
SAYFA.gtoyun = { tam: true, ciz: () => {
  const t = S.gt; if (!t) return ust("Geometri Tahtası"); const c = t.mod === "cevre";
  return ust("Geometri Tahtası", yerelVar("soyle") && !t.bit ? yuv("ses1", "ses", "Soruyu oku", `data-v="${kac(t.m)}"`) : "") + ilerle(t) + `<div class="mas thm"><div class="mast"><svg class="mass" viewBox="-8 -8 316 ${c ? 266 : 316}" ${c ? 'role="img" aria-label="Çevresi sorulan şekil"' : ""}>${t.mod === "simetri" ? gtSimCiz() : c ? gtCevreCiz() : gtSekilCiz()}</svg></div><div class="masp">${dlNot(t.m, t.mt)}${t.bit ? `<button class="ana genis" data-a="gtdevam">${t.no + 1 >= t.son ? "Bitir" : "Sıradaki"}</button>` : (c ? `<div class="thy" aria-live="polite">${t.y || "?"} <small>cm</small></div>${adTus("gtt")}` : '<button class="ana genis" data-a="gtbak">Kontrol et</button>') + (t.hata > 1 ? '<button class="iki genis" data-a="gtgos">Birlikte bitirelim</button>' : "")}</div></div>`;
} };
function gtBit() { const t = S.gt; t.bit = 1; t.ip = 0; if (!t.hata) t.dogru++; hfYaz("geometri/" + t.mod, !t.hata); t.mt = "d"; t.m = (t.hata ? "Oldu! " : "Aferin! ") + (t.mod === "simetri" ? "Her karenin eşi, kırmızı çizgiye aynı uzaklıkta." : t.q.n); if (t.mod === "cevre") t.ip = 1; kaydet(); ciz(); }
function gtYanlis(m) { const t = S.gt; t.hata++; t.mt = "y"; t.m = m; if (t.hata > 1) t.ip = 1; if (yerelVar("titre")) yerel("titre", 30); ciz(); }
Object.assign(EYLEM, {
  gtmod: d => { gtB().mod = d.v; kaydet(); ciz(); }, gtsv: d => { gtB().sv = Number(d.v); kaydet(); ciz(); },
  gtbas: () => { const b = gtB(); S.gt = { mod: b.mod, sv: b.sv, no: 0, son: 6, dogru: 0 }; gtSoru(); sayfaAc("gtoyun"); },
  gtk: d => { const t = S.gt, i = Number(d.v); if (!t || t.bit || t.mod === "cevre") return; const j = t.iz.indexOf(i); if (j < 0) t.iz.push(i); else t.iz.splice(j, 1); ciz(); },
  gtbak: () => { const t = S.gt; if (!t || t.bit || t.mod === "cevre") return; const c = t.q.c, ek = c.filter(i => !t.iz.includes(i)).length, fa = t.iz.filter(i => !c.includes(i)).length, ne = t.mod === "simetri" ? "kare" : "şekil"; if (!t.iz.length) { t.mt = ""; t.m = "Önce " + (ne === "kare" ? "karelere" : "şekillere") + " dokun."; ciz(); return; } if (!ek && !fa) { gtBit(); return; } gtYanlis((ek ? ek + " " + ne + " eksik" : "") + (ek && fa ? ", " : "") + (fa ? fa + " " + ne + " fazla" : "") + ". " + (t.mod === "simetri" ? "Çizgiye olan uzaklığı say: bir yanda kaç kareyse öteki yanda da o kadar." : t.q.n)); },
  gtt: d => { const t = S.gt; if (!t || t.bit || t.mod !== "cevre") return; if (d.v !== "tamam") { t.y = adYaz(t.y, d.v); ciz(); return; } if (!t.y) { serit("Önce sayıyı yaz"); return; } if (Number(t.y) === t.q.c) { gtBit(); return; } t.y = ""; gtYanlis(t.hata ? t.q.n : t.q.s.includes("Bir kenarı") ? "Karenin 4 kenarı eşit. Hangi sayının 4 katı bu çevreyi verir?" : "Bir köşeden başla. Hiçbir kenarı atlama, hiçbirini iki kez sayma."); },
  gtgos: () => { const t = S.gt; if (!t || t.bit || t.hata < 2) return; if (t.mod === "cevre") t.y = String(t.q.c); else t.iz = t.q.c.slice(); gtBit(); },
  gtdevam: () => { const t = S.gt; if (!t || !t.bit) return; t.no++; if (t.no >= t.son) { S.gt = null; turBitti("geotahta", Math.max(1, turYildiz(t.dogru, t.son)), t.son + " sorunun " + t.dogru + " tanesini ilk seferde yaptın."); return; } gtSoru(); ciz(); }
});
