"use strict";
/* Arayüz 10: son hesaplarda arama, aynı hesabı yeni sayıyla yineleme (öncekiyle farkı), şerit işlemini yeniden yapma, büyük tuşlu makine. */

// ---- arama: hesabın adı, yazılan adlar ve sayılar, çıkan sonuç -----------------------------------------------------------------
const binsiz = m => m.replace(/(\d)\.(?=\d{3}(?!\d))/g, "$1");
/** Kullanıcının kendi yazdıkları; "KDV dahil", "yuvarlama yok" gibi seçimler aramaya girmez. */
function hesapSoz(x) {
  const h = HESAP[x.t], l = [x.ad || "", h.ad]; for (const a of h.alan || []) if (a.tur === "sayi" || a.tur === "yazi") l.push(x.v[a.k]);
  if (Array.isArray(x.v.u)) for (const u of x.v.u) for (const k of ["a", "t", "f", "n", "m", "s", "g"]) l.push(u[k]);
  l.push(x.v.not, ozet(x), tarihYaz(x.z)); return binsiz(sade(l.filter(q => q != null && q !== "").join(" · ")));
}
/** Boşlukla ayrılan her söz ayrı aranır: "kdv 1250". */
const araUyar = x => { const m = sade(S.ara || "").trim(); if (!m) return true; const s = hesapSoz(x); return m.split(/\s+/).every(q => s.includes(binsiz(q))); };
const kayitBul = () => K.kayit.filter(araUyar);
function kayitIci() {
  const a = !!(S.ara || "").trim(), l = kayitBul(), g = a ? gecmisListe(K.gecmis.filter(araUyar)) : gecmisListe();
  if (a && !l.length && !g) return '<p class="not">Bulunamadı. Ürün adını, hesabın adını ya da yazdığın sayıyı dene.</p>';
  return (l.length ? kayitListe(l) : a ? "" : '<p class="not">Sakladığın bir hesap yok. Bir hesabın altındaki “Sakla”ya basınca ürün adıyla burada durur.</p>') + g;
}

// ---- aynı hesabı yeni sayıyla yinele -------------------------------------------------------------------------------------------
/** Son hesaplar satırında, satırlı hesaplarda yazılan ilk ad. */
const gecmisAd = x => { const u = Array.isArray(x.v.u) && x.v.u.find(q => String(q.a || "").trim()); return u ? " · " + String(u.a).trim().slice(0, 40) : ""; };
/** Sonucun altında önceki sonuç ve fark. Farkı ancak iki sonuç da aynı şeyi anlatan bir tutarsa yazar. */
function onceCiz(p) {
  const o = p.once, r = p.r; if (!o || !r || r.hata) return "";
  const f = !o.y && !r.yazi && o.ad === r.ad ? yv(r.tutar - o.t) : null;
  return `<div class="onc"><p><span>Önceki: ${kac(o.ad)}</span><b>${kac(o.y || pr(o.t))}</b></p>${f == null ? "" : `<p><span>Aradaki fark</span><b>${f ? (f > 0 ? "+" : "−") + pr(Math.abs(f)) + (o.t > 0 ? " (%" + sayi(Math.abs(f) / o.t * 100, 2) + ")" : "") : "Yok"}</b></p>`}</div>`;
}

