"use strict";
/* Haberlerde arama ve sıralama, gündem sayıları, nöbet sırası ve adı, toplu ekleme, ara verme, defterde etiket. */
Object.assign(IK, { sirala: "M8 4 4 8h3v12h2V8h3zm8 16 4-4h-3V4h-2v12h-3z", yukari: "M12 8l-6 6 1.400 1.400L12 10.800l4.600 4.600L18 14z", asagi: "M7.400 8.600 12 13.200l4.600-4.600L18 10l-6 6-6-6z", sayilar: "M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z", ekle2: "M14 10H2v2h12zm0-4H2v2h12zm4 8v-4h-2v4h-4v2h4v4h2v-4h4v-2zM2 16h8v-2H2z", etiket: "M21.400 11.600l-9-9A2 2 0 0 0 11 2H4a2 2 0 0 0-2 2v7c0 .600.200 1 .600 1.400l9 9a2 2 0 0 0 2.800 0l7-7a2 2 0 0 0 0-2.800zM5.500 7A1.500 1.500 0 1 1 7 5.500 1.500 1.500 0 0 1 5.500 7z" });
/** Saat, bugünden önceyse günüyle: "Dün 14.20", "27 Ara 14.20". */
const zamanT = z => { const g = gunBas(z); return g === "Bugün" ? once(z) : (g === "Dün" ? "dün " : tarihYaz(z) + " ") + saatYaz(z); };

// ---- haber listesi: ara, süz, sırala --------------------------------------------------------------------------------------------------
const HAB_SIRA = [["yeni", "En yeni"], ["okunmamis", "Okunmamış"], ["cok", "En çok yazılan"], ["ara", "Ara"]];
/** Seçilen görünüme göre haberler. "cok": en az iki sitenin yazdıkları, çok yazılandan aza. */
function habSuz(l, sira, ara) {
  if (sira === "okunmamis") l = l.filter(h => !okundu(h)); if (sira === "cok") l = l.filter(h => h.say > 1).sort((x, y) => y.say - x.say || y.z - x.z);
  const a = sira === "ara" ? sade(ara || "").split(/\s+/).filter(Boolean) : []; return a.length ? l.filter(h => { const m = sade(h.b + " " + h.s); return a.every(w => m.includes(w)); }) : l;
}
const habCubuk = () => cipler("habsira", HAB_SIRA, S.habSira || "yeni", true) + (S.habSira === "ara" ? `<div class="ara">${ik("ara")}<input id="f_hab" type="search" value="${kac(S.habAra || "")}" placeholder="Başlıkta ya da sitede ara" aria-label="Haberlerde ara" autocomplete="off">${S.habAra ? `<button data-a="habarasil" aria-label="Aramayı temizle">${ik("kapat")}</button>` : ""}</div>` : "");
/** Listenin gövdesi. l: Android'den gelenler (en yeni önce). */
function habGovde(l) {
  const s = S.habSira || "yeni", y = habSuz(gizliMi(s) ? l.filter(h => !okundu(h)) : l, s, S.habAra), soz = !S.soz && K.nobet.length > 1; S.liste = y;
  if (!y.length) return `<p class="not">${s === "okunmamis" || gizliMi(s) && l.length && l.every(okundu) ? "Hepsini okudun." : s === "cok" ? "Birden çok sitenin yazdığı haber yok." : `Son üç günün haberlerinde “${kac(S.habAra)}” yok.`}</p>`;
  return s === "cok" ? y.slice(0, 60).map(h => habKart(h, soz, true)).join("") : gunluk(y, soz);
}

