"use strict";
/* Kod Ustası: bloklarla robotu hedefe götür. Program kısa yazıyla da tutulur: i ileri · l sola dön · r sağa dön · t pili al · f fonksiyon · 4(…) tekrar · h(…) hedefe varana kadar · e(…) önünde engel varsa · y(…) önün boşsa · v(…) burada pil varsa · "ana|fonksiyon".
   Harita: # engel, * pil, H hedef, > v < ^ robotun başladığı yer ve yönü. Kenarın dışı engel sayılır. */
OYUNLAR.push({ id: "kod", ad: "Kod Ustası", alt: "Blokları diz, robotu yürüt", renk: "#CFE8F7", resim: `<path d="M50 20V10" ${cizg}/><circle cx="50" cy="9" r="5" fill="#E8503A" ${cizg}/><rect x="22" y="20" width="56" height="42" rx="12" fill="#6FC3E8" ${cizg}/><circle cx="38" cy="40" r="7" fill="#fff" ${cizg}/><circle cx="62" cy="40" r="7" fill="#fff" ${cizg}/><path d="M40 54h20" ${cizg}/><rect x="14" y="70" width="32" height="20" rx="6" fill="#FFC83D" ${cizg}/><rect x="54" y="70" width="32" height="20" rx="6" fill="#7CC36A" ${cizg}/>` });
NESNELER.push("kodb"); Object.assign(VARSAYILAN, { kodb: [] });
const KODAD = { i: "İleri git", l: "Sola dön", r: "Sağa dön", t: "Pili al", f: "Fonksiyon", T: "Tekrarla", h: "Hedefe varana kadar", e: "Önünde engel varsa", y: "Önün boşsa", v: "Burada pil varsa" }, KODKISA = { i: "İleri", l: "Sola", r: "Sağa", t: "Pili al", f: "Fonk.", T: "Tekrar", h: "Hedefe dek", e: "Engel varsa", y: "Boşsa", v: "Pil varsa" };
/* başlık, açıklama, bölümler: [ad, harita, çözüm, blok sınırı, kullanılabilen bloklar] */
const KODB = /*KODB*/[
  ["Adımlar", "Robot yalnız senin dediğini yapar, hem de sırayla. Bloklara dokun, programını yaz, sonra Çalıştır de. Bayrağa var; pil varsa hepsini al.", [
    ["İlk adım", ">..H", "iii", 5, "ilr"],
    ["Köşe", ">.../###./###H", "iiirii", 8, "ilr"],
    ["Yukarı", "##H/##./>..", "iilii", 7, "ilr"],
    ["Pili unutma", ">.*.H", "iitii", 7, "ilrt"],
    ["Dolambaç", ">.##/#.*./###H", "irilitiri", 12, "ilrt"],
    ["Duvarın ardı", ">#H/...", "riliili", 11, "ilrt"]]],
  ["Tekrar", "Aynı şeyi üst üste yazma! Tekrarla bloğunun içine koy, sayısını seç.", [
    ["Uzun yol", ">......H", "7(i)", 3, "ilrT"],
    ["İki uzun yol", ">....../######./######./######./######H", "6(i)r4(i)", 6, "ilrT"],
    ["Pil dizisi", ">*****H", "5(it)i", 5, "ilrtT"],
    ["Merdiven", ">.###/#..##/##..#/###../####H", "4(iril)", 6, "ilrT"],
    ["Bahçenin çevresi", ">.*/H#./*.*", "3(iitr)i", 7, "ilrtT"],
    ["Yukarı merdiven", "#####H/####../###..#/##..##/#..###/>.####", "5(ilir)", 6, "ilrT"],
    ["Pilli merdiven", ">.####/#*.###/##*.##/###*.#/####*H", "4(iritl)i", 7, "ilrtT"],
    ["Köşeli diziler", ">***./####*/####*/####*/####H", "3(it)ir3(it)i", 10, "ilrtT"]]],
  ["İç içe tekrar", "Tekrarın içine bir tekrar daha konabilir. Önce içteki biter, sonra dıştaki bir tur sayar.", [
    ["Üç kenar", ">..../####./####./####./H....", "3(4(i)r)", 5, "ilrT"],
    ["Köşe pilleri", ">..*/H##./.##./*..*", "3(3(i)tr)ii", 8, "ilrtT"],
    ["Dev merdiven", ">..####/##.####/##...##/####.##/####..H", "2(2(i)r2(i)l)2(i)", 10, "ilrT"],
    ["Pil turu", ">****/####*/####*/###H*", "4(it)r3(it)ri", 10, "ilrtT"],
    ["Tarak", ">...H/#...#/#***#", "3(ir2(i)trr2(i)r)i", 13, "ilrtT"]]],
  ["Koşul", "Robot önüne bakıp karar verebilir. “Önünde engel varsa” bloğunun içi yalnız engel varsa çalışır. “Hedefe varana kadar” ise robot bayrağa varana dek hep baştan başlar.", [
    ["Duvara gelince dön", ">.../###./###./###H", "6(ie(r))", 5, "ilrTe"],
    ["Salyangoz", ">..../####./..H#./.###./.....", "h(ie(r))", 5, "ilrThe"],
    ["Ters salyangoz", "...../.###./..H#./####./>....", "h(ie(l))", 5, "ilrThe"],
    ["Engelli koşu", ".........../>.#..#..#.H", "h(e(liriiril)i)", 12, "ilrThey"],
    ["Pil var mı?", ">*.**.*H", "h(iv(t))", 5, "ilrtThv"],
    ["Pilli salyangoz", ">.*../####./.*H#./.###*/*....", "h(iv(t)e(r))", 7, "ilrtThev"],
    ["Sağ mı, sol mu?", ">...###/###.###/###...H", "h(ie(re(ll)))", 8, "ilrThe"]]],
  ["Fonksiyon", "Bir işi fonksiyona bir kez yaz, istediğin yerde çağır. Fonksiyonun içindeki bloklar da bir kez sayılır.", [
    ["Basamak fonksiyonu", "#######H/####..../#....###/>.######", "fiifiif|ilir", 12, "ilrf"],
    ["Git ve al", ">.*##/##.##/##*.*/####H", "frflfri|iit", 11, "ilrtf"],
    ["Köşe fonksiyonu", ">..*/###./H##./*..*", "3(fr)i|3(i)t", 8, "ilrtTf"],
    ["İki yana bak", "##*##/##.##/##.##/>...H/#.#.#/#.#.#/#*#*#", "irfrilflirfri|3(i)trr3(i)", 21, "ilrtTf"],
    ["Basamaklar ve düzlük", ">.#####/#..####/##....#/#####../######H", "2(f)ii2(f)|iril", 11, "ilrTf"],
    ["Akıllı fonksiyon", ">.*...*/######./..*..#./.###.#*/.#H*.#*/.#####./*......", "h(f)|iv(t)e(r)", 8, "ilrtThevf"]]],
  ["Usta", "Artık bütün blokları biliyorsun. En kısa programı bulabilir misin?", [
    ["Pilli koridor", ">*..##..H/###.##*##/###.*..##", "h(iv(t)e(re(ll)))", 10, "ilrtTheyvf"],
    ["Fırıldak", "###*###/###.###/###.###/*..>..*/###.H##/###.###/###*###", "4(fr)iri|3(i)trr3(i)", 14, "ilrtTheyvf"],
    ["Engel fonksiyonu", "........./>*#..*#.H", "h(e(f)iv(t))|liriiril", 15, "ilrtTheyvf"],
    ["Büyük yürüyüş", ">.########/#..#######/##..*.####/#####..###/######..*H", "2(f)i|2(iril)2(i)t", 12, "ilrtTheyvf"]]]
]/*SON*/;
const KODL = [].concat(...KODB.map(b => b[2]));
/* ---- program ---- */
function kodCoz(s) { const p = String(s || "").split("|"), oku = m => { let i = 0; const l = () => { const r = []; while (i < m.length && m[i] !== ")") { const c = /^(\d+)\(/.exec(m.slice(i)); if (c) { i += c[0].length; r.push({ k: "T", n: Math.max(2, Math.min(20, Number(c[1]))), l: l() }); i++; } else if ("heyv".includes(m[i]) && m[i + 1] === "(") { const k = m[i]; i += 2; r.push({ k, l: l() }); i++; } else { if ("ilrtf".includes(m[i])) r.push({ k: m[i] }); i++; } } return r; }; return l(); }; return { ana: oku(p[0]), fon: oku(p[1] || "") }; }
const kodYazL = l => l.map(n => n.l ? (n.k === "T" ? n.n : n.k) + "(" + kodYazL(n.l) + ")" : n.k).join(""), kodYaz = p => kodYazL(p.ana) + (p.fon.length ? "|" + kodYazL(p.fon) : "");
const kodSayL = l => l.reduce((a, n) => a + 1 + (n.l ? kodSayL(n.l) : 0), 0), kodSay = p => kodSayL(p.ana) + kodSayL(p.fon);
function kodHarita(s) { const r = s.split("/"), h = { w: Math.max(...r.map(x => x.length)), h: r.length, duv: {}, pil: [], x: 0, y: 0, yon: 0, hx: -1, hy: -1 }; r.forEach((q, y) => { for (let x = 0; x < h.w; x++) { const c = q[x] || "#", i = ">v<^".indexOf(c); if (c === "#") h.duv[x + "," + y] = 1; if (c === "*") h.pil.push(x + "," + y); if (c === "H") { h.hx = x; h.hy = y; } if (i >= 0) { h.x = x; h.y = y; h.yon = i; } } }); return h; }
const KYX = [1, 0, -1, 0], KYY = [0, 1, 0, -1], kodKapali = (h, x, y) => x < 0 || y < 0 || x >= h.w || y >= h.h || !!h.duv[x + "," + y];
/** Programı baştan sona dener. iz: her blok için {n: blok, x, y, a: açı (çeyrek tur, birikir), al: alınan pil sayısı, son yanlışsa h}; son: tamam | duvar | bos | bitti | pil | uzun */
function kodCalis(h, p, cap) {
  const iz = [], al = {}; let x = h.x, y = h.y, a = h.yon, ns = 0, son = "", der = 0; const yon = () => ((a % 4) + 4) % 4, koy = n => { iz.push({ n, x, y, a, al: ns, son: Object.keys(al) }); if (iz.length >= (cap || 900) && !son) son = "uzun"; }, bak = () => { if (!son && x === h.hx && y === h.hy && ns === h.pil.length) son = "tamam"; };
  const yur = l => { for (const n of l) { if (son) return;
    if (n.k === "i") { const nx = x + KYX[yon()], ny = y + KYY[yon()]; if (kodKapali(h, nx, ny)) { koy(n); son = "duvar"; return; } x = nx; y = ny; koy(n); bak(); }
    else if (n.k === "l" || n.k === "r") { a += n.k === "r" ? 1 : -1; koy(n); }
    else if (n.k === "t") { const k = x + "," + y; if (!h.pil.includes(k) || al[k]) { koy(n); son = "bos"; return; } al[k] = 1; ns++; koy(n); bak(); }
    else if (n.k === "f") { koy(n); if (der > 3) { son = "uzun"; return; } der++; yur(p.fon); der--; }
    else if (n.k === "T") for (let i = 0; i < n.n && !son; i++) { koy(n); yur(n.l); }
    else if (n.k === "h") while (!son) { koy(n); yur(n.l); }
    else { koy(n); const k = x + "," + y, d = kodKapali(h, x + KYX[yon()], y + KYY[yon()]); if (n.k === "e" ? d : n.k === "y" ? !d : h.pil.includes(k) && !al[k]) yur(n.l); } } };
  yur(p.ana); if (!son) son = x === h.hx && y === h.hy ? "pil" : "bitti"; return { iz, son };
}
const kodYildiz = (n, en) => n <= en ? 3 : n <= en + 2 ? 2 : 1;
/* ---- tahta ---- */
const kodRobot = `<g class="krob"><path d="M-3-11H9" stroke="#1D2540" stroke-width="5" stroke-linecap="round"/><path d="M-3 11H9" stroke="#1D2540" stroke-width="5" stroke-linecap="round"/><rect x="-12" y="-10" width="22" height="20" rx="6" fill="#6FC3E8" stroke="#1D2540" stroke-width="2"/><path d="M10-6 17 0 10 6z" fill="#E8503A" stroke="#1D2540" stroke-width="2" stroke-linejoin="round"/><circle cx="4" cy="-4" r="2.500" fill="#fff" stroke="#1D2540"/><circle cx="4" cy="4" r="2.500" fill="#fff" stroke="#1D2540"/></g>`;
function kodSvg(h, a) { let s = ""; for (let y = 0; y < h.h; y++) for (let x = 0; x < h.w; x++) { const d = h.duv[x + "," + y]; s += `<rect x="${x * 40 + 1}" y="${y * 40 + 1}" width="38" height="38" rx="6" fill="${d ? "#8592AC" : (x + y) % 2 ? "#EAF4E2" : "#F6FBF0"}" stroke="${d ? "#1D2540" : "#C9D8BD"}" stroke-width="${d ? 2 : 1}" ${a ? `data-a="${a}" data-v="${x},${y}"` : ""}/>${d ? `<path d="M${x * 40 + 5} ${y * 40 + 14}h30M${x * 40 + 5} ${y * 40 + 26}h30M${x * 40 + 20} ${y * 40 + 4}v10M${x * 40 + 13} ${y * 40 + 14}v12M${x * 40 + 27} ${y * 40 + 14}v12M${x * 40 + 20} ${y * 40 + 26}v10" stroke="#5F6C88" stroke-width="2" pointer-events="none"/>` : ""}`; }
  h.pil.forEach(k => { const [x, y] = k.split(",").map(Number); s += `<g data-pil="${k}" transform="translate(${x * 40 + 20} ${y * 40 + 20})" pointer-events="none"><rect x="-6" y="-9" width="12" height="19" rx="3" fill="#FFC83D" stroke="#1D2540" stroke-width="2"/><path d="M-2.500-11.500h5" stroke="#1D2540" stroke-width="4"/><path d="M1-6-3 2h6L-1 8" fill="none" stroke="#1D2540" stroke-width="1.800" stroke-linejoin="round"/></g>`; });
  if (h.hx >= 0) s += `<g transform="translate(${h.hx * 40 + 20} ${h.hy * 40 + 20})" pointer-events="none"><path d="M-8 14V-14" stroke="#1D2540" stroke-width="3" stroke-linecap="round"/><path d="M-8-14 12-7-8 1z" fill="#E8503A" stroke="#1D2540" stroke-width="2" stroke-linejoin="round"/><path d="M-14 14H0" stroke="#1D2540" stroke-width="3" stroke-linecap="round"/></g>`;
  return `<svg class="ktah" viewBox="0 0 ${h.w * 40} ${h.h * 40}" role="img" aria-label="Tahta">${s}<g id="krob" pointer-events="none" style="transform:${kodYer(h.x, h.y, h.yon)}">${kodRobot}</g></svg>`; }
const kodYer = (x, y, a) => `translate(${x * 40 + 20}px,${y * 40 + 20}px) rotate(${a * 90}deg)`;
/* ---- sayfa: KD = {no | oz, ad, har, h, p, sinir, kul, en, yer: {l, i}, sec, iz, son, ad_, cal, yan} ---- */
let KD = null;
function kodKur(o) { KD = Object.assign({ p: { ana: [], fon: [] }, sec: null, adim: -1, cal: 0, yan: 0, mesaj: "" }, o); KD.h = kodHarita(KD.har); KD.yer = { l: KD.p.ana, i: KD.p.ana.length }; KD.id = (KD.id || 0) + 1; }
function kodAcB(n) { const b = KODL[n]; if (!b) return; kodKur({ no: n, ad: b[0], har: b[1], en: kodSay(kodCoz(b[2])), sinir: b[3], kul: b[4] }); sayfaAc("kodoyna"); const g = kodGrup(n); if (g[1] === n && !yildB("kod", n)) kodSozAc(); }
const kodGrup = n => { let t = 0; for (const b of KODB) { if (n < t + b[2].length) return [b, t]; t += b[2].length; } return [KODB[0], 0]; };
const kodSozAc = () => { const b = KD.no == null ? null : kodGrup(KD.no)[0]; pencere("kodsoz", `<h2>${b ? b[0] : "Kendi bölümün"}</h2><p style="margin:8px 0 14px">${b ? b[1] : "Bütün bloklar serbest. Robotu bayrağa götür, pillerin hepsini al."}</p>${KD.yan >= 3 && KD.no != null ? '<button class="iki genis" data-a="kodcozum">Çözüme bak</button>' : ""}<button class="ana genis" data-a="kapat">Anladım</button>`); };
SAYFA.kod = { ciz: () => { let t = 0; return ust("Kod Ustası") + KODB.map(b => { const h = `<h2 class="bs">${b[0]}</h2><div class="bolm">${b[2].map((x, i) => { const n = t + i, ac = !n || yildB("kod", n - 1) || yildB("kod", n), y = yildB("kod", n); return `<button data-a="kodac" data-v="${n}" ${ac ? "" : "disabled"}><b>${n + 1}</b><span>${kac(x[0])}</span><small>${ac ? [1, 2, 3].map(k => `<i class="${k <= y ? "v" : ""}">★</i>`).join("") : "kilitli"}</small></button>`; }).join("")}</div>`; t += b[2].length; return h; }).join("") + `<h2 class="bs">Benim bölümlerim</h2><div class="grp">${K.kodb.map(b => `<div class="sat"><button data-a="kodozac" data-v="${b.id}" style="flex:1;min-width:0;min-height:44px"><b style="overflow-wrap:anywhere">${kac(b.ad)}</b></button>${yuv("kodozduz", "kalem", "Düzenle", `data-v="${b.id}"`)}${yuv("kodozsil", "cop", "Sil", `data-v="${b.id}"`)}</div>`).join("")}${satir("kodyeni", "arti", "Kendi bölümünü yap", "Duvar, pil ve hedef koy, arkadaşın çözsün")}</div>`; } };
/** Programın çizimi. KD.lis: içine blok konabilen listeler, KD.blk: bloklar (sıra numaraları düğmelerde). */
function kodListe(l) {
  const li = KD.lis.push(l) - 1, im = i => KD.yer.l === l && KD.yer.i === i ? '<i class="kim"></i>' : "";
  return l.map((n, i) => { const no = KD.blk.push(n) - 1; return im(i) + `<div class="kb k${n.k}"><button data-a="kodsec" data-v="${no}" data-l="${li}" data-i="${i}" id="kb${no}" class="${KD.sec === n ? "sec" : ""}">${KODAD[n.k]}${n.k === "T" ? " " + n.n + " kez" : ""}</button>${n.l ? `<div class="kic">${kodListe(n.l)}</div>` : ""}</div>`; }).join("") + im(l.length) + `<button class="kart2" data-a="kodyer" data-v="${li}" aria-label="Buraya ekle">+</button>`;
}
function kodAlan() { KD.lis = []; KD.blk = []; const f = KD.kul.includes("f"), n = kodSay(KD.p), s = KD.sec, son = KD.mesaj;
  return `<div class="kprog" id="kprog">${f ? '<b class="kbas2">Program</b>' : ""}${kodListe(KD.p.ana)}${f ? `<b class="kbas2">Fonksiyon</b>${kodListe(KD.p.fon)}` : ""}</div>
  <div class="kbil"><span id="kmes" role="status">${son ? kac(son) : s ? KODAD[s.k] : n ? "" : "Aşağıdan bir blok seç"}</span><b>${n} / ${KD.sinir}</b></div>
  <div class="kpal">${s ? `${s.k === "T" ? dgm("kodsay", -1, "−", "") + dgm("kodsay", 1, "+", "") : ""}${dgm("kodtasi", -1, "↑", "")}${dgm("kodtasi", 1, "↓", "")}${dgm("kodcik", 0, "Sil", "")}${dgm("kodbirak", 0, "Tamam", "")}` : KD.kul.split("").map(k => `<button class="k${k}" data-a="kodkoy" data-v="${k}">${KODKISA[k]}</button>`).join("")}</div>
  <div class="kdug">${KD.cal ? `<button class="iki" data-a="koddur">Dur</button>` : `<button class="ana" data-a="kodcal">Çalıştır</button>`}<button class="iki" data-a="kodadim">Adım</button><button class="iki" data-a="kodsifir">Temizle</button></div>`; }
SAYFA.kodoyna = { tam: true, kapandi: () => { clearTimeout(S.kodz); if (KD) KD.cal = 0; }, ciz: () => KD ? ust(KD.ad, yuv("kodsoz", "bilgi", "Yardım")) + `<div class="kodk"><div class="ktk">${kodSvg(KD.h)}</div><div class="kodp" id="kodp">${kodAlan()}</div></div>` : ust("Kod Ustası") };
/** Yalnız program tarafını yeniler; robot yerinde kalır, kaydırma bozulmaz. */
function kodYenile() { const e = $("#kodp"); if (!e) return; const k = $("#kprog"), y = k ? k.scrollTop : 0; e.innerHTML = kodAlan(); const p = $("#kprog"), im = p.querySelector(".kim"); p.scrollTop = y; if (im && !KD.cal) { const r = im.getBoundingClientRect(), q = p.getBoundingClientRect(); if (r.bottom > q.bottom - 30) p.scrollTop += r.bottom - q.bottom + 50; else if (r.top < q.top) p.scrollTop -= q.top - r.top + 10; } }
/** Program değişti: robot başa döner. */
function kodDegis() { clearTimeout(S.kodz); KD.cal = 0; KD.adim = -1; KD.iz = null; KD.mesaj = ""; kodRobotKoy({ x: KD.h.x, y: KD.h.y, a: KD.h.yon, son: [] }); kodYenile(); }
function kodRobotKoy(z) { const r = $("#krob"); if (!r) return; r.style.transform = kodYer(z.x, z.y, z.a); $$("[data-pil]").forEach(e => { e.style.display = z.son.includes(e.dataset.pil) ? "none" : ""; }); }
const KODH = { duvar: "Robot bu blokta engele çarptı", bos: "Burada alınacak pil yok", bitti: "Program bitti, robot bayrağa varmadı", pil: "Bayrağa vardın ama pil kaldı", uzun: "Program çok uzadı, robot dönüp duruyor" };
function kodAdimAt() {
  if (!KD.iz) { KD.sec = null; if (!KD.p.ana.length) { KD.cal = 0; KD.mesaj = "Önce program yaz"; kodYenile(); return false; } const r = kodCalis(KD.h, KD.p); KD.iz = r.iz; KD.son = r.son; KD.adim = -1; KD.mesaj = ""; kodRobotKoy({ x: KD.h.x, y: KD.h.y, a: KD.h.yon, son: [] }); }
  KD.adim++; const z = KD.iz[KD.adim], son = KD.adim >= KD.iz.length - 1; if (!z) { return false; } kodRobotKoy(z); $$(".kb .su").forEach(e => e.classList.remove("su")); const b = $("#kb" + KD.blk.indexOf(z.n)); if (b) { b.classList.add("su"); if (b.scrollIntoView) b.scrollIntoView({ block: "nearest" }); }
  if (!son) return true; KD.cal = 0; KD.iz = null; if (KD.son === "tamam") { S.kodz = setTimeout(kodOldu, 650); return false; }
  KD.yan++; KD.mesaj = KODH[KD.son]; yerel("titre", 80); const no = KD.blk.indexOf(z.n); kodYenile(); const e = $("#kb" + no); if (e && KD.son !== "bitti" && KD.son !== "pil") e.classList.add("hata"); return false;
}
function kodOldu() { const n = kodSay(KD.p); if (KD.no == null) { turBitti("kod", 1, "Kendi bölümünü " + n + " blokla çözdün."); return; } const y = KD.bak ? 1 : kodYildiz(n, KD.en); bolumBitti("kod", KD.no, y, n + " blok kullandın." + (y < 3 ? KD.bak ? " Bir de çözüme bakmadan dene." : " " + KD.en + " blokla da olur, dene bakalım!" : KD.no < KODL.length - 1 ? " Sıradaki bölüm açıldı: " + KODL[KD.no + 1][0] : " Bütün bölümler bitti!")); }
function kodKos() { if (!KD || !KD.cal || !ustSayfa() || ustSayfa().ad !== "kodoyna") return; if (S.pencere || document.hidden) { S.kodz = setTimeout(kodKos, 400); return; } if (kodAdimAt()) S.kodz = setTimeout(kodKos, KD.iz.length > 60 ? 230 : 420); }
/** Fonksiyon kendini çağıramaz; seçilen yer fonksiyonun içindeyse true. */
const kodFonda = l => { const a = m => m === l || m.some(n => n.l && a(n.l)); return a(KD.p.fon); };
const kodAna = n => { const a = l => { if (l.includes(n)) return l; for (const x of l) if (x.l) { const r = a(x.l); if (r) return r; } return null; }; return a(KD.p.ana) || a(KD.p.fon); };
Object.assign(EYLEM, {
  kodac: d => kodAcB(Number(d.v)), kodsoz: () => kodSozAc(), kodcozum: () => { pencereKapat(); KD.bak = 1; KD.p = kodCoz(KODL[KD.no][2]); KD.sec = null; KD.yer = { l: KD.p.ana, i: KD.p.ana.length }; kodDegis(); },
  kodkoy: d => { if (kodSay(KD.p) >= KD.sinir) { serit("En çok " + KD.sinir + " blok kullanabilirsin"); return; } if (d.v === "f" && kodFonda(KD.yer.l)) { serit("Fonksiyon kendini çağıramaz"); return; } const n = "Theyv".includes(d.v) ? { k: d.v, l: [] } : { k: d.v }; if (d.v === "T") n.n = 3; KD.yer.l.splice(KD.yer.i, 0, n); if (n.l) { KD.yer = { l: n.l, i: 0 }; if (d.v === "T") KD.sec = n; } else KD.yer.i++; kodDegis(); },
  kodyer: d => { const l = KD.lis[Number(d.v)]; KD.yer = { l, i: l.length }; KD.sec = null; kodYenile(); }, kodsec: d => { if (KD.cal) return; const n = KD.blk[Number(d.v)]; if (KD.sec === n) { KD.sec = null; } else { KD.sec = n; KD.yer = { l: KD.lis[Number(d.l)], i: Number(d.i) + 1 }; } kodYenile(); },
  kodbirak: () => { KD.sec = null; kodYenile(); }, kodsay: d => { KD.sec.n = Math.max(2, Math.min(20, KD.sec.n + Number(d.v))); kodDegis(); }, kodcik: () => { const l = kodAna(KD.sec), i = l.indexOf(KD.sec); l.splice(i, 1); KD.yer = { l, i }; KD.sec = null; kodDegis(); },
  kodtasi: d => { const l = kodAna(KD.sec), i = l.indexOf(KD.sec), j = i + Number(d.v); if (j < 0 || j >= l.length) return; l.splice(i, 1); l.splice(j, 0, KD.sec); KD.yer = { l, i: j + 1 }; kodDegis(); },
  kodcal: () => { KD.cal = 1; KD.iz = null; KD.sec = null; KD.mesaj = ""; kodYenile(); kodKos(); }, koddur: () => kodDegis(), kodadim: () => { clearTimeout(S.kodz); const c = KD.cal; KD.cal = 0; if (c || KD.sec) { KD.sec = null; kodYenile(); } kodAdimAt(); },
  kodsifir: () => { if (!kodSay(KD.p)) return; sor("Program silinsin mi?", "Sil", () => { KD.p = { ana: [], fon: [] }; KD.sec = null; KD.yer = { l: KD.p.ana, i: 0 }; kodDegis(); }); },
  kodyeni: () => { if (K.kodb.length >= 40) { serit("En çok 40 bölüm saklanır"); return; } S.kode = { id: "", ad: "", w: 6, g: Array(36).fill(".") }; S.kode.g[0] = ">"; S.kode.g[35] = "H"; S.kode.ne = "#"; sayfaAc("kodyap"); }, kodozduz: d => { const b = K.kodb.find(x => x.id === d.v); if (!b) return; S.kode = { id: b.id, ad: b.ad, w: 6, g: b.h.split("/").join("").split(""), ne: "#" }; sayfaAc("kodyap"); },
  kodozac: d => { const b = K.kodb.find(x => x.id === d.v); if (!b) return; kodKur({ oz: b.id, ad: b.ad, har: b.h, en: 0, sinir: 30, kul: "ilrtTheyvf" }); sayfaAc("kodoyna"); }, kodozsil: d => sor("Bölüm silinsin mi?", "Sil", () => { K.kodb = K.kodb.filter(x => x.id !== d.v); kaydet(); ciz(); }),
  kodne: d => { S.kode.ad = deger("kd_ad"); S.kode.ne = d.v; S.kayTut = 1; ciz(); }, kodkare: d => { const s = S.kode, [x, y] = d.v.split(",").map(Number), i = y * 6 + x, e = s.g[i], bas = ">v<^".indexOf(e); s.ad = deger("kd_ad"); if (bas >= 0) { if (s.ne === ">") s.g[i] = ">v<^"[(bas + 1) % 4]; else serit("Robot burada. Önce “Robot”u seçip başka kareye koy"); } else if (e === "H" && s.ne !== "H") serit("Bayrak burada. Önce “Bayrak”ı seçip başka kareye koy"); else { if (s.ne === ">" || s.ne === "H") { const j = s.g.findIndex(q => s.ne === "H" ? q === "H" : ">v<^".includes(q)), eski = j >= 0 ? s.g[j] : s.ne; if (j >= 0) s.g[j] = "."; s.g[i] = eski; } else s.g[i] = e === s.ne ? "." : s.ne; } ciz(); },
  kodkay: () => { const s = S.kode, h = kodOzH(s); s.ad = deger("kd_ad").trim().slice(0, 24); if (!kodVarir(h)) { serit("Bayrağa ya da pillerden birine giden yol kapalı"); return; } let b = K.kodb.find(x => x.id === s.id); if (!b) { b = { id: "kod" + Date.now().toString(36) }; K.kodb.push(b); } b.ad = s.ad || "Bölüm " + K.kodb.length; b.h = h; b.z = Date.now(); kaydet(); S.yol.pop(); EYLEM.kodozac({ v: b.id }); }
});
/* ---- kendi bölümünü yap (6 × 6) ---- */
const kodOzH = s => [0, 1, 2, 3, 4, 5].map(y => s.g.slice(y * 6, y * 6 + 6).join("")).join("/");
/** Bayrağa ve bütün pillere yürünebiliyor mu? */
function kodVarir(har) { const h = kodHarita(har), g = {}, k = [[h.x, h.y]]; g[h.x + "," + h.y] = 1; while (k.length) { const [x, y] = k.pop(); for (let i = 0; i < 4; i++) { const a = x + KYX[i], b = y + KYY[i]; if (!kodKapali(h, a, b) && !g[a + "," + b]) { g[a + "," + b] = 1; k.push([a, b]); } } } return h.hx >= 0 && !!g[h.hx + "," + h.hy] && h.pil.every(p => g[p]); }
SAYFA.kodyap = { ciz: () => { const s = S.kode; return s ? ust("Kendi bölümün") + cipler("kodne", [["#", "Duvar"], ["*", "Pil"], [">", "Robot"], ["H", "Bayrak"]], s.ne) + `<div class="kyap">${kodSvg(kodHarita(kodOzH(s)), "kodkare")}</div><p class="not">Bir kareye dokun: koyar, yeniden dokun: kaldırır. Robota dokununca döner.</p>${alan("kd_ad", "Bölümün adı", s.ad, 'maxlength="24" placeholder="Örneğin Gizli geçit"')}<button class="ana genis" data-a="kodkay">Kaydet ve dene</button>` : ust("Kendi bölümün"); } };
function kodTemizle() { K.kodb = K.kodb.filter(b => typeof b.id === "string" && /^kod[a-z0-9]+$/.test(b.id) && typeof b.h === "string" && /^([.#*H>v<^]{6}\/){5}[.#*H>v<^]{6}$/.test(b.h) && /H/.test(b.h) && (b.h.match(/[>v<^]/g) || []).length === 1); K.kodb.forEach(b => { b.ad = typeof b.ad === "string" && b.ad ? b.ad.slice(0, 24) : "Bölüm"; }); }
ROZET.push(["kod", "🤖", "İlk 10 bölüm kod", () => KODL.slice(0, 10).every((x, i) => yildB("kod", i))], ["kodusta", "🧑‍💻", "Kod ustası", () => KODL.every((x, i) => yildB("kod", i))]);
