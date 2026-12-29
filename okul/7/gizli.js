"use strict";
/* Gizli Mesaj Atölyesi: harf kaydırma, sembol alfabesi, Mors, ızgara. Mesaj hiçbir yere gönderilmez ve saklanmaz; çocuk kâğıda geçirir.
   Bütün şifreler 29 harfli Türk alfabesiyle çalışır (I/ı ve İ/i ayrı harftir). Kayıt: K.bilgi.gizli {görev no: yıldız, isik: 0 ise yanıp sönme kapalı, g}. */
KESIFLER.push({ id: "gizli", grup: "atolye", ad: "Gizli Mesaj Atölyesi", alt: "Şifrele, çöz, kâğıda geçir", renk: "#D3DBF7", resim: `<rect x="12" y="28" width="76" height="50" rx="6" fill="#fff" ${cizg}/><path d="M12 32l38 28 38-28" fill="none" ${cizg}/><circle cx="50" cy="62" r="13" fill="#E8503A" ${cizg}/><circle cx="50" cy="59" r="4" fill="#FFC83D" ${cizg}/><path d="M50 62v8" ${cizg}/>` });
const GALF = "abcçdefgğhıijklmnoöprsştuüvyz", GMORS = { a: ".-", b: "-...", c: "-.-.", "ç": "-.-..", d: "-..", e: ".", f: "..-.", g: "--.", "ğ": "--.-.", h: "....", "ı": "..", i: ".-..-", j: ".---", k: "-.-", l: ".-..", m: "--", n: "-.", o: "---", "ö": "---.", p: ".--.", r: ".-.", s: "...", "ş": ".--..", t: "-", u: "..-", "ü": "..--", v: "...-", y: "-.--", z: "--.." };
const GRAKAM = ["-----", ".----", "..---", "...--", "....-", ".....", "-....", "--...", "---..", "----."], GTERS = {}; for (const h in GMORS) GTERS[GMORS[h]] = h; GRAKAM.forEach((k, i) => { GTERS[k] = String(i); });
/** Küçük harfe çevirir, şapkaları kaldırır, boşlukları teke indirir. */
const gzSade = m => String(m || "").replace(/İ/g, "i").replace(/I/g, "ı").toLocaleLowerCase("tr").replace(/[âîû]/g, c => ({ "â": "a", "î": "i", "û": "u" })[c]).replace(/\s+/g, " ").trim(), gzBuyuk = m => String(m).replace(/i/g, "İ").replace(/ı/g, "I").toLocaleUpperCase("tr");
const gzKaydir = (m, a) => Array.from(gzSade(m)).map(c => { const i = GALF.indexOf(c); return i < 0 ? c : GALF[((i + a) % 29 + 29) % 29]; }).join("");
/** Kelimeler " / ", harfler boşlukla ayrılır. Karşılığı olmayan işaret atlanır. */
const gzMors = m => gzSade(m).split(" ").map(w => Array.from(w).map(c => GMORS[c] || GRAKAM[c] || "").filter(Boolean).join(" ")).filter(Boolean).join(" / ");
const gzMorsCoz = m => String(m || "").replace(/[·•*]/g, ".").replace(/[–—_−]/g, "-").replace(/…/g, "...").split("/").map(w => w.trim().split(/\s+/).filter(Boolean).map(k => GTERS[k] || "?").join("")).filter(Boolean).join(" ");
/** Izgara: 5 satır 6 sütun; önce satır, sonra sütun. a = 11, z = 55. */
const gzIzgara = m => gzSade(m).split(" ").map(w => Array.from(w).map(c => { const i = GALF.indexOf(c); return i < 0 ? /[0-9]/.test(c) ? c : "" : String(Math.floor(i / 6) + 1) + (i % 6 + 1); }).filter(Boolean).join(" ")).filter(Boolean).join(" / ");
const gzIzgaraCoz = m => String(m || "").split("/").map(w => w.trim().split(/\s+/).filter(Boolean).map(k => { if (/^\d$/.test(k)) return k; const q = /^([1-5])([1-6])$/.exec(k), h = q && GALF[(q[1] - 1) * 6 + Number(q[2]) - 1]; return h || "?"; }).join("")).filter(Boolean).join(" ");
const GTUR = [["kaydir", "Harf kaydırma"], ["sembol", "Semboller"], ["mors", "Mors"], ["izgara", "Izgara"]];
const gzSifre = (tur, m, a) => tur === "kaydir" ? gzKaydir(m, a) : tur === "mors" ? gzMors(m) : tur === "izgara" ? gzIzgara(m) : gzSade(m).replace(/[^abcçdefgğhıijklmnoöprsştuüvyz0-9 ]/g, "");
const gzCoz = (tur, m, a) => tur === "kaydir" ? gzKaydir(m, -a) : tur === "mors" ? gzMorsCoz(m) : tur === "izgara" ? gzIzgaraCoz(m) : gzSade(m);
/** Kendi sembol alfabemiz: 9 köşe şekli × (boş, noktalı, halkalı) + iki uç işareti */
function gzSembol(i) {
  const u = i > 26 ? i === 27 ? "M6 8l14 24L34 8" : "M6 32L20 8l14 24" : (() => { const c = i % 3, r = Math.floor(i % 9 / 3); return (c < 2 ? "M33 7v26" : "") + (c > 0 ? "M7 7v26" : "") + (r < 2 ? "M7 33h26" : "") + (r > 0 ? "M7 7h26" : ""); })(), k = Math.floor(i / 9);
  return `<svg class="gzs" viewBox="0 0 40 40" aria-hidden="true"><path d="${u}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${k === 1 ? '<circle cx="20" cy="20" r="4.500" fill="currentColor"/>' : k === 2 ? '<circle cx="20" cy="20" r="5.500" fill="none" stroke="currentColor" stroke-width="3"/>' : ""}</svg>`;
}
const GOREV = [
  ["kaydir", "kedi", "Her harf bir ileri gitmiş. Bir geri say.", 1], ["izgara", "top", "İlk rakam satır, ikinci rakam sütun."], ["sembol", "elma", "Tablodan aynı şekli bul."], ["mors", "ses", "Üç kısa, S harfidir."], ["kaydir", "okul", "Bir geri say.", 1], ["izgara", "balık", "Suda yaşar."],
  ["sembol", "güneş", "Gündüz gökte."], ["mors", "kar", "Kışın yağar."], ["kaydir", "uçurtma", "Rüzgârı sever.", 3], ["izgara", "çilek", "Kırmızı bir meyve."], ["sembol", "yıldız", "Gece parlar."], ["mors", "deniz", "Dalgası olur."],
  ["kaydir", "mavi balon", "İki kelime: bir renk, bir oyuncak.", 5], ["izgara", "kış geldi", "Bir mevsimi haber veriyor."], ["sembol", "kitap oku", "Güzel bir öğüt."], ["mors", "iyi gece", "Uyumadan önce söylenene benzer."], ["kaydir", "hazine bahçede", "Bir şeyin yerini söylüyor.", 7], ["izgara", "dolabın altına bak", "Nereye bakacağını söylüyor."],
  ["sembol", "şifreyi çözdün", "Seni kutluyor."], ["mors", "saat üçte", "Bir buluşma vakti."], ["kaydir", "sen bir kahramansın", "Anahtar gizli! 1’den başlayıp dene. 3 ile 5 arasında.", 4, 1], ["izgara", "gizli kapı nerede", "Bir soru soruyor."], ["kaydir", "dostluk her yerde", "Anahtar gizli! 8 ile 10 arasında.", 9, 1], ["mors", "öğrenmek güzel", "Bunu sen de biliyorsun."]
].map(x => ({ tur: x[0], s: x[1], ip: x[2], a: x[3] || 0, gizli: x[4] || 0 }));
const GTURAD = { kaydir: "Harf kaydırma", sembol: "Semboller", mors: "Mors", izgara: "Izgara" };