// ---- gündem: sayılar --------------------------------------------------------------------------------------------------------------------
/** Üç günün haberlerinden: en çok yazılan, en çok yazan siteler. */
function gundemHesap(l) {
  const s = {}; for (const h of l) if (h.s && !rgMi(nobet(h.n))) s[h.s] = (s[h.s] || 0) + 1;
  return { cok: l.filter(h => h.say > 1).sort((a, b) => b.say - a.say || b.z - a.z).slice(0, 5), site: Object.keys(s).map(a => [a, s[a]]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "tr")).slice(0, 8), n: l.length };
}
const cubukS = (ad, n, en, ek) => `<${ek ? "button" : "div"} class="cbk" ${ek || ""}><span>${kac(ad)}</span><b>${n}</b><i style="width:${Math.max(2, Math.round(100 * n / Math.max(1, en)))}%"></i></${ek ? "button" : "div"}>`;
function gundemS() {
  const l = cozJ(yerel("haberler", "", 1000), []), g = gundemHesap(l), nd = veri().n || {}, w = K.nobet.map(n => [n, (nd[n.i] || {}).yedi]).filter(x => Array.isArray(x[1]) && x[1].length === 7).map(x => [x[0], yediT(x[1]), x[1]]).sort((a, b) => b[1] - a[1]), en = Math.max(1, ...w.map(x => x[1])), t = [0, 1, 2, 3, 4, 5, 6].map(i => w.reduce((a, x) => a + (Number(x[2][i]) || 0), 0)); S.liste = g.cok;
  return ust("Gündem") + (g.n || w.length ? `${g.cok.length ? `<h2 class="bs">En çok yazılanlar</h2>${g.cok.map(h => habKart(h, true, true)).join("")}` : ""}${w.length ? yediS(t) + `<h2 class="bs">Nöbetlerin</h2><div class="kart">${w.map(x => cubukS(nobetAd(x[0]), x[1], en, `data-a="sozac" data-v="${x[0].i}"`)).join("")}</div><p class="not">Son 7 günde bulunan ayrı haber sayısı.</p>` : ""}${g.site.length ? `<h2 class="bs">En çok çıkan siteler</h2><div class="kart">${g.site.map(x => cubukS(x[0], x[1], g.site[0][1])).join("")}</div><p class="not">Son üç günde, her haberi ilk yazılan siteyle sayar. Çok yazması doğru yazdığını göstermez.</p>` : ""}` : bos("sayilar", "Henüz sayı yok", "Haber geldikçe burada görünür."));
}

