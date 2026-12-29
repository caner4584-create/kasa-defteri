"use strict";
/* Yer ve ülke arama, kendi gezin, vize listesi, para çevirici, hazırlık listesi, pasaport süresi, gezi bütçesi, geziyi kopyalama.
   uyg.js'ten önce yüklenir; oradaki işlevler yalnız çağrı anında kullanılır.
   Kayıt (hepsi sonradan eklendi, yoksa boş sayılır): K.pasBit "2030-05-01" · gezi {oz: 1 adı elle yazıldı, but: ₺ bütçe, hz: {iş: 1}, hzek: [{a, v}]} · rezervasyon {bit: çıkış günü}. */
const EKSAYFA = {};
/** Gezinin adı: elle yazılan gezide "yer" yalnız hava ve vize için benzer yerdir. */
const geziAd = (g, tam) => { const y = yerBul(g.yer); return g.oz || !y ? g.ad : tam ? yerAd(y) : y.a; };

// ---- arama ----
function araBul(m) {
  const s = sade(m); if (s.length < 2) return []; const l = [];
  for (const y of YERLER) { const a = sade(y.a), u = sade(ULKE_AD[y.u] || ""), p = a === s || a.startsWith(s + " ") ? -1 : a.startsWith(s) ? 0 : a.includes(s) ? 1 : u.startsWith(s) ? 2 : u.includes(s) ? 3 : sade(y.c || "").includes(s) || YURT[y.i] && sade(YURT[y.i][0]).includes(s) ? 4 : 9; if (p < 9) l.push([p, y]); }
  return l.sort((a, b) => a[0] - b[0] || a[1].a.localeCompare(b[1].a, "tr")).map(x => x[1]);
}
const araSonuc = m => { const l = araBul(m), ay = ayS(); return !m.trim() ? '<p class="not">Yer, ülke ya da özellik yaz: Kaş, Gürcistan, kaplıca, müze…</p>' : sade(m).length < 2 ? "" : (l.length ? `<p class="not">${l.length} yer</p>` + l.slice(0, 40).map(y => yerKart({ y, km: uzakY(y), vk: vizeKod(K.pas, y.u) }, ay, "farketmez")).join("") : '<p class="not">Listemde yok. Listede olmayan yer kötü demek değildir; gezini yine de planlayabilirsin.</p>') + `<button class="iki genis" data-a="ozgezi">“${kac(m.trim().slice(0, 30))}” için kendi gezimi ekle</button>`; };
EKSAYFA.ara = { ciz: p => ust("Yer ara") + `<label class="alan"><input id="ara_m" type="search" value="${kac(p.m || "")}" placeholder="Yer ya da ülke" autocomplete="off" maxlength="40" aria-label="Yer ya da ülke ara"></label><div id="ara_s">${araSonuc(p.m || "")}</div>`, acildi: p => { if (!p.m) { const e = $("#ara_m"); if (e) e.focus(); } } };
GIRDI.ara_m = e => { const y = ustSayfa(); y.p.m = e.value; $("#ara_s").innerHTML = araSonuc(e.value); };

// ---- kendi gezin ----
const benzerSec = sec => { const o = {}; YERLER.forEach(y => { (o[y.u] = o[y.u] || []).push(y); }); return `<label class="alan"><span>Havası ve vizesi en çok nereye benzer</span><select id="o_yer">${Object.keys(o).sort((a, b) => (b === "TR") - (a === "TR") || ULKE_AD[a].localeCompare(ULKE_AD[b], "tr")).map(u => `<optgroup label="${kac(ULKE_AD[u])}">${o[u].slice().sort((a, b) => a.a.localeCompare(b.a, "tr")).map(y => `<option value="${y.i}" ${y.i === sec ? "selected" : ""}>${kac(y.a)}</option>`).join("")}</optgroup>`).join("")}</select></label>`; };
const ozPen = ad => { const b = bugunG() + 7 * G; return `<h2>Kendi gezin</h2><form id="ozekle">${alan("o_ad", "Nereye", ad || "", 'maxlength="40" required placeholder="Örneğin köye, dedemlere"')}${benzerSec("")}<div class="ikialan">${alan("g_gidis", "Gidiş", iso(b), 'type="date" required')}${alan("g_donus", "Dönüş", iso(b + 2 * G), 'type="date" required')}</div>${alan("g_kisi", "Kaç kişi", K.sonKisi || 2, 'type="number" min="1" max="20" inputmode="numeric"')}<p class="not">Bavul listesi, hava ve para birimi seçtiğin yere göre hazırlanır.</p><div class="cift"><button type="button" class="iki" data-a="kapat">Vazgeç</button><button class="ana">Geziyi ekle</button></div></form>`; };