// ---- parçalar ----
/** Şifreli metnin görünüşü. isaret: sıradaki parça (kâğıda geçirirken) */
function gzGoster(tur, c, isaret) {
  let n = 0; const p = (h, ek) => `<span class="${n++ === isaret ? "simdi" : ""} ${ek || ""}">${h}</span>`;
  if (tur === "sembol") return c.split(" ").map(w => `<span class="gzk">${Array.from(w).map(h => { const i = GALF.indexOf(h); return p(i < 0 ? kac(h) : gzSembol(i)); }).join("")}</span>`).join("");
  if (tur === "kaydir") return c.split(" ").map(w => `<span class="gzk">${Array.from(w).map(h => p(kac(gzBuyuk(h)))).join("")}</span>`).join("");
  return c.split(" / ").map(w => `<span class="gzk ${tur === "mors" ? "gzm" : ""}">${w.split(" ").filter(Boolean).map(h => p(tur === "mors" ? h.replace(/\./g, "●").replace(/-/g, "▬") : kac(h), "ayr")).join("")}</span>`).join("");
}
const gzSay = (tur, c) => tur === "sembol" || tur === "kaydir" ? c.replace(/ /g, "").length : c.split(/ \/ | /).filter(Boolean).length;
/** Kural tablosu; kaydırmada gizli harf → gerçek harf */
function gzKural(tur, a) {
  if (tur === "izgara") return `<table class="tablo gzt"><tr><th></th>${[1, 2, 3, 4, 5, 6].map(i => `<th>${i}</th>`).join("")}</tr>${[0, 1, 2, 3, 4].map(r => `<tr><th>${r + 1}</th>${[0, 1, 2, 3, 4, 5].map(k => `<td>${gzBuyuk(GALF[r * 6 + k] || "–")}</td>`).join("")}</tr>`).join("")}</table>`;
  return `<div class="gzkr ${tur}">${Array.from(GALF).map((h, i) => `<span>${tur === "sembol" ? gzSembol(i) : tur === "mors" ? `<i>${GMORS[h].replace(/\./g, "●").replace(/-/g, "▬")}</i>` : `<i>${gzBuyuk(h)}</i>→`}<b>${gzBuyuk(tur === "kaydir" ? gzKaydir(h, -a) : h)}</b></span>`).join("")}</div>`;
}
const gzAnahtar = (a, et) => `<div class="gza"><button class="od" data-a="${et}" data-v="-1" aria-label="Azalt">−</button><span>Anahtar: <b>${a}</b></span><button class="od" data-a="${et}" data-v="1" aria-label="Artır">+</button></div>`;
// ---- Mors: ses ve ışık ----
/** Bir birim 250 ms: en hızlı hâlde saniyede 2 yanma (ışık duyarlılığı sınırı olan 3'ün altında). */
const GBIRIM = 250;
/** Mors yazısı → [{t: başlama birimi, n: süre birimi, k: harf sırası}], son: toplam birim */
function gzZaman(c) { const l = []; let t = 0, k = 0; c.split(" / ").forEach((w, wi) => { if (wi) t += 4; w.split(" ").filter(Boolean).forEach(h => { Array.from(h).forEach(x => { const n = x === "-" ? 3 : 1; l.push({ t, n, k }); t += n + 1; }); t += 2; k++; }); }); return { l, son: t }; }
const gzIsikVar = () => nesB("gizli").isik !== 0;
function gzCal(c) {
  mzSus(); const s = mzAc(), z = gzZaman(c), t0 = s ? s.currentTime + .35 : 0; if (!z.l.length) { serit("Önce mesajını yaz"); return; } S.gzcal = 1; const d = $("#gzcald"); if (d) d.textContent = "Durdur";
  z.l.forEach(x => { const bas = x.t * GBIRIM / 1000, sn = x.n * GBIRIM / 1000; if (s) { const o = s.createOscillator(), g = s.createGain(); o.frequency.value = 620; g.gain.setValueAtTime(0, t0 + bas); g.gain.linearRampToValueAtTime(.4, t0 + bas + .012); g.gain.setValueAtTime(.4, t0 + bas + sn - .015); g.gain.linearRampToValueAtTime(0, t0 + bas + sn); o.connect(g); g.connect(MZ.ana); o.start(t0 + bas); o.stop(t0 + bas + sn + .02); }
    mzSonra(() => { const i = $("#gzisik"); if (i && gzIsikVar()) i.classList.add("yan"); $$(".gzm .ayr").forEach((e, n) => e.classList.toggle("simdi", n === x.k)); }, 350 + bas * 1000); mzSonra(() => { const i = $("#gzisik"); if (i) i.classList.remove("yan"); }, 350 + (bas + sn) * 1000); });
  mzSonra(gzDur, 700 + z.son * GBIRIM);
}
function gzDur() { mzSus(); S.gzcal = 0; const d = $("#gzcald"), i = $("#gzisik"); if (d) d.textContent = "Çal ve yak"; if (i) i.classList.remove("yan"); $$(".gzm .simdi").forEach(e => e.classList.remove("simdi")); }
const gzMorsKutu = () => `<div id="gzisik" class="gzi" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="17" r="11" fill="currentColor" stroke="#1D2540" stroke-width="2.500"/><path d="M15 29h10M16 33h8" stroke="#1D2540" stroke-width="2.500" stroke-linecap="round"/></svg></div><div class="cift"><button class="ana" data-a="gzcal" id="gzcald">Çal ve yak</button><button class="iki" data-a="gzisikd">${gzIsikVar() ? "Işığı kapat" : "Işığı aç"}</button></div>`;