// ---- nöbetler: sıra, ad, ara verme, toplu ekleme ---------------------------------------------------------------------------------------------
const siraS = () => ust("Nöbetleri sırala") + `<p class="not">Haberler sayfasındaki sözler ve sabah özeti bu sıraya uyar.</p><div class="grp">${K.nobet.map((n, i) => `<div class="stl"><span class="git"><b>${kac(nobetAd(n))}</b></span>${yuv("nyuk", "yukari", nobetAd(n) + " yukarı", `data-v="${i}" ${i ? "" : "disabled"}`)}${yuv("nasa", "asagi", nobetAd(n) + " aşağı", `data-v="${i}" ${i < K.nobet.length - 1 ? "" : "disabled"}`)}</div>`).join("")}</div>`;
const siraTasi = (i, y) => { const j = i + y; if (!K.nobet[i] || !K.nobet[j]) return; [K.nobet[i], K.nobet[j]] = [K.nobet[j], K.nobet[i]]; degisti(); ciz(); };
/** Ara verildi mi: kapatılan nöbetlerin kimlikleri K.durdu'da durur, sürdürünce yalnız onlar açılır. */
const araVar = () => K.durdu.some(i => { const n = nobet(i); return n && !n.acik; });
const araKart = () => araVar() ? `<div class="kart oneri"><p><b>Nöbetlere ara verdin</b><br>Haberlere bakılmıyor, bildirim gelmiyor.</p><button class="ana genis" data-a="surdur">Kaldığı yerden sürdür</button></div>` : "";
/** "Her satıra bir söz" yazısını okur. Satır sonunda "Resmî Gazete:" ile başlayanlar gazete nöbeti olur. */
function topluOku(m) {
  const l = [], g = {}; for (let s of String(m || "").split(/\n/)) { s = s.replace(/^[\s•*\-–]+(?=\S)/, "").trim(); if (!s || /^(haber nöbetçisi|nöbet sözlerim)/i.test(s)) continue; const r = /^resm[iî] gazete\s*:\s*/i.exec(s), w = orYap((r ? s.slice(r[0].length) : s).replace(/[“”]/g, '"').replace(/\s+/g, " ").trim()).slice(0, 160); if (w.replace(/[^\p{L}\p{N}]/gu, "").length < 2) continue; const k = (r ? "g" : "h") + sade(w); if (g[k]) continue; g[k] = 1; l.push([w, r && YENIK ? { tur: "gazete" } : null]); } return l;
}
const nobetMetni = () => "Nöbet sözlerim:\n" + K.nobet.map(n => (rgMi(n) ? "Resmî Gazete: " : "") + kuralS(n.m)).join("\n");
const topluS = () => { const l = topluOku(S.toplu), y = l.filter(x => !K.nobet.some(n => sade(n.m) === sade(x[0]) && rgMi(n) === rgMi(x[1] || {}))), k = EN_NOBET - K.nobet.length; return !l.length ? '<p class="not">Her satıra bir söz yaz.</p>' : `<p class="not ${y.length > k ? "uyari" : ""}">${y.length} yeni söz${l.length > y.length ? `, ${l.length - y.length} tanesi zaten nöbette` : ""}. ${y.length > k ? `Yalnız ${k} yer var, ilk ${k} tanesi eklenir.` : `${k} yer var.`}</p>`; };
const topluSay = () => ust("Toplu ekle ve aktar") + `<div class="kart"><label class="alan"><span>Her satıra bir söz</span><textarea id="f_top" rows="7" maxlength="4000" placeholder="zeytin hasadı&#10;üzüm ya da zeytin&#10;Resmî Gazete: orman">${kac(S.toplu || "")}</textarea></label><div id="t_top">${topluS()}</div><div class="cift"><button class="iki" data-a="toppano">${ik("kopya")}Panodan al</button><button class="ana" data-a="topekle">Ekle</button></div></div>${K.nobet.length ? `<h2 class="bs">Bu telefondakiler</h2><div class="grp">${satir("toppay", "paylas", "Sözlerimi paylaş", "Öbür telefonda buraya yapıştırınca aynı nöbetler kurulur")}</div><p class="not">Yalnız sözler gider; sıklık, sessiz saat ve defter gitmez. Hepsi için Ayarlar'daki yedeği kullan.</p>` : ""}`;