// ---- vize listesi ----
const VGRUP = [["Yurt içi ve vizesiz", k => k >= 0], ["Kapıda vize", k => k === -2], ["Önceden elektronik izin", k => k === -3], ["İnternetten e-vize", k => k === -4], ["Vize gerekiyor", k => k === -5], ["Giriş izni verilmiyor", k => k === -6], ["Bilgi yok", k => k < -6]];
EKSAYFA.vize = { ciz: p => {
  const m = sade(p.m || ""), u = ULKELER.filter(x => vizeKod(K.pas, x) !== -1 && (!m || sade(ULKE_AD[x]).includes(m))).map(x => [x, vizeKod(K.pas, x)]).sort((a, b) => ULKE_AD[a[0]].localeCompare(ULKE_AD[b[0]], "tr"));
  return ust("Vize listesi") + `<div class="grp">${secim("s_pas", "Pasaport", "", pasList(), K.pas)}</div><p class="not uyari">Bilgi ${turkMu() ? VERI_T.mfa + " tarihli Dışişleri sayfasından" : VERI_T.vize + " tarihli açık veriden"}; değişmiş olabilir. Bilet almadan resmî siteden bak.</p>` + VGRUP.map(v => { const l = u.filter(x => v[1](x[1])); return l.length ? `<h2 class="bs">${v[0] === "Yurt içi ve vizesiz" ? "Vizesiz" : v[0]} (${l.length})</h2><div class="grp">${l.map(x => { const n = YERLER.filter(y => y.u === x[0]); return satir("ulkeara", "", ULKE_AD[x[0]], (x[1] > 0 ? vizeAd(x[1]) + " · " : "") + n.slice(0, 3).map(y => y.a.split(" (")[0]).join(", "), `data-v="${kac(ULKE_AD[x[0]])}"`); }).join("")}</div>` : ""; }).join("") + `<button class="bag tek" data-a="disari" data-v="${MFA_ADRES}">Dışişleri sayfasını aç</button>`;
} };

// ---- para çevirici ----
const cevKur = kod => { const v = kurTL(kod); return v; }, cevSay = n => !isFinite(n) ? "" : String(Number(n >= 100 ? n.toFixed(2) : n.toPrecision(4))).replace(".", ",");
const cevPen = kod => { const v = cevKur(kod), b = v < .05 ? 1000 : v < 1 ? 100 : 10; return `<h2>Çevirici</h2><div class="ikialan">${alan("cv_y", kod, b, 'inputmode="decimal" maxlength="12"')}${alan("cv_t", "₺", cevSay(b * v), 'inputmode="decimal" maxlength="12"')}</div><table class="cvt">${[1, 5, 10, 20, 50, 100].map(n => `<tr><td class="sayi">${(n * b / 10).toLocaleString("tr-TR")} ${kod}</td><td class="sayi">${tlYaz(n * b / 10 * v)}</td></tr>`).join("")}</table><p class="not">${gunYaz(isoOku(K.kur.g) || K.kur.z, true)} ortalama kuru. Banka ve döviz büfesi farklı uygular.</p><button class="ana genis" data-a="kapat">Kapat</button>`; };
let CVK = ""; const cevDug = kod => kod !== "TRY" && kurTL(kod) != null ? `<button class="bag" data-a="cevir" data-v="${kod}">Çevirici</button>` : "";
GIRDI.cv_y = e => { const n = sayiOku(e.value); $("#cv_t").value = n >= 0 && e.value.trim() ? cevSay(n * kurTL(CVK)) : ""; }; GIRDI.cv_t = e => { const n = sayiOku(e.value); $("#cv_y").value = n >= 0 && e.value.trim() ? cevSay(n / kurTL(CVK)) : ""; };