// ---- şeritteki işlemi yeni sayılarla yap -------------------------------------------------------------------------------------------
/** "1.250 × 3 + 10%" → "1250*3+10%". KDV satırı gibi işlem olmayanlarda null. */
function seritIfade(x) {
  const m = String(x.a).replace(/\./g, "").replace(/,/g, ".").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/\s/g, "");
  if (!/^-?[\d.]+%?([+\-*/]-?[\d.]+%?)*$/.test(m)) return null; const s = ifade(m); return s != null && Math.abs(s - x.s) <= Math.abs(x.s) * 1e-9 + 1e-6 ? m : null;
}
/** İfadeyi parçalar: [{i: "×" | "", n: "1250", y: true (yüzde)}]. Çok uzunsa null. */
function parcala(m) { const l = [], r = /([+\-*/]?)(-?[\d.]+)(%?)/g; let q; while ((q = r.exec(m))) l.push({ i: q[1], n: q[2], y: !!q[3] }); return l.length && l.length <= 12 ? l : null; }
const ISR = { "+": "+", "-": "−", "*": "×", "/": "÷", "": "" };
/** Penceredeki kutulardan yeni ifade; {hata} ya da {m, s}. */
function yinOku() {
  let m = ""; for (let i = 0; i < S.yin.length; i++) { const q = S.yin[i], y = deger("f_y" + i).trim(), h = sayiHata(y, (i + 1) + ". sayı", true), n = sayiOku(y); if (h) return { hata: h }; if (n == null) return { hata: (i + 1) + ". sayı boş" }; if (/e/.test(String(n))) return { hata: (i + 1) + ". sayı makineye sığmıyor" }; m += q.i + n + (q.y ? "%" : ""); }
  const s = ifade(m); return s == null ? { hata: /\/0(\D|$)/.test(m) ? "Sıfıra bölünmez" : "Hesap yapılamadı" } : Math.abs(s) >= 1e15 ? { hata: "Sonuç çok büyük, makineye sığmıyor" } : { m, s };
}
const yinSonuc = () => { const r = yinOku(), e = S.yinE; return r.hata ? `<p class="not">${kac(r.hata)}</p>` : `<p><span>Önceki</span><b>${sayi(e, 6)}</b></p><p class="ys"><span>Yeni sonuç</span><b>${sayi(r.s, 6)}</b></p>`; };

const EK10_EYLEM = {
  hyinele: () => {
    const p = suan(); if (!p || !p.r || p.r.hata) return; const v = kopyaV(p.v), o = { ad: p.r.ad, y: p.r.yazi || "", t: p.r.tutar }; sayfaAc("hesap", { t: p.t, v, once: o }); $("#ekran").scrollTop = 0;
    const l = [...document.querySelectorAll('#ekran input[data-g][inputmode="decimal"],#ekran input[data-g][inputmode="numeric"]')], i = l.find(x => x.value.trim()) || l[0]; if (i) { i.focus(); i.select(); }
  },
  syinele: () => {
    const x = K.serit[S.si], m = x && seritIfade(x), l = m && parcala(m); if (!l) return; S.yin = l; S.yinE = x.s;
    pencere("yin", `<h2>Yeni sayıyla yinele</h2><form id="g_yin"><div class="yinl">${l.map((q, i) => `<label class="yin"><i>${ISR[q.i]}</i><input id="f_y${i}" data-g="yin" value="${kac(sayi(Number(q.n), 10).replace(/\./g, ""))}" inputmode="decimal" autocomplete="off" aria-label="${i + 1}. sayı${q.y ? ", yüzde" : ""}"><i>${q.y ? "%" : ""}</i></label>`).join("")}</div><div class="yins" id="t_yin" role="status">${yinSonuc()}</div><button class="ana genis">Şeride yaz</button></form>`); $("#f_y0").focus(); $("#f_y0").select();
  },
  gdaha: () => { S.gcok = true; ciz(); }
};
const EK10_GIRDI = { yin: () => { $("#t_yin").innerHTML = yinSonuc(); }, f_ara: x => { S.ara = x.value; $("#t_kay").innerHTML = kayitIci(); } };
const EK10_DEGIS = { f_btus: x => { K.ayar.btus = x.checked; kaydet(); } };
const EK10_GONDER = { g_yin: () => { const r = yinOku(); if (r.hata) { serit(r.hata); return; } seritEkle(ifadeYaz(r.m), r.s); const satir = K.serit[K.serit.length - 1]; M.i = String(r.s); if (/e/.test(M.i)) M.i = ""; M.bitti = true; const mi = M.i; pencereKapat(); ciz(); kagitYaz(); serit("Şeride yazıldı", "Geri al", () => { const n = K.serit.indexOf(satir); if (n >= 0) K.serit.splice(n, 1); if (M.i === mi && M.bitti) { M.i = ""; M.bitti = false; } kaydet(); ciz(); }); } };
