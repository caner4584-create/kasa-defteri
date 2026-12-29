"use strict";
/* Konunun günlere göre akışı, bir haberin öncesi ve sonrası, haftalık özet, okunanları gizleme.
   Android tarafı haberleri üç gün tutar; burada başlıklar uygulama açıldıkça akis.json'da 30 gün birikir. */
Object.assign(IK, { akis: "M4 4h4v4H4zm6 1h11v2H10zM4 10h4v4H4zm6 1h11v2H10zM4 16h4v4H4zm6 1h11v2H10z", hafta: "M7 1h2v3h6V1h2v3h4v18H3V4h4zM5 9v11h14V9zm2 2h10v2H7zm0 4h7v2H7z", goster: "M12 5C6.500 5 2.700 9 1 12c1.700 3 5.500 7 11 7s9.300-4 11-7c-1.700-3-5.500-7-11-7zm0 11.500a4.500 4.500 0 1 1 0-9 4.500 4.500 0 0 1 0 9zm0-2.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" });
const EN_AKIS = 2000, AKIS_GUN = 30;
/** [{n: nöbet, i, b, s, a, z, say}] yeniden eskiye. */
let AKIS = [];
function akisDuz(l) { const g = {}, en = Date.now() - AKIS_GUN * GUN; return (Array.isArray(l) ? l : []).filter(x => duzNesne(x) && typeof x.b === "string" && x.b && typeof x.i === "string" && typeof x.n === "string" && Number(x.z) > en && Number(x.z) < Date.now() + GUN && !g[x.n + ":" + x.i] && (g[x.n + ":" + x.i] = 1)).map(x => ({ n: x.n, i: x.i, b: x.b.slice(0, 300), s: String(x.s || "").slice(0, 80), a: /^https:\/\//.test(x.a) ? x.a : "", z: Number(x.z), say: Math.max(1, Math.floor(Number(x.say)) || 1) })).sort((x, y) => y.z - x.z).slice(0, EN_AKIS); }
/** Açılışta okunur; silinmiş nöbetlerin başlıkları o sırada atılır. */
const akisOku = () => { AKIS = akisDuz(cozJ(yerel("okuAd", "akis"), [])).filter(x => nobet(x.n)); };
const akisYaz = () => yerel("yazAd", "akis", JSON.stringify(AKIS));
/** Telefondaki üç günlük haberleri akışa katar. Yeni bir şey yoksa dosyaya yazmaz. */
function akisTopla() {
  const l = cozJ(yerel("haberler", "", 1000), []), g = {}; let d = false; for (const x of AKIS) g[x.n + ":" + x.i] = x;
  for (const h of Array.isArray(l) ? l : []) { if (!duzNesne(h)) continue; const e = g[h.n + ":" + h.i]; if (!e) { AKIS.push(h); d = true; } else if (h.say > e.say) { e.say = h.say; d = true; } }
  if (d) { AKIS = akisDuz(AKIS); const m = JSON.stringify(AKIS); if (m !== S.akM) { S.akM = m; akisYaz(); } } return d;
}
/** Susturulan site ve sözler, kapanmış nöbetler ve aynı başlıklar gizlenir. */
function akisSuz(n, gun) {
  const en = new Date(); en.setHours(0, 0, 0, 0); en.setDate(en.getDate() - gun + 1); const sz = K.susSoz.map(sade), st = K.susSite.map(x => sade(x.s)), g = {};
  return AKIS.filter(x => x.z >= en.getTime() && (n ? x.n === n : nobet(x.n)) && !st.includes(sade(x.s))).filter(x => { const b = sade(x.b), k = x.n + b; if (g[k] || sz.some(w => b.includes(w))) return false; g[k] = 1; return true; });
}
const gunNo = z => { const d = new Date(z); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / GUN); };
/** Günlere böler: [{g, z, l}] yeniden eskiye; gün içinde çok yazılan önce. */
function akisGun(l) { const g = {}, y = []; for (const x of l) { const k = gunNo(x.z); if (!g[k]) y.push(g[k] = { g: k, z: x.z, l: [] }); g[k].l.push(x); } y.sort((a, b) => b.g - a.g).forEach(x => x.l.sort((a, b) => b.say - a.say || b.z - a.z)); return y; }
const akSaat = h => rgMi(nobet(h.n)) ? "" : saatYaz(h.z) + " · ";
const akSat = (h, soz) => `<div class="aks"><button class="git" data-a="git" data-n="${kac(h.n)}" data-v="${kac(h.i)}" data-u="${kac(h.a)}"><b>${kac(h.b)}</b><small>${akSaat(h)}${kac(h.s)}${h.say > 1 ? ` <span class="cok">ve ${h.say - 1} site daha</span>` : ""}${soz && nobet(h.n) ? " · " + kac(nobetAd(nobet(h.n))) : ""}</small></button>${yuv("akdef", defterde(h.i) ? "tamam" : "defter", defterde(h.i) ? "Defterde, kaydı aç" : "Deftere kaydet", `data-n="${kac(h.n)}" data-v="${kac(h.i)}"`)}</div>`;
const AK_ILK = 4;
const akGunS = (l, soz) => akisGun(l).map(x => { const ac = S.akAc && S.akAc[x.g]; return `<section class="akg"><h2>${gunBas(x.z)}<small>${x.l.length} haber</small></h2>${(ac ? x.l : x.l.slice(0, AK_ILK)).map(h => akSat(h, soz)).join("")}${x.l.length > AK_ILK ? `<button class="bag" data-a="akac" data-v="${x.g}">${ac ? "Daha az göster" : x.l.length - AK_ILK + " haber daha"}</button>` : ""}</section>`; }).join("");
const akNot = () => { const e = AKIS.length ? AKIS[AKIS.length - 1].z : 0; return `<p class="dip">Başlıklar uygulamayı açtıkça birikir ve ${AKIS_GUN} gün durur${e ? "; en eskisi " + tarihYaz(e, true) : ""}. Üç günden uzun açmazsan aradaki haberler eksik kalır.</p>`; };
const akisS = p => { const n = nobet(p.i); if (!n) return ust("Akış") + bos("akis", "Bu nöbet silinmiş", ""); akisTopla(); const gun = S.akGun || 7, l = akisSuz(n.i, gun); return ust(nobetAd(n), l.length ? yuv("akpay", "paylas", "Akışı paylaş", `data-v="${n.i}"`) : "") + `<p class="not">Günlere göre akış. Her günde önce çok yazılanlar.</p>` + bolme("akgun", [[7, "Son 7 gün"], [AKIS_GUN, "Son " + AKIS_GUN + " gün"]], gun) + (l.length ? akGunS(l) + akNot() : bos("akis", "Henüz haber yok", gun === 7 ? "Bu söz için son 7 günde biriken başlık yok." : "Haber geldikçe günlere göre burada dizilir.")); };

// ---- bir haberin öncesi ve sonrası -----------------------------------------------------------------------------------------------------
const kokSoz = w => sade(w).slice(0, 6);
/** Başlığın önemli sözlerinden en az ikisi (ikiden az söz varsa hepsi) geçen birikmiş haberler. */
function akisIlgili(b, i) { const k = Array.from(new Set(sozOner(b).map(kokSoz))); if (!k.length) return []; const en = Math.min(2, k.length), g = {}; return akisSuz("", AKIS_GUN).filter(x => { if (x.i === i || g[x.i]) return false; const w = sade(x.b).split(/[^\p{L}\p{N}]+/u); if (k.filter(q => w.some(a => a.startsWith(q))).length < en) return false; g[x.i] = 1; return true; }); }
const ilgiSat = h => { const n = akisIlgili(h.b, h.i).length; return n ? satir("sayfa", "akis", "Öncesi ve sonrası", n + " benzer başlık, günlere göre", `data-v="ilgi" data-p='${kac(JSON.stringify({ b: h.b, i: h.i }))}'`) : ""; };
const ilgiS = p => { const l = akisIlgili(p.b, p.i); return ust("Öncesi ve sonrası") + `<p class="bash">${kac(p.b)}</p>` + (l.length ? akGunS(l, true) + '<p class="not">Başlıktaki sözlerden en az ikisi ortak. Aynı olay olmayabilir.</p>' : bos("akis", "Benzer başlık yok", "Devamı gelirse burada görünür.")) + akNot(); };

// ---- haftalık özet ---------------------------------------------------------------------------------------------------------------------------
/** Pazar ve pazartesi aynı özete sayılır. */
const haftaNo = z => Math.floor((gunNo(z) - 3) / 7);
function haftaHesap() {
  const nd = veri().n || {}, l = akisSuz("", 7), k = K.nobet.map(n => { const m = l.filter(x => x.n === n.i).sort((a, b) => b.say - a.say || b.z - a.z), y = (nd[n.i] || {}).yedi; return { n, l: m, say: Math.max(m.length, Array.isArray(y) && y.length === 7 ? yediT(y) : 0) }; }).filter(x => x.say).sort((a, b) => b.say - a.say), g = akisGun(l).slice().sort((a, b) => b.l.length - a.l.length)[0];
  return { k, top: k.reduce((t, x) => t + x.say, 0), en: g && akisGun(l).length > 1 ? g : null, kac: l.filter(h => h.say > 1 && !okundu(h)).sort((a, b) => b.say - a.say || b.z - a.z).slice(0, 3) };
}
const HAF_ILK = 3;
const haftaS = () => { akisTopla(); const o = haftaHesap(), b = new Date(); b.setDate(b.getDate() - 6); return ust("Haftalık özet", o.top ? yuv("hafpay", "paylas", "Özeti paylaş") : "") + (o.top ? `<div class="kart hfo"><b>${o.top} haber</b><p>${tarihYaz(b)} – ${tarihYaz(Date.now())}, ${o.k.length} nöbet.${o.en ? ` En yoğun gün: ${gunBas(o.en.z).replace(/^(Bugün|Dün)$/, x => x.toLowerCase())}.` : ""}</p></div>${o.kac.length ? `<h2 class="bs">Kaçırmış olabilirsin</h2><p class="not">Birden çok sitenin yazdığı, okumadıkların.</p><div class="kart akk">${o.kac.map(h => akSat(h, true)).join("")}</div>` : ""}${o.k.map(x => `<h2 class="bs">${kac(nobetAd(x.n))} · ${x.say} haber</h2><div class="kart akk">${x.l.length ? x.l.slice(0, HAF_ILK).map(h => akSat(h)).join("") : '<p class="not">Başlıkları birikmemiş, yalnız sayısı var.</p>'}<button class="bag" data-a="sayfa" data-v="akis" data-p='${JSON.stringify({ i: x.n.i })}'>Günlere göre akış</button></div>`).join("")}${akNot()}` : bos("hafta", "Bu hafta haber yok", K.nobet.length ? "Haber geldikçe burada toplanır." : "Önce bir nöbet ekle.")); };
/** Pazar ve pazartesi, bakılmadıysa Haberler'de tek satır. */
const haftaSat = () => { const g = new Date().getDay(); return !S.soz && g < 2 && K.haftaG !== haftaNo(Date.now()) && akisSuz("", 7).length > 4 ? `<div class="grp">${satir("sayfa", "hafta", "Haftalık özet", "Son 7 günün öne çıkanları", 'data-v="hafta"')}</div>` : ""; };

// ---- okunanları gizle ------------------------------------------------------------------------------------------------------------------------
const gizliMi = s => K.okuGizle && s !== "ara" && s !== "okunmamis";
const okuSat = l => { const n = l.filter(okundu).length, s = S.habSira || "yeni"; return `<div class="oks">${n && s !== "ara" && s !== "okunmamis" ? `<button class="bag" data-a="okugiz" aria-pressed="${K.okuGizle}">${K.okuGizle ? n + " okunan gizli · Göster" : "Okunanları gizle"}</button>` : "<span></span>"}${S.soz ? `<button class="bag" data-a="sayfa" data-v="akis" data-p='${kac(JSON.stringify({ i: S.soz }))}'>Günlere göre akış</button>` : ""}</div>`; };

const paySat = h => `- ${h.b} (${h.s}${h.say > 1 ? " ve " + (h.say - 1) + " site daha" : ""})`;
const AKIS_EYLEM = {
  akgun: d => { S.akGun = Number(d.v); ciz(); }, akac: d => { S.akAc = S.akAc || {}; S.akAc[d.v] = !S.akAc[d.v]; ciz(); },
  akdef: d => { if (defterde(d.v)) { sayfaAc("defk", { i: d.v }); return; } const h = AKIS.find(x => x.i === d.v && x.n === d.n) || AKIS.find(x => x.i === d.v); if (!h) return; defterEkle(h); if (!defterde(d.v)) return; ciz(); serit("Deftere kaydedildi", "Geri al", () => { DEFTER = DEFTER.filter(x => x.i !== d.v); defterYaz(); ciz(); }); },
  akpay: d => { const n = nobet(d.v); if (n) yerel("paylas", nobetAd(n) + ", son " + (S.akGun || 7) + " gün\n" + akisGun(akisSuz(n.i, S.akGun || 7)).map(g => "\n" + tarihYaz(g.z, true) + "\n" + g.l.slice(0, AK_ILK).map(paySat).join("\n") + (g.l.length > AK_ILK ? "\n  ve " + (g.l.length - AK_ILK) + " haber daha" : "")).join("\n")); },
  hafpay: () => { const o = haftaHesap(); yerel("paylas", "Haftanın haberleri: " + o.top + " haber\n" + o.k.map(x => "\n" + nobetAd(x.n) + ", " + x.say + " haber" + (x.l.length ? "\n" + x.l.slice(0, HAF_ILK).map(paySat).join("\n") : "")).join("\n")); },
  okugiz: () => { K.okuGizle = !K.okuGizle; kaydet(); $("#ekran").scrollTop = 0; ciz(); }
};
const AKIS_SAYFA = { akis: { ciz: akisS, kapandi: () => { S.akAc = null; } }, ilgi: { ciz: ilgiS, kapandi: () => { S.akAc = null; } }, hafta: { ciz: haftaS, acildi: () => { const h = haftaNo(Date.now()); if (K.haftaG !== h) { K.haftaG = h; kaydet(); } } } };