// ---- hazırlık ----
const KIMLIKLE = ["TR", "KK", "GE", "AZ"];
/** Yapılacaklar: [anahtar, iş, gidişe kaç gün kala, not]. Süreler genel alışkanlıktır, kesin kural değildir. */
function hazirKur(g) {
  const y = yerBul(g.yer), u = y ? y.u : "TR", vk = y ? vizeKod(K.pas, u) : -1, dis = u !== "TR", l = [], tur = t => g.rez.some(r => r.t === t);
  if (dis && !KIMLIKLE.includes(u)) l.push(["pas", "Pasaportların süresine bak", 90, "Çocuğunki dahil. Birçok ülke dönüşten sonra altı ay daha geçerlilik ister."]); else if (dis) l.push(["pas", "Pasaport ya da yeni kimlik kartı hazır mı", 30, "Kimlikle girişin koşulunu konsolosluktan doğrula."]);
  if (vk === -5) l.push(["vize", "Vize başvurusu ve randevusu", 90, "Randevu ve işlem uzun sürebilir, erken başla."]); if (vk === -4) l.push(["vize", "E-vize al", 21, "Yalnız ülkenin resmî sitesinden."]); if (vk === -3) l.push(["vize", "Elektronik izin al", 21, "Yalnız ülkenin resmî sitesinden."]); if (vk === -2) l.push(["vize", "Kapıda vizenin belge ve ücretini öğren", 21, ""]);
  l.push(["bilet", "Yol: bilet ya da araç", 45, tur("ucak") || tur("yol") || tur("arac") ? "Kaydın var" : ""], ["otel", "Kalacak yer", 30, tur("otel") ? "Kaydın var" : ""]);
  if (dis) l.push(["sig", "Seyahat sigortası", 14, "Bazı ülkeler vize için de ister."], ["kart", "Kart ve hat yurt dışına açık mı", 7, "Bankana ve operatörüne sor, ücretini öğren."], ["para", "Biraz yerel para", 5, ""]);
  l.push(["hrt", "Haritayı çevrimdışı indir", 3, ""], ["bel", "Biletleri ve belgeleri uygulamaya ekle", 3, "Kayıtlar bölümünden."]); if (tur("ucak")) l.push(["chk", "İnternetten uçuş kaydını yap", 1, "Açılma saati firmaya göre değişir."]);
  l.push(["ev", "Ev: su, gaz, pencere, çöp, çiçekler", 1, ""], ["ana", "Anahtarı bir yakına bırak", 1, ""]); return l;
}
const hazirSay = g => { const l = hazirKur(g), e = g.hzek || [], h = g.hz || {}; return [l.filter(x => h[x[0]]).length + e.filter(x => x.v).length, l.length + e.length]; };
/** Pasaport dönüşten sonraki altı aydan önce bitiyorsa söz; tarih girilmediyse boş. */
function pasUyari(g) { const y = yerBul(g.yer), t = isoOku(K.pasBit), d = isoOku(g.donus); if (!y || y.u === "TR" || !isFinite(t) || !isFinite(d)) return ""; if (t < d) return "Yazdığın pasaport tarihi dönüşten önce bitiyor."; const a = new Date(d), gn = a.getUTCDate(); a.setUTCMonth(a.getUTCMonth() + 6); if (a.getUTCDate() !== gn) a.setUTCDate(0); return t < a.getTime() ? "Pasaportun dönüşten sonra altı ay dolmadan bitiyor. Birçok ülke altı ay ister, konsolosluğa sor." : ""; }
const hazirKart = g => { const [v, n] = hazirSay(g), u = pasUyari(g), k = kalanG(g), gec = k >= 0 ? hazirKur(g).filter(x => !(g.hz || {})[x[0]] && k <= x[2]).length : 0; return (u && k >= 0 ? `<p class="not uyari">${kac(u)}</p>` : "") + (isoOku(g.donus) < bugunG() ? "" : `<div class="grp">${satir("sayfa", "tamam", "Hazırlık", v + " / " + n + " tamam" + (gec ? ", " + gec + " işin sırası geldi" : ""), `data-v="hazir" data-p='${kac(JSON.stringify({ id: g.id }))}'`)}</div>`); };
EKSAYFA.hazir = { ciz: p => {
  const g = geziBul(p.id); if (!g) return ust("Hazırlık") + bos("bilgi", "Bu gezi silinmiş", ""); const k = kalanG(g), l = hazirKur(g).sort((a, b) => b[2] - a[2]), h = g.hz || {}, [v, n] = hazirSay(g), sat = (a, ad, t, alt, s) => `<div class="bv"><button data-a="${a}" data-v="${s}" role="checkbox" aria-checked="${!!t}" class="${t ? "tm" : ""}"><i>${t ? ik("tamam") : ""}</i><span>${kac(ad)}${alt ? `<small>${kac(alt)}</small>` : ""}</span></button>${a === "hzek" ? `<button class="yu" data-a="hzsil" data-v="${s}" aria-label="${kac(ad)} sil">${ik("kapat")}</button>` : ""}</div>`;
  const sira = l.filter(x => !h[x[0]] && k <= x[2]), son = l.filter(x => !h[x[0]] && k > x[2]), bit = l.filter(x => h[x[0]]), gr = (ad, z, f) => z.length ? `<h2 class="bs">${ad}</h2><div class="grp">${z.map(x => sat("hz", x[1], h[x[0]], [f && f(x), x[3]].filter(Boolean).join(" · "), x[0])).join("")}</div>` : "";
  return ust("Hazırlık") + `<p class="not">${kac(geziAd(g))}, ${kac((gezinti(g).toLocaleLowerCase("tr") + ".").replace("!.", "!"))} ${v} / ${n} tamam.</p>${pasUyari(g) ? `<p class="not uyari">${kac(pasUyari(g))}</p>` : ""}${gr("Şimdi sırası", sira)}${gr("Daha vakti var", son, x => gunYaz(isoOku(g.gidis) - x[2] * G) + " gibi")}<h2 class="bs">Kendi eklediklerin</h2>${(g.hzek || []).length ? `<div class="grp">${g.hzek.map((x, i) => sat("hzek", x.a, x.v, "", i)).join("")}</div>` : ""}<form id="hzyeni" class="ek"><input id="hz_m" placeholder="Yapılacak ekle" maxlength="80" autocomplete="off" aria-label="Yapılacak ekle"><button class="yu" aria-label="Ekle">${ik("arti")}</button></form>${gr("Tamam", bit)}<p class="not">Süreler genel bir hatırlatmadır, kesin kural değildir.</p>`;
} };