// ---- sayfalar ----
const gzB = () => S.gz || (S.gz = { tur: "kaydir", mod: "yaz", a: 3, m: "", kural: 0 });
SAYFA.gizli = { ciz: () => ust("Gizli Mesaj Atölyesi") + `<h2 class="bs">Mesaj yaz ya da çöz</h2><div class="grp">${[["kaydir", "Harf kaydırma", "Her harf birkaç adım ileri gider"], ["sembol", "Sembol alfabesi", "Her harfin gizli bir şekli var"], ["mors", "Mors", "Kısa ve uzun: ses ve ışıkla"], ["izgara", "Izgara", "Harfler iki rakama dönüşür"]].map(x => satir("gzac", "", x[1], x[2], `data-v="${x[0]}"`)).join("")}</div><h2 class="bs">Şifre çözme görevleri</h2>${bolumDug("gizli", "gzgorev", GOREV.map(g => GTURAD[g.tur]))}<p class="dip">Mesajların saklanmaz ve hiçbir yere gönderilmez. Kâğıda yazıp elden ver!</p>` };
const gzSonuc = () => { const z = gzB(); if (z.mod === "coz") { const c = z.tur === "sembol" ? z.m : gzCoz(z.tur, z.m, z.a); return `<p class="gzd">${c ? kac(gzBuyuk(c)) : '<small>Çözülmüş hâli burada çıkar</small>'}</p>`; } const c = gzSifre(z.tur, z.m, z.a); return c ? `<div class="gzc">${gzGoster(z.tur, c)}</div>` : "<small>Şifreli hâli burada çıkar</small>"; };
SAYFA.gzyaz = { kapandi: () => { S.gzcal = 0; mzSus(); }, ciz: () => {
  const z = gzB(), coz = z.mod === "coz"; return ust(GTURAD[z.tur], yuv("gzkur", "bilgi", "Kuralı göster")) + cipler("gztur", GTUR, z.tur) + bolme("gzmod", [["yaz", "Şifrele"], ["coz", "Çöz"]], z.mod) + (z.tur === "kaydir" ? gzAnahtar(z.a, "gzan") : "") +
    (coz && z.tur === "sembol" ? `<p class="not">Kâğıttaki sembollere sırayla dokun.</p><div class="gztus">${Array.from(GALF).map((h, i) => `<button data-a="gzsem" data-v="${h}" aria-label="Sembol ${i + 1}">${gzSembol(i)}</button>`).join("")}<button data-a="gzsem" data-v=" " style="flex:2">boşluk</button><button data-a="gzsem" data-v="" aria-label="Son harfi sil">${ik("geri")}</button></div>`
      : `<div class="alan"><label for="gz_m">${coz ? { kaydir: "Şifreli mesaj", mors: "Nokta ve çizgi yaz, harf arası boşluk, kelime arası /", izgara: "Rakamları yaz, kelime arası /" }[z.tur] : "Mesajın"}</label><textarea id="gz_m" rows="2" maxlength="${coz ? 500 : 100}" autocomplete="off" spellcheck="false" placeholder="${coz ? { kaydir: "Örneğin NHFL", mors: "Örneğin ... . ...", izgara: "Örneğin 44 34 36" }[z.tur] : "Örneğin: hazine koltuğun altında"}">${kac(z.m)}</textarea></div>`) +
    `<div class="kart" id="gzson">${gzSonuc()}</div>` + (coz ? "" : (z.tur === "mors" ? gzMorsKutu() : "") + `<button class="ana genis" data-a="gzkagit">Kâğıda geçir</button>`) + (z.kural ? `<h2 class="bs">Kural</h2>${z.tur === "mors" ? '<p class="not">Telgrafçılar I ile İ’yi aynı yazar (iki nokta). Burada karışmasın diye İ’nin kendi işareti var.</p>' : ""}${gzKural(z.tur, z.a)}` : ""); } };