/** Başlıktan nöbet sözü önerileri: özel adlar, baştaki ve uzun sözler önce; yüklemler sona. */
const BOS_SOZ = new Set("ve ile bir bu su o da de ki mi mu icin gibi kadar daha cok en son yeni sonra once ne nasil neden kim iste olan oldu etti geldi aciklandi flas dakika haber haberi haberleri bugun yarin her hangi var yok ilk iki uc bin milyon milyar tl lira".split(" "));
function sozOner(b) {
  const g = {}, ozel = {}, m = String(b || "").replace(/([\p{L}]+)['’][\p{L}]+/gu, (x, w) => { ozel[sade(w)] = 1; return w; }), l = m.split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 2 && !/^\d+$/.test(w) && !BOS_SOZ.has(sade(w)) && !g[sade(w)] && (g[sade(w)] = 1));
  return l.map((w, i) => [w, (ozel[sade(w)] || i && /^\p{Lu}/u.test(w) ? 3 : 0) + Math.min(w.length, 9) / 3 - i / 2 - (/(d[iu]|t[iu]|yor|cak|cek)$/.test(sade(w)) ? 3 : 0)]).sort((x, y) => y[1] - x[1]).slice(0, 6).map(x => x[0]);
}
const izleS = p => { const l = sozOner(p.b), s = S.izle || (S.izle = {}), m = l.filter(w => s[w]).join(" "); return ust("Bu konuyu izle") + `<p class="bash">${kac(p.b)}</p><p class="not">Haberin devamını bulacak iki üç söz seç. Seçtiklerinin hepsi geçen haberler gelir.</p><div class="cip">${l.map(w => `<button data-a="izlesec" data-v="${kac(w)}" class="${s[w] ? "sec" : ""}" aria-pressed="${!!s[w]}">${kac(w)}</button>`).join("")}</div><p class="not">${m ? `Aranacak: <b>${kac(m)}</b>` : "En az bir söz seç."}</p><button class="ana genis" data-a="izleekle" data-v="${kac(m)}" ${m ? "" : "disabled"}>Nöbeti başlat</button>`; };

// ---- defter: etiket, elle kayıt, dışarı verme ------------------------------------------------------------------------------------------------------
const etiketler = () => { const s = {}; for (const x of DEFTER) if (x.e) s[x.e] = (s[x.e] || 0) + 1; return Object.keys(s).sort((a, b) => a.localeCompare(b, "tr")); };
const defSuz = () => etiketler().length ? cipler("defet", [["", "Hepsi"]].concat(etiketler().map(e => [e, e])), S.defEt || "", true) : "";
function defterMetni(l) { return "Haber defterim" + (S.defEt ? ": " + S.defEt : "") + "\n\n" + l.map(x => `${tarihYaz(x.z, true)} · ${x.b}${x.s ? " (" + x.s + ")" : ""}${x.n ? "\nNot: " + x.n : ""}${x.a ? "\n" + x.a : ""}`).join("\n\n"); }
const defSecili = () => DEFTER.filter(x => !S.defEt || x.e === S.defEt).sort((x, y) => y.k - x.k);

const ARAC_EYLEM = {
  habsira: d => { S.habSira = d.v; $("#ekran").scrollTop = 0; ciz(); if (d.v === "ara") { const e = $("#f_hab"); if (e) e.focus(); } }, habarasil: () => { S.habAra = ""; const e = $("#f_hab"); if (e) e.value = ""; ciz(); },
  nyuk: d => siraTasi(Number(d.v), -1), nasa: d => siraTasi(Number(d.v), 1),
  arave: () => sor("Nöbetlere ara verilsin mi?", "Ara ver", () => { K.durdu = K.durdu.filter(i => { const x = nobet(i); return x && !x.acik; }).concat(K.nobet.filter(n => n.acik).map(n => n.i));   /* ara sürerken yeniden ara verilirse öncekiler de geri açılsın */ K.nobet.forEach(n => { n.acik = false; }); degisti(); S.yol = []; ciz(); serit("Ara verildi"); }, "Sen sürdürene kadar haberlere bakılmaz. Arada çıkan haberler sonradan bildirilmez."),
  surdur: () => { let n = 0; for (const i of K.durdu) { const x = nobet(i); if (x && !x.acik) { x.acik = true; n++; } } K.durdu = []; degisti(); if (n) bak("*"); ciz(); serit("Nöbetler sürüyor"); },
  toppano: () => { const m = yerel("panoOku"); if (!m) { serit("Panoda yazı yok"); return; } S.toplu = String(m).slice(0, 4000); $("#f_top").value = S.toplu; $("#t_top").innerHTML = topluS(); },
  topekle: () => { const l = topluOku(S.toplu).filter(x => !K.nobet.some(n => sade(n.m) === sade(x[0]) && rgMi(n) === rgMi(x[1] || {}))).slice(0, EN_NOBET - K.nobet.length); if (!l.length) { serit("Eklenecek yeni söz yok"); return; } let n = 0; l.forEach(x => { if (nobetEkle(x[0], x[1] || {}, true)) n++; }); S.toplu = ""; degisti(); S.yol = []; S.sekme = "nobet"; bak("*"); ciz(); serit(n + " nöbet eklendi"); if (yerel("izinVar", "bildirim") === false) izin("bildirim", () => ciz()); },
  toppay: () => yerel("paylas", nobetMetni()),
  izle: d => { S.izle = {}; sozOner(d.b).slice(0, 2).forEach(w => { S.izle[w] = true; }); sayfaAc("izle", { b: d.b }); }, izlesec: d => { if (S.izle[d.v]) delete S.izle[d.v]; else S.izle[d.v] = true; ciz(); }, izleekle: d => nobetEkle(d.v),
  webara: d => { if (yerel("ac", "https://news.google.com/search?q=" + encodeURIComponent(d.b.slice(0, 200)) + "&hl=tr&gl=TR&ceid=TR:tr") === false) serit("Tarayıcı açılamadı"); },
  adsor: d => { const n = nobet(d.v); if (n) pencere("nad", `<h2>Nöbetin adı</h2><p class="not">Listede ve bildirimde bu ad görünür. Aranan söz değişmez.</p><form id="g_nad" data-i="${n.i}">${alan("f_nad", "Ad", n.et || "", `maxlength="40" placeholder="${kac(nobetAd({ m: n.m }))}"`)}<div class="cift"><button type="button" class="iki" data-a="kapat">Vazgeç</button><button class="ana">Kaydet</button></div></form>`); },
  defet: d => { S.defEt = d.v; S.defCok = 0; ciz(); }, defpay: () => { const l = defSecili(); yerel("paylas", defterMetni(l.slice(0, 200))); if (l.length > 200) serit("En yeni 200 kayıt paylaşıldı"); }, defyaz: () => pencere("defyaz", `<h2>Kendin ekle</h2><form id="g_def">${alan("f_dbas", "Başlık", "", 'maxlength="400"')}${alan("f_dadr", "Bağlantı (istersen)", "", 'maxlength="1000" inputmode="url" placeholder="https://"')}<div class="cift"><button type="button" class="iki" data-a="kapat">Vazgeç</button><button class="ana">Ekle</button></div></form>`)
};
const ARAC_GIRDI = { f_hab: x => { S.habAra = x.value; $("#t_hab").innerHTML = habGovde(cozJ(yerel("haberler", S.soz, 1000), [])); }, f_top: x => { S.toplu = x.value; $("#t_top").innerHTML = topluS(); }, f_et: x => { const k = defterde(x.dataset.i); if (!k) return; const e = x.value.replace(/\s+/g, " ").trim().slice(0, 24); if (e) k.e = e; else delete k.e; clearTimeout(S.notZ); S.notZ = setTimeout(notYaz, 400); } };
const ARAC_GONDER = {
  g_nad: f => { const n = nobet(f.dataset.i), a = deger("f_nad").replace(/\s+/g, " ").trim().slice(0, 40); if (!n) return; if (a) n.et = a; else delete n.et; degisti(); pencereKapat(); ciz(); },
  g_def: () => { const b = deger("f_dbas").replace(/\s+/g, " ").trim(); let a = deger("f_dadr").trim(); if (!b) { serit("Başlığı yaz"); return; } if (a && !/^https?:\/\//i.test(a)) a = "https://" + a; if (DEFTER.length >= EN_DEFTER) { serit("Defter dolu"); return; } const z = Date.now(), k = { i: "el" + z, b: b.slice(0, 400), s: "", a: /^https:\/\/[^\s/]+\.[^\s]+$/i.test(a) ? a : "", z, k: z, m: "", n: "" }; if (S.defEt) k.e = S.defEt; DEFTER.unshift(k); defterYaz(); pencereKapat(); sayfaAc("defk", { i: k.i }); if (a && !k.a) serit("Bağlantı okunamadı, başlık kaydedildi"); }
};
/** Yazılan not bekletilmeden diske iner: uygulama arkaya alınınca kaybolmasın. */
const notYaz = () => { clearTimeout(S.notZ); S.notZ = 0; defterYaz(); };
document.addEventListener("visibilitychange", () => { if (document.hidden && S.notZ) notYaz(); });
const ARAC_SAYFA = { gundem: { ciz: gundemS }, sira: { ciz: siraS }, toplu: { ciz: topluSay }, izle: { ciz: izleS } };