// ---- bütçe ----
/** Bütçe satırı: kalan para ve gezinin kalan günlerine düşeni. Kuruş. */
function butceDurum(g) { const b = sayiOku(g.but); if (!(b > 0)) return null; const top = g.har.reduce((a, h) => a + harKurus(h), 0), k = Math.round(b * 100) - top, bg = bugunG(), bas = Math.max(bg, isoOku(g.gidis)), gun = Math.round((isoOku(g.donus) - bas) / G) + 1; return { b: b * 100, top, k, gun: gun > 0 ? gun : 0, gunluk: gun > 0 && k > 0 ? Math.floor(k / gun) : 0 }; }
const butceOzet = g => { const d = butceDurum(g); if (!d) return "Yazarsan kalan parayı ve güne düşeni gösteririm."; return d.k < 0 ? `Bütçeyi <b class="sayi">${kr(-d.k)}</b> aştın.` : `Kalan <b class="sayi">${kr(d.k)}</b>` + (d.gun ? `, ${kalanG(g) > 0 ? "gezide" : "bugün dahil"} ${d.gun} gün: günde ${kr(d.gunluk)}` : ""); };
const butceKutu = g => `<div class="kart">${alan("but", "Bütçen, ₺ (istersen)", g.but || "", 'inputmode="decimal" maxlength="14" data-g="butce"')}<p id="butt">${butceOzet(g)}</p></div>`;
GIRDI.butce = e => { const g = geziP(); if (!g) return; g.but = e.value.slice(0, 14); kaydet(); $("#butt").innerHTML = butceOzet(g); };
/** Güne göre toplamlar, en yeniden eskiye. */
const gunToplam = g => { const o = {}; g.har.forEach(h => { o[h.t] = (o[h.t] || 0) + harKurus(h); }); return Object.keys(o).sort().reverse().map(t => [t, o[t]]); };
const dokumMetin = g => { const t = g.har.reduce((a, h) => a + harKurus(h), 0); return [geziAd(g) + " harcamaları"].concat(gunToplam(g).reverse().map(x => ["", gunYaz(isoOku(x[0])) + ": " + kr(x[1])].concat(g.har.filter(h => h.t === x[0]).map(h => "- " + (h.a || katAd(h.k)) + ": " + tutarYaz(h) + (h.pb === "TRY" ? "" : " (" + kr(harKurus(h)) + ")") + (g.kisi > 1 ? ", " + kisiAd(g, h.od) : ""))).join("\n")), "", "Toplam: " + kr(t)).join("\n"); };