SAYFA.gzkagit = { ciz: () => { const z = gzB(), c = gzSifre(z.tur, z.m, z.a), n = gzSay(z.tur, c), i = S.gzi || 0; return ust("Kâğıda geçir") + `<p class="not">Parlayan parçayı kâğıda yaz, sonra “Yazdım”a dokun. ${z.tur === "kaydir" ? `Anahtarı (${z.a}) yalnız arkadaşın bilsin.` : z.tur === "sembol" || z.tur === "izgara" ? "Arkadaşın da kural tablosunu bilmeli." : "Kelimelerin arasına / koy."}</p><div class="kart"><div class="gzc buy">${gzGoster(z.tur, c, i)}</div></div><div class="bilgi"><span>${Math.min(i, n)} / ${n}</span>${i ? '<button class="bag" data-a="gzyazdim" data-v="-1">Geri</button>' : ""}</div>${i < n ? '<button class="ana genis" data-a="gzyazdim" data-v="1">Yazdım</button>' : `<div class="gun">Hepsi tamam! Kâğıdı katla, arkadaşına ver.</div><button class="iki genis" data-a="geri">Bitti</button>`}`; } };
SAYFA.gzgor = { kapandi: () => { S.gzcal = 0; mzSus(); }, ciz: p => { const g = GOREV[p.i], t = p.t, c = gzSifre(g.tur, g.s, g.a); return ust("Görev " + (p.i + 1)) + `<p class="not"><b>${GTURAD[g.tur]}</b>${g.a && !g.gizli ? " · anahtar " + g.a : g.gizli ? " · anahtar gizli" : ""}</p><div class="kart"><div class="gzc buy">${gzGoster(g.tur, c)}</div></div>${g.tur === "mors" ? gzMorsKutu() : ""}<p class="gzd" aria-label="Çözdüğün harfler">${Array.from(g.s).map((h, i) => h === " " ? "&nbsp; " : p.ac.includes(i) ? gzBuyuk(h) : "_").join(" ")}</p>${p.ipg ? `<p class="not">İpucu: ${kac(g.ip)}</p>` : ""}<form id="f_gz">${alan("gz_y", "Gizli mesaj ne diyor?", t || "", 'maxlength="60" spellcheck="false"')}<button class="ana genis">Çözdüm</button></form><div class="cift"><button class="iki" data-a="gzip">İpucu</button><button class="iki" data-a="gzharf">Bir harf aç</button></div><h2 class="bs">Kural</h2>${g.gizli ? gzAnahtar(p.a, "gzgan") : ""}${gzKural(g.tur, g.gizli ? p.a : g.a)}`; } };
const gzYaz = () => { const e = $("#gzson"); if (e) e.innerHTML = gzSonuc(); };
GIRDI.gz_m = x => { gzB().m = x.value; if (S.gzcal) gzDur(); gzYaz(); }; GIRDI.gz_y = x => { ustSayfa().p.t = x.value; };
Object.assign(EYLEM, {
  gzac: d => { S.gz = { tur: d.v, mod: "yaz", a: 3, m: "", kural: 0 }; sayfaAc("gzyaz"); }, gztur: d => { const z = gzB(); if (z.mod === "coz") z.m = ""; z.tur = d.v; gzDur(); ciz(); }, gzmod: d => { const z = gzB(); z.mod = d.v; z.m = ""; gzDur(); ciz(); }, gzan: d => { const z = gzB(); z.a = Math.max(1, Math.min(28, z.a + Number(d.v))); ciz(); }, gzkur: () => { const z = gzB(); z.kural = z.kural ? 0 : 1; ciz(); if (z.kural) $("#ekran").scrollTop = 9999; },
  gzsem: d => { const z = gzB(); z.m = d.v ? (z.m + d.v).slice(0, 100).replace(/^ | {2,}/g, m => m.length > 1 ? " " : "") : z.m.slice(0, -1); gzYaz(); },
  gzkagit: () => { const z = gzB(); if (!gzSifre(z.tur, z.m, z.a).trim()) { serit("Önce mesajını yaz"); return; } S.gzi = 0; sayfaAc("gzkagit"); }, gzyazdim: d => { const z = gzB(), n = gzSay(z.tur, gzSifre(z.tur, z.m, z.a)); S.gzi = Math.max(0, Math.min(n, S.gzi + Number(d.v))); if (S.gzi === n && gunYildiz("gizli", 1)) { S.seritKal = true; serit("Gizli mesajın hazır! 1 yıldız senin."); } ciz(); },
  gzcal: () => { if (S.gzcal) { gzDur(); return; } const p = ustSayfa(), g = p.ad === "gzgor" ? GOREV[p.p.i] : null; gzCal(gzMors(g ? g.s : gzB().m)); }, gzisikd: () => { nesB("gizli").isik = gzIsikVar() ? 0 : 1; kaydet(); gzDur(); ciz(); },
  gzgorev: d => sayfaAc("gzgor", { i: Number(d.v), ac: [], ip: 0, a: 1 }), gzgan: d => { const p = ustSayfa().p; p.a = Math.max(1, Math.min(28, p.a + Number(d.v))); ciz(); },
  gzip: () => { const p = ustSayfa().p; if (!p.ipg) { p.ipg = 1; p.ip++; } ciz(); }, gzharf: () => { const p = ustSayfa().p, s = GOREV[p.i].s, l = Array.from(s).map((h, i) => i).filter(i => s[i] !== " " && !p.ac.includes(i)); if (l.length <= 1) { serit("Son harfi sen bul!"); return; } p.ac.push(l[0]); p.ip++; ciz(); }
});
GONDER.f_gz = () => { const p = ustSayfa().p, g = GOREV[p.i], v = gzSade(deger("gz_y")), d = v.replace(/[^a-zçğıöşü]/g, "") === g.s.replace(/ /g, ""); if (!v) { serit("Çözdüğün mesajı yaz"); return; } if (!d) { p.yan = (p.yan || 0) + 1; yerel("titre", 60); const n = Array.from(g.s).filter((h, i) => v[i] === h && h !== " ").length; serit(n > 1 ? "Yaklaştın! Bir daha bak." : "Olmadı, tabloya bir daha bak."); return; } gzDur(); bolumBitti("gizli", p.i, p.ip ? p.ip > 2 ? 1 : 2 : 3, "“" + gzBuyuk(g.s) + "” – gizli mesajı çözdün!"); };
ROZET.push(["gizli", "🕵️", "Şifre ustası", () => GOREV.filter((g, i) => yildB("gizli", i)).length >= 12]);
if (typeof module !== "undefined") module.exports = { GALF, GMORS, GOREV, gzSade, gzBuyuk, gzKaydir, gzSifre, gzCoz, gzZaman, GBIRIM, gzSembol };
