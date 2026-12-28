"use strict";
/* Alet çantası — ikinci çekmece: metal bulucu, kronometre, usta hesabı, kura. ALET (aletler.js) nesnesine eklenir. */

// ---- metal bulucu: yerin manyetik alanı ~25–65 µT; demir yaklaşınca değer oynar ------------------------------------------
const ortanca = l => { const s = l.slice().sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const METAL_YAZI = [[4, "Metal yok"], [12, "Zayıf iz"], [35, "Metal var"], [100, "Güçlü, tam üstünde olabilirsin"], [1e9, "Çok güçlü"]];
ALET.metal = { ad: "Metal bulucu",
  ciz: () => VAR.pusula ? `${ust("Metal bulucu", yuv("metses", K.ayar.metSes === false ? "sessiz" : "sesli", "Ses", `aria-pressed="${K.ayar.metSes !== false}"`))}<div class="kart"><div class="dev" id="t_met">–</div><div class="gosterge" id="t_mgos"><i></i></div><div class="altyz" id="t_meta" role="status">Telefonu metalden uzak tut, ayarlanıyor</div></div>
    <div class="kart"><canvas id="t_mgrf" style="width:100%;height:110px;display:block" aria-hidden="true"></canvas></div><button class="iki genis" data-a="metsifir">Burayı sıfır say</button>
    <p class="not">Telefonun üst kenarını duvara yakın, yavaşça gezdir. Yalnız demir ve çelik bulur: vida, çivi, profil, demir boru. Bakır kablo, plastik boru ve alüminyum görünmez. Delmeden önce tek başına buna güvenme.</p>` : ust("Metal bulucu") + algiYok("Telefonun manyetik algılayıcısı yok."),
  acildi() { AL = { b: [], l: [], son: 0 }; if (!VAR.pusula) return; yerel("algi", "manyetik"); yerel("ekranAcik", true); algiNobet("#t_meta"); }, kapandi() { clearTimeout(AL.nobet); yerel("algi", ""); yerel("ekranAcik", false); },
  algi(ne, g) {
    if (ne !== "manyetik" || !$("#t_met")) return; if (AL.taban == null) { AL.b.push(g); if (AL.b.length < 12) return; AL.taban = ortanca(AL.b); AL.s = 0; }
    AL.g = g; const f = Math.abs(g - AL.taban); AL.s += (f - AL.s) * .5; const v = AL.s; AL.l.push(v); if (AL.l.length > 160) AL.l.shift();
    $("#t_met").innerHTML = Math.round(v) + "<small>µT fark</small>"; const o = $("#t_mgos"); o.className = "gosterge" + (v > 35 ? " cok" : v > 12 ? " orta" : ""); o.firstChild.style.width = Math.min(100, Math.sqrt(v / 150) * 100) + "%"; $("#t_meta").textContent = METAL_YAZI.find(x => v < x[0])[1];
    const z = Date.now(), ara = v < 6 ? 0 : Math.max(90, 700 - Math.sqrt(v) * 60); if (ara && z - AL.son > ara) { AL.son = z; if (K.ayar.metSes !== false) bip(500 + Math.min(1400, v * 14), .05); if (v > 35) yerel("titre", 20); }
    const { c, w, h } = tuval($("#t_mgrf")), en = Math.max(40, ...AL.l); c.strokeStyle = renkO("--ana"); c.lineWidth = 2; c.beginPath(); AL.l.forEach((x, i) => { const px = w - (AL.l.length - 1 - i) * w / 159, py = h - 3 - x / en * (h - 8); if (i) c.lineTo(px, py); else c.moveTo(px, py); }); c.stroke();
  } };

// ---- kronometre: ekrandan çıkınca da sürer (başlangıç anı saklanır) ----------------------------------------------------------
const kroGecen = () => K.kro.b + (K.kro.a ? Date.now() - K.kro.a : 0);
function kroYazi(ms) { const s = Math.floor(ms / 1000), i = n => String(n).padStart(2, "0"); return (s >= 3600 ? Math.floor(s / 3600) + ":" : "") + i(Math.floor(s / 60) % 60) + ":" + i(s % 60) + "," + i(Math.floor(ms / 10) % 100); }
ALET.krono = { ad: "Kronometre",
  ciz: () => { const t = K.kro.t, f = t.map((x, i) => x - (i ? t[i - 1] : 0)), en = Math.min(...f), cok = Math.max(...f);
    return `${ust("Kronometre", t.length || K.kro.a || kroGecen() ? yuv("kropaylas", "paylas", "Süreyi ve turları paylaş") : "")}<div class="dev kro ${kroGecen() >= 3600000 ? "uzun" : ""}" id="t_kro" role="timer">${kroYazi(kroGecen())}</div><div class="tus"><button class="iki" data-a="${K.kro.a ? "krotur" : "krosifir"}" ${K.kro.a || kroGecen() ? "" : "disabled"}>${K.kro.a ? "Tur" : "Sıfırla"}</button><button class="ana" data-a="krobas">${K.kro.a ? "Durdur" : kroGecen() ? "Sürdür" : "Başlat"}</button></div>
    ${t.length ? `<div class="grp">${t.map((x, i) => `<div class="brm"><span>${i + 1}. tur${t.length > 2 ? f[i] === en ? " · en hızlı" : f[i] === cok ? " · en yavaş" : "" : ""}</span><small>${kroYazi(x)}</small><b>${kroYazi(f[i])}</b></div>`).reverse().join("")}</div>` : '<p class="not">Uygulamadan çıksan da saymayı sürdürür.</p>'}`; },
  acildi() { AL = {}; this.say(); if (K.kro.a) yerel("ekranAcik", true); }, yenilendi() { this.say(); }, kapandi() { clearTimeout(AL.z); yerel("ekranAcik", false); },
  say() { clearTimeout(AL.z); const e = $("#t_kro"); if (!e) return; const g = kroGecen(); e.textContent = kroYazi(g); if (g >= 3600000 && !e.classList.contains("uzun")) e.classList.add("uzun"); if (K.kro.a) AL.z = setTimeout(() => ALET.krono.say(), 47); } };

// ---- usta hesabı ------------------------------------------------------------------------------------------------------------------
const USTA = {
  fayans: { ad: "Fayans, parke", al: [["en", "Yerin eni (m)"], ["boy", "Yerin boyu (m)"], ["fe", "Karonun eni (cm)"], ["fb", "Karonun boyu (cm)"], ["fire", "Fire (%)"], ["kutu", "Bir kutu kaç m²"], ["f", "m² fiyatı (₺, istersen)"]],
    h(v) { const a = v.en * v.boy; if (!(a > 0)) return null; const g = a * (1 + (v.fire || 0) / 100), r = [["Yer", sayi(a, 2) + " m²"], ["Fireyle", sayi(g, 2) + " m²"]]; if (v.fe > 0 && v.fb > 0) r.push(["Karo", sayi(Math.ceil(g / (v.fe * v.fb / 1e4) - 1e-9), 0) + " tane"]); let al = g, bas = sayi(g, 2) + " m²"; if (v.kutu > 0) { const k = Math.ceil(g / v.kutu - 1e-9); al = k * v.kutu; bas = sayi(k, 0) + " kutu"; r.push(["Alacağın", sayi(al, 2) + " m²"]); } if (v.f > 0) r.push(["Tutarı", para(al * v.f)]); return { bas, r }; } },
  boya: { ad: "Duvar boyası", al: [["en", "Odanın eni (m)"], ["boy", "Odanın boyu (m)"], ["yuk", "Tavan yüksekliği (m)"], ["bos", "Kapı ve pencereler (m²)"], ["kat", "Kaç kat"], ["ver", "1 litre kaç m² boyar"], ["kova", "Kova kaç litre"]], sec: ["tavan", "Tavanı da boya"],
    h(v) { if (!(v.en > 0 && v.boy > 0 && v.yuk > 0)) return null; const d = Math.max(0, 2 * (v.en + v.boy) * v.yuk - (v.bos || 0)), a = d + (v.tavan ? v.en * v.boy : 0), l = a * (v.kat || 1) / (v.ver || 10), r = [["Duvarlar", sayi(d, 1) + " m²"]]; if (v.tavan) r.push(["Tavan", sayi(v.en * v.boy, 1) + " m²"]); r.push(["Boya", sayi(l, 1) + " litre"]); if (v.kova > 0) r.push(["Kova", sayi(Math.ceil(l / v.kova - 1e-9), 0) + " tane"]); return { bas: sayi(l, 1) + " litre", r }; } },
  kagit: { ad: "Duvar kâğıdı", al: [["en", "Odanın eni (m)"], ["boy", "Odanın boyu (m)"], ["yuk", "Tavan yüksekliği (m)"], ["re", "Rulonun eni (cm)"], ["rb", "Rulonun boyu (m)"], ["des", "Desen tekrarı (cm, düzse 0)"]],
    h(v) { if (!(v.en > 0 && v.boy > 0 && v.yuk > 0 && v.re > 0 && v.rb > 0)) return null; const cev = 2 * (v.en + v.boy), t = (v.des || 0) / 100, s = t ? Math.ceil((v.yuk + .05) / t - 1e-9) * t : v.yuk + .05, n = Math.floor(v.rb / s + 1e-9); if (!n) return { hata: "Rulo bir şeride yetmiyor" }; const k = Math.ceil(cev / (v.re / 100) - 1e-9), r = Math.ceil(k / n); return { bas: r + " rulo", r: [["Şerit", k + " tane"], ["Bir rulodan", n + " şerit"], ["Şerit boyu, payıyla", sayi(s, 2) + " m"]] }; } },
  beton: { ad: "Şap, beton", al: [["en", "En (m)"], ["boy", "Boy (m)"], ["kal", "Kalınlık (cm)"], ["tor", "Torba kaç kg"], ["yog", "1 m³ kaç kg torba malzemesi ister"]],
    h(v) { const h = v.en * v.boy * v.kal / 100; if (!(h > 0)) return null; const r = [["Hacim", sayi(h, 3) + " m³"]]; if (v.tor > 0 && v.yog > 0) r.push(["Malzeme", sayi(h * v.yog, 0) + " kg"]); return { bas: v.tor > 0 && v.yog > 0 ? sayi(Math.ceil(h * v.yog / v.tor - 1e-9), 0) + " torba" : sayi(h, 2) + " m³", r }; } }
};
const USTA_ILK = { fayans: { fire: "10", fe: "60", fb: "60" }, boya: { kat: "2", ver: "10", yuk: "2,7", kova: "15" }, kagit: { yuk: "2,7", re: "53", rb: "10", des: "0" }, beton: { tor: "25", yog: "2000" } };
const ustaV = t => Object.assign({}, USTA_ILK[t], K.usta[t]);
function ustaSonuc() { const t = K.usta.s, v = ustaV(t), n = { tavan: !!v.tavan }; for (const a of USTA[t].al) n[a[0]] = sayiOku(v[a[0]]) || 0; const s = USTA[t].h(n); S.usta = s && !s.hata ? s : null; return !s ? '<p class="not">Ölçüleri yazınca sonuç burada çıkar.</p>' : s.hata ? `<p class="not uyari">${kac(s.hata)}</p>` : `<div class="kart"><div class="dev" style="font-size:2.6rem">${s.bas}</div>${s.r.map(x => `<div class="brm"><span>${x[0]}</span><b>${x[1]}</b></div>`).join("")}</div><button class="iki genis" data-a="ustapaylas">${ik("paylas")}Paylaş</button>`; }
ALET.usta = { ad: "Usta hesabı", ciz: () => { const t = USTA[K.usta.s], v = ustaV(K.usta.s); return `${ust("Usta hesabı")}${cipler("ustatur", Object.keys(USTA).map(k => [k, USTA[k].ad]), K.usta.s, true)}<div class="ikili">${t.al.map(a => `<label class="alan"><span>${a[1]}</span><input id="us_${a[0]}" data-g="usta" data-k="${a[0]}" value="${kac(v[a[0]] || "")}" inputmode="decimal" autocomplete="off"></label>`).join("")}</div>${t.sec ? `<div class="grp">${anahtar("f_tavan", t.sec[1], "", v.tavan)}</div>` : ""}<div id="t_usta">${ustaSonuc()}</div>`; } };

// ---- kura ------------------------------------------------------------------------------------------------------------------------------
/** 0..n-1 arası eşit olasılıklı sayı. */
function rast(n) { const s = Math.floor(4294967296 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= s); return a[0] % n; }
function karistir(l) { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = rast(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; }
const kuraAd = () => K.kura.ad.split(/[\n,;]+/).map(x => x.trim()).filter(Boolean);
const ZARN = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const zarCiz = n => `<div class="zar" role="img" aria-label="${n}">${Array.from({ length: 9 }, (_, i) => `<i class="${ZARN[n].includes(i) ? "d" : ""}"></i>`).join("")}</div>`;
ALET.kura = { ad: "Kura", ciz: () => { const t = K.kura.t, s = S.kura; const son = !s ? "" : s.t !== t ? "" : t === "zar" ? `<div class="zarlar">${s.v.map(zarCiz).join("")}</div><div class="altyz" role="status">Toplam ${s.v.reduce((a, x) => a + x, 0)}</div>` : t === "ad" ? `<div class="kart" role="status">${s.v.map((x, i) => `<div class="kurs">${s.v.length > 1 ? `<small>${s.takim ? i + 1 + ". takım" : i + 1 + "."}</small>` : ""}<b>${kac(x)}</b></div>`).join("")}</div>` : `<div class="kart"><div class="dev" role="status">${s.v[0]}</div></div>`;
    return `${ust("Kura")}${bolme("kuratur", [["ad", "İsim"], ["sayi", "Sayı"], ["zar", "Zar"], ["para", "Yazı tura"]], t)}${son}
    ${t === "ad" ? `<label class="alan"><span>İsimler (her satıra bir tane)</span><textarea id="f_kad" style="min-height:140px">${kac(K.kura.ad)}</textarea></label><div class="ikialan"><label class="alan"><span>Kaç kişi çekilsin</span><input id="f_kn" inputmode="numeric" value="${kac(K.kura.n)}"></label><label class="alan"><span>ya da kaç takım</span><input id="f_kt" inputmode="numeric" value="${kac(K.kura.tk)}"></label></div>` : t === "sayi" ? `<div class="ikialan"><label class="alan"><span>En az</span><input id="f_ka" inputmode="numeric" value="${kac(K.kura.a)}"></label><label class="alan"><span>En çok</span><input id="f_kb" inputmode="numeric" value="${kac(K.kura.b)}"></label></div>` : t === "zar" ? bolme("kurazar", [[1, "1 zar"], [2, "2 zar"], [3, "3 zar"]], K.kura.z) : ""}
    <button class="ana genis" data-a="kuracek">${{ ad: "Çek", sayi: "Sayı tut", zar: "At", para: "Havaya at" }[t]}</button>${s && s.t === t ? '<button class="bag tek" data-a="kurapaylas">Sonucu paylaş</button>' : ""}`; } };

const EK_EYLEM = {
  metses: () => { K.ayar.metSes = K.ayar.metSes === false; kaydet(); ciz(); }, metsifir: () => { if (AL.g != null) { AL.taban = AL.g; AL.s = 0; AL.l = []; serit("Buraya göre ölçülüyor"); } },
  krobas: () => { const k = K.kro; if (k.a) { k.b += Date.now() - k.a; k.a = 0; } else k.a = Date.now(); yerel("titre", 30); yerel("ekranAcik", !!k.a); kaydet(); ciz(); }, krotur: () => { K.kro.t.push(kroGecen()); yerel("titre", 20); kaydet(); ciz(); }, krosifir: () => { const e = K.kro; K.kro = { a: 0, b: 0, t: [] }; kaydet(); ciz(); if (e.t.length) serit("Sıfırlandı", "Geri al", () => { K.kro = e; kaydet(); ciz(); }); },
  kropaylas: () => yerel("paylas", "Kronometre: " + kroYazi(kroGecen()) + "\n" + K.kro.t.map((x, i) => `${i + 1}. tur ${kroYazi(x - (i ? K.kro.t[i - 1] : 0))} (toplam ${kroYazi(x)})`).join("\n")),
  ustatur: d => { K.usta.s = d.v; kaydet(); ciz(); }, ustapaylas: () => { if (S.usta) yerel("paylas", USTA[K.usta.s].ad + ": " + S.usta.bas + "\n" + S.usta.r.map(x => x[0] + ": " + x[1]).join("\n")); },
  kuratur: d => { K.kura.t = d.v; kaydet(); ciz(); }, kurazar: d => { K.kura.z = Number(d.v); kaydet(); ciz(); },
  kuracek: () => {
    const k = K.kura; let v, takim = false;
    if (k.t === "ad") { const l = kuraAd(); if (l.length < 2) { serit("En az iki isim yaz"); return; } const tk = Math.floor(sayiOku(k.tk) || 0), h = karistir(l); if (tk > 1) { if (tk > l.length) { serit("Takım sayısı isimden çok"); return; } takim = true; v = Array.from({ length: tk }, (_, i) => h.filter((x, j) => j % tk === i).join(", ")); } else v = h.slice(0, Math.max(1, Math.min(l.length, Math.floor(sayiOku(k.n) || 1)))); }
    else if (k.t === "sayi") { const a = sayiOku(k.a), b = sayiOku(k.b); if (a == null || b == null || a % 1 || b % 1 || b <= a || b - a > 1e9) { serit("İki tam sayı yaz; ikincisi büyük olsun"); return; } v = [sayi(a + rast(b - a + 1), 0)]; }
    else if (k.t === "zar") v = Array.from({ length: k.z }, () => 1 + rast(6)); else v = [rast(2) ? "Yazı" : "Tura"];
    S.kura = { t: k.t, v, takim }; yerel("titre", 40); if (document.activeElement) document.activeElement.blur(); ciz(); $("#ekran").scrollTop = 0;
  },
  kurapaylas: () => { const s = S.kura; if (s) yerel("paylas", "Kura sonucu (" + tarihYaz(Date.now()) + " " + saatYaz(Date.now()) + ")\n" + s.v.map((x, i) => s.takim ? `${i + 1}. takım: ${x}` : s.v.length > 1 && s.t === "ad" ? `${i + 1}. ${x}` : x).join("\n")); },
  oksil: () => { const e = K.okunan; K.okunan = []; kaydet(); ciz(); serit("Temizlendi", "Geri al", () => { K.okunan = e; kaydet(); ciz(); }); }, okgec: d => { const x = K.okunan[d.i]; if (x) okunduPenceresi(x.m, x.f); }, oktek: d => { const e = K.okunan.slice(); K.okunan.splice(Number(d.i), 1); kaydet(); ciz(); serit("Silindi", "Geri al", () => { K.okunan = e; kaydet(); ciz(); }); }, okupaylas: d => yerel("paylas", d.v)
};
const EK_GIRDI = { usta: x => { const t = K.usta.s; K.usta[t] = Object.assign({}, K.usta[t], { [x.dataset.k]: x.value }); kaydet(); $("#t_usta").innerHTML = ustaSonuc(); }, f_kad: x => { K.kura.ad = x.value; kaydet(); }, f_kn: x => { K.kura.n = x.value; kaydet(); }, f_kt: x => { K.kura.tk = x.value; kaydet(); }, f_ka: x => { K.kura.a = x.value; kaydet(); }, f_kb: x => { K.kura.b = x.value; kaydet(); } };
const EK_DEGIS = { f_tavan: x => { K.usta.boya = Object.assign({}, K.usta.boya, { tavan: x.checked }); kaydet(); $("#t_usta").innerHTML = ustaSonuc(); } };