/** Eski ya da bozuk ek alanlar. */
function ekDuzelt(g) { if (!duzNesne(g.hz)) delete g.hz; if (g.hzek && !Array.isArray(g.hzek)) delete g.hzek; if (g.hzek) g.hzek = g.hzek.filter(x => duzNesne(x) && typeof x.a === "string" && x.a); if (g.but != null && typeof g.but !== "string") g.but = String(g.but); g.rez.forEach(r => { if (r.bit && !(isoOku(r.bit) > isoOku(r.tar))) delete r.bit; }); if (g.oz && !(typeof g.ad === "string" && g.ad)) delete g.oz; dosDuzelt(g); }
/** Aynı gezi, yeni tarih: plan, bavul listesi ve kişiler gelir; harcama, rezervasyon, belge ve işaretler gelmez. */
function geziKopya(g, b) { const s = isoOku(g.donus) - isoOku(g.gidis), k = { id: kimlik("g"), yer: g.yer, ad: g.ad, gidis: iso(b), donus: iso(b + s), kisi: g.kisi, kisiler: (g.kisiler || []).slice(), bavul: g.bavul.map(x => { const z = Object.assign({}, x, { v: 0 }); delete z.d; return z; }), plan: g.plan.map(l => (l || []).map(x => Object.assign({}, x))), mas: Object.assign({}, g.mas), pb: g.pb, not: g.not || "" }; if (g.oz) k.oz = 1; if (g.but) k.but = g.but; if (g.hzek) k.hzek = g.hzek.map(x => ({ a: x.a, v: 0 })); if (g.kb) k.kb = g.kb.map(x => { const o = Object.assign({}, x); delete o.d; return o; }); if (g.fik) k.fik = g.fik.map(x => ({ a: x.a })); return k; }
const kapatAc = g => { K.gezi.push(g); kaydet(); hatirYaz(); pencereKapat(); S.yol = []; sekmeAc("gezi"); S.yol = []; sayfaAc("gezi", { id: g.id }); };
Object.assign(EYLEM, {
  ozgezi: () => { const e = $("#ara_m"); pencere("oz", ozPen(e ? e.value.trim().slice(0, 40) : "")); }, ulkeara: d => sayfaAc("ara", { m: d.v }),
  cevir: d => { CVK = d.v; if (kurTL(CVK) != null) pencere("cev", cevPen(CVK)); },
  hz: d => { const g = geziP(); if (!duzNesne(g.hz)) g.hz = {}; if (g.hz[d.v]) delete g.hz[d.v]; else g.hz[d.v] = 1; kaydet(); ciz(); }, hzek: d => { const x = (geziP().hzek || [])[Number(d.v)]; if (x) { x.v = x.v ? 0 : 1; kaydet(); ciz(); } },
  hzsil: d => { const g = geziP(), i = Number(d.v), x = g.hzek && g.hzek.splice(i, 1)[0]; if (!x) return; kaydet(); ciz(); serit("Silindi", "Geri al", () => { g.hzek.splice(i, 0, x); kaydet(); ciz(); }); },
  gezikop: () => { const g = geziP(); if (!g) return; const b = Math.max(bugunG() + 7 * G, isoOku(g.donus) + 7 * G); pencere("kop", `<h2>Geziyi kopyala</h2><form id="kopyala" data-i="${g.id}">${alan("kp_b", "Yeni gidiş günü", iso(b), 'type="date" required')}<p class="not">Plan, bavul listesi, kişiler ve notlar gelir. Harcama, rezervasyon ve belgeler gelmez.</p><div class="cift"><button type="button" class="iki" data-a="kapat">Vazgeç</button><button class="ana">Kopyala</button></div></form>`); },
  dokumpay: () => yerel("paylas", dokumMetin(geziP()))
});
Object.assign(GONDER, {
  ozekle: () => { const a = tarihOku(), y = yerBul(deger("o_yer")), ad = deger("o_ad").trim().slice(0, 40); if (!a || !y) return; if (!ad) { serit("Nereye gideceğini yaz"); return; } const g = { id: kimlik("g"), yer: y.i, ad, oz: 1, gidis: iso(a.b), donus: iso(a.s), kisi: a.k, bavul: bavulHerkes(y, new Date(a.b).getUTCMonth(), Math.round((a.s - a.b) / G), vizeKod(K.pas, y.u), K.cocuk, a.k), mas: {}, pb: KUR_KOD[y.u], not: "" }; geziDuzelt(g); K.sonKisi = a.k; kapatAc(g); },
  hzyeni: () => { const g = geziP(), m = deger("hz_m").trim().slice(0, 80); if (!g || !m) return; if (!Array.isArray(g.hzek)) g.hzek = []; g.hzek.push({ a: m, v: 0 }); kaydet(); $("#hz_m").value = ""; ciz(); },
  kopyala: f => { const g = geziBul(f.dataset.i), b = isoOku(deger("kp_b")); if (!g || !isFinite(b)) { serit("Günü seç"); return; } const k = geziKopya(g, b); geziDuzelt(k); kapatAc(k); serit("Kopyalandı"); }
});
DEGIS.s_pasbit = e => { const v = e.value; if (v && !isFinite(isoOku(v))) return; K.pasBit = v; kaydet(); };
