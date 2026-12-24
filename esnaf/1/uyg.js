"use strict";
/* Esnaf Hesap Makinesi — arayüz. */
const ARAYUZ = 1;
const M = { i: "", bitti: false };                       // makinedeki ifade
const TUSLAR = [["C", "sil", "C"], ["geri", "sil", ""], ["%", "sil", "%"], ["/", "is", "÷"], "7", "8", "9", ["*", "is", "×"], "4", "5", "6", ["-", "is", "−"], "1", "2", "3", ["+", "is", "+"], "0", "00", [".", "", ","], ["=", "es", "="]];
const oranlar = () => K.ayar.oran.length ? K.ayar.oran : [1, 10, 20];
function makinaS() {
  return `${ust("Hesap makinesi", K.serit.length ? yuv("spaylas", "paylas", "Şeridi paylaş") + yuv("ssil", "cop", "Şeridi temizle") : "")}<div class="serp"><div class="kagit" id="t_kagit">${kagitIci()}</div>
  <div class="makina"><div class="kdvs">${oranlar().map(o => `<button data-a="oran" data-v="${o}" class="${o === K.ayar.kdv ? "sec" : ""}" aria-pressed="${o === K.ayar.kdv}">%${sayi(o)}</button>`).join("")}<button class="kd" data-a="kdvek" data-v="1">+ KDV</button><button class="kd" data-a="kdvek" data-v="-1">− KDV</button></div>
  <div class="tuslar">${TUSLAR.map(t => typeof t === "string" ? `<button data-a="tus" data-v="${t}">${t}</button>` : `<button data-a="tus" data-v="${t[0]}" class="${t[1]}" ${t[0] === "geri" ? 'aria-label="Bir sil"' : ""}>${t[0] === "geri" ? ik("birsil") : t[2]}</button>`).join("")}</div></div></div>`;
}
function kagitIci() {
  const g = K.serit.reduce((a, x) => a + x.s, 0), s = M.i ? ifade(M.i.replace(/[+\-*/]+$/, "")) : 0, y = s == null ? "" : sayi(s, 6);
  return `${K.serit.map((x, i) => `<button class="kl" data-a="satirsec" data-i="${i}"><span>${kac(x.a)}</span><b>${sayi(x.s, 6)}</b></button>`).join("")}${K.serit.length > 1 ? `<div class="gtop"><span>Hepsinin toplamı</span><button data-a="gtal">${sayi(yv(g, 6), 6)}</button></div>` : ""}<div class="ykn"><div class="if">${M.bitti ? "" : kac(ifadeYaz(M.i))}</div><div class="so ${y.length > 11 ? "uzun" : ""}" id="t_so" role="status">${M.i && s == null ? "Hata" : y || "0"}</div></div>`;
}
function kagitYaz() { const k = $("#t_kagit"); k.innerHTML = kagitIci(); k.scrollTop = k.scrollHeight; }
function seritEkle(a, s) { K.serit.push({ a, s }); if (K.serit.length > 200) K.serit.shift(); kaydet(); }
function tus(t) {
  if (t === "C") { M.i = ""; M.bitti = false; } else if (t === "geri") { if (M.bitti) M.i = ""; M.i = M.i.slice(0, -1); M.bitti = false; }
  else if (t === "=") { const m = M.i.replace(/[+\-*/]+$/, ""), s = ifade(m); if (s == null || M.bitti) return; if (/[+\-*/%]/.test(m.slice(1))) { seritEkle(ifadeYaz(m), s); } M.i = String(s); if (/e/.test(M.i)) M.i = ""; M.bitti = true; const ilk = K.serit.length === 1; if (ilk) { ciz(); return; } }
  else if ("+-*/".includes(t)) { if (!M.i) { if (t === "-") M.i = "-"; } else M.i = M.i.replace(/[+\-*/]+$/, "") + t; if (M.i === "+" || M.i === "*" || M.i === "/") M.i = ""; M.bitti = false; }
  else if (t === "%") { if (/\d\.?$/.test(M.i)) M.i += "%"; M.bitti = false; }
  else { if (M.bitti) { M.i = ""; M.bitti = false; } if (/%$/.test(M.i)) M.i += "*"; const son = (M.i.match(/[\d.]*$/) || [""])[0]; if (t === ".") { if (son.includes(".")) return; M.i += son ? "." : "0."; } else { if (son.replace(".", "").length >= 14) return; if (t === "00" && !son) return; if (son === "0") M.i = M.i.slice(0, -1); M.i += t; } }
  kagitYaz();
}
function hesapSayfa(p) {
  const h = HESAP[p.t], v = p.v; if (h.ozel) return OZEL[h.ozel](p, h);
  return `${ust(h.ad, yuv("hsifir", "yenile", "Baştan"))}${h.alan.map(a => alanCiz(a, v)).join("")}${h.hizli ? cipler("hhizli", h.hizli.l.map(x => [x, x + " ₺"]), "", true) : ""}<div id="t_snc">${sonucCiz(p)}</div>`;
}
function alanCiz(a, v) {
  const d = v[a.k] == null ? "" : v[a.k];
  if (a.tur === "kdv") return `<div class="alan"><span>KDV oranı</span>${bolme("hbol", [["0", "Yok"]].concat(oranlar().map(o => [String(o), "%" + sayi(o)])), d).replace(/data-a="hbol"/g, 'data-a="hbol" data-k="kdv"')}</div>`;
  if (a.tur === "bol") return `<div class="alan">${a.ad ? `<span>${kac(a.ad)}</span>` : ""}${bolme("hbol", a.l, d).replace(/data-a="hbol"/g, `data-a="hbol" data-k="${a.k}"`)}</div>`;
  if (a.tur === "sec") return `<label class="alan"><span>${kac(a.ad)}</span><select data-d="hsec" data-k="${a.k}" id="h_${a.k}">${a.l.map(x => `<option value="${x[0]}" ${x[0] === d ? "selected" : ""}>${kac(x[1])}</option>`).join("")}</select></label>`;
  return `<label class="alan"><span>${kac(a.ad)}</span><input id="h_${a.k}" data-g="hal" data-k="${a.k}" value="${kac(d)}" inputmode="${a.tur === "yazi" || a.k === "o" ? "text" : "decimal"}" autocomplete="off"></label>`;
}
function sonucCiz(p) {
  let r = null; try { r = HESAP[p.t].hesapla(p.v); } catch (x) {} p.r = r;
  if (!r) return `<div class="snc bosluk">Yazınca sonuç burada çıkar.</div>`; if (r.hata) return `<div class="snc bosluk">${kac(r.hata)}</div>`;
  return `<div class="snc"><small>${kac(r.ad)}</small><b class="${r.kotu ? "iyi" : ""}">${kac(r.yazi || para(r.tutar))}</b>${r.sat.map(s => `<p><span>${kac(s[0])}</span><b>${kac(s[1])}</b></p>`).join("")}</div>
  <div class="cift"><button class="ana" data-a="hkaydet">${p.id ? "Kaydı güncelle" : "Sakla"}</button><button class="iki" data-a="hpaylas">${ik("paylas")}Paylaş</button></div>
  ${r.tablo ? `<h2 class="bs">Kâr oranına göre</h2><div class="grp"><table class="tbl"><tr>${r.tablo.bas.map(x => `<th>${x}</th>`).join("")}</tr>${r.tablo.sat.map((s, i) => `<tr class="${i === r.tablo.bu ? "bu" : ""}">${s.map(x => `<td>${kac(x)}</td>`).join("")}</tr>`).join("")}</table></div>` : ""}`;
}
const sonucYaz = () => { const p = ustSayfa() && ustSayfa().p; if (!p) return; $("#t_snc").innerHTML = sonucCiz(p); K.ilk[p.t] = ilkSakla(p); kaydet(); };
/** Oran, KDV gibi seçimler bir sonraki sefere hatırlanır; tutarlar hatırlanmaz. */
const ilkSakla = p => { const h = HESAP[p.t], y = {}; if (h.alan) for (const a of h.alan) if (a.tur !== "sayi" && a.tur !== "yazi" || a.k === "kar" || a.k === "k") y[a.k] = p.v[a.k]; return y; };
const OZEL = {
  hangi: (p, h) => `${ust(h.ad, yuv("hsifir", "yenile", "Baştan"))}<p class="not">Aynı birimle yaz: hepsi gram ya da hepsi adet.</p>${p.v.u.map((u, i) => `<div class="ury">${[["a", "Ürün " + (i + 1), "text"], ["f", "Fiyat (₺)", "decimal"], ["m", "Gram / adet", "decimal"]].map(x => `<label class="alan"><span>${x[1]}</span><input id="u_${i}_${x[0]}" data-g="urun" data-i="${i}" data-k="${x[0]}" value="${kac(u[x[0]] || "")}" inputmode="${x[2]}" autocomplete="off"></label>`).join("")}</div>`).join("")}${p.v.u.length < 6 ? '<button class="bag" data-a="urunek">Bir ürün daha</button>' : ""}<div id="t_snc">${sonucCiz(p)}</div>`,
  kasa: (p, h) => `${ust(h.ad, yuv("hsifir", "yenile", "Baştan"))}<div class="grp">${PARALAR.map(q => `<label class="ps"><b>${paraAd(q)}</b><input data-g="paran" data-k="${q}" id="p_${q * 100}" value="${kac(p.v.n[q] || "")}" inputmode="numeric" autocomplete="off" aria-label="${paraAd(q)} adedi"><span id="ps_${q * 100}">${p.v.n[q] ? para((sayiOku(p.v.n[q]) || 0) * q) : ""}</span></label>`).join("")}</div><div class="ikialan"><label class="alan"><span>Sabah kasada (₺)</span><input id="h_bas" data-g="hal" data-k="bas" value="${kac(p.v.bas)}" inputmode="decimal"></label><label class="alan"><span>Yazar kasa nakit (₺)</span><input id="h_z" data-g="hal" data-k="z" value="${kac(p.v.z)}" inputmode="decimal"></label></div><div id="t_snc">${sonucCiz(p)}</div>`
};
const kopyaV = v => JSON.parse(JSON.stringify(v));
function yeniHesap(t) { const v = Object.assign(kopyaV(HESAP[t].ilk), t !== "kasa" && t !== "hangi" ? K.ilk[t] : {}), o = oranlar(); if (v.kdv && v.kdv !== "0" && !o.map(String).includes(v.kdv)) v.kdv = String(o.reduce((a, x) => Math.abs(x - v.kdv) < Math.abs(a - v.kdv) ? x : a)); return { t, v }; }
const sonucMetni = p => { const r = p.r; return `${p.ad ? p.ad + "\n" : ""}${HESAP[p.t].ad}\n${r.ad}: ${r.yazi || para(r.tutar)}\n${r.sat.map(s => s[0] + ": " + s[1]).join("\n")}`; };
const ozet = k => { try { const r = HESAP[k.t].hesapla(k.v); return r && !r.hata ? r.yazi || para(r.tutar) : ""; } catch (x) { return ""; } };
function kayitlarS() {
  const l = K.kayit.filter(x => !S.ara || sade(x.ad + " " + HESAP[x.t].ad).includes(sade(S.ara)));
  return `${ust("Sakladıklarım")}${K.kayit.length ? `<label class="ara">${ik("ara")}<input id="f_ara" value="${kac(S.ara || "")}" placeholder="Ürün ya da hesap ara" autocomplete="off"></label><div id="t_kay">${kayitListe(l)}</div>` : bos("yildizbos", "Henüz bir şey yok", "Bir hesabın altındaki “Sakla”ya basınca ürün adıyla burada durur.", '<button class="ana" data-a="sekme" data-v="hesap">Hesaplara git</button>')}`;
}
const kayitListe = l => l.length ? `<div class="grp" style="margin-top:12px">${l.map(x => `<div class="hz"><button data-a="kac" data-v="${x.id}"><span><b>${kac(x.ad)}</b><small>${kac(HESAP[x.t].ad)} · ${tarihYaz(x.z)}</small></span><em>${kac(ozet(x))}</em></button><button class="yu" data-a="ksil" data-v="${x.id}" aria-label="Sil">${ik("cop")}</button></div>`).join("")}</div>` : '<p class="not">Bulunamadı.</p>';
const suan = () => ustSayfa() ? ustSayfa().p : null;

Tatli.baslat({
  id: "esnaf", ad: "Esnaf Hesap Makinesi", yedek: () => K.kayit.length > 0,
  varsayilan: { serit: [], kayit: [], ilk: {}, ayar: { kdv: 10, oran: [1, 10, 20], titre: true } },
  ikon: { makina: "M18 2H6a2 2 0 0 0-2 2v16c0 1.100.9 2 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zM9 18H7v-2h2zm0-4H7v-2h2zm4 4h-2v-2h2zm0-4h-2v-2h2zm4 4h-2v-6h2zm0-9H7V5h10z", birsil: "M22 3H7a2 2 0 0 0-1.700.9L0 12l5.300 8.100A2 2 0 0 0 7 21h15a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-3 12.600L17.600 17 14 13.400 10.400 17 9 15.600l3.600-3.600L9 8.400 10.400 7l3.600 3.600L17.600 7 19 8.400 15.400 12z", etiket: "m21.400 11.600-9-9A2 2 0 0 0 11 2H4a2 2 0 0 0-2 2v7c0 .6.200 1 .6 1.400l9 9a2 2 0 0 0 2.800 0l7-7a2 2 0 0 0 0-2.800zM5.500 7a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3z", artis: "m16 6 2.300 2.300-4.900 4.900-4-4L2 16.600 3.400 18l6-6 4 4 6.300-6.300L22 12V6z", yuzde: "M7.500 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zm0-5a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3zm9 7a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zm0 5a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3zM4 18.600 5.400 20 20 5.400 18.600 4z",
    makas: "M9.600 7.600A4 4 0 1 0 7.600 9.600L10 12l-2.400 2.400a4 4 0 1 0 2 2L12 14l7 7h3v-1zM6 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0 12a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm6-7.500a.5.5 0 1 1 0-1 .5.5 0 0 1 0 1zM19 3l-6 6 2 2 7-7V3z", koli: "M20 2H4a2 2 0 0 0-2 2v3c0 .700.400 1.300 1 1.700V20c0 1.100 1.100 2 2 2h14c.9 0 2-.9 2-2V8.700c.6-.4 1-1 1-1.700V4a2 2 0 0 0-2-2zm-5 12H9v-2h6zm5-7H4V4h16z", terazi: "M12 3a2 2 0 0 0-1.900 1.400L4 6v2l1.500-.3L3 14a4 4 0 0 0 7 0L7.700 7.200 11 6.400V19H7v2h10v-2h-4V6.400l3.300.8L14 14a4 4 0 0 0 7 0l-2.500-6.300L20 8V6l-6.100-1.600A2 2 0 0 0 12 3zM6.500 9.500 8.200 14H4.800zm11 0 1.700 4.500h-3.400z", yukari: "M4 12l1.400 1.400L11 7.800V20h2V7.800l5.600 5.600L20 12l-8-8z", kart: "M20 4H4a2 2 0 0 0-2 2v12c0 1.100.9 2 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 14H4v-6h16zm0-10H4V6h16z", para: "M3 6h18v12H3zm9 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM7 8a2 2 0 0 1-2 2v4a2 2 0 0 1 2 2h10a2 2 0 0 1 2-2v-4a2 2 0 0 1-2-2z", kasa: "M17 2H7a2 2 0 0 0-2 2v2c0 1.100.9 2 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm0 4H7V4h10zm3 16H4a2 2 0 0 1-2-2v-1h20v1a2 2 0 0 1-2 2zM18.500 10.200A2 2 0 0 0 16.700 9H7.300a2 2 0 0 0-1.800 1.200L2 18h20zM9.500 16h-1a.5.5 0 0 1 0-1h1a.5.5 0 0 1 0 1zm0-2h-1a.5.5 0 0 1 0-1h1a.5.5 0 0 1 0 1zm3 2h-1a.5.5 0 0 1 0-1h1a.5.5 0 0 1 0 1zm0-2h-1a.5.5 0 0 1 0-1h1a.5.5 0 0 1 0 1zm3 2h-1a.5.5 0 0 1 0-1h1a.5.5 0 0 1 0 1zm0-2h-1a.5.5 0 0 1 0-1h1a.5.5 0 0 1 0 1z" },
  sekmeler: [
    { id: "makina", ad: "Makine", ikon: "makina", tam: true, ciz: makinaS, acildi: () => kagitYaz(), yenilendi: () => kagitYaz() },
    { id: "hesap", ad: "Hesaplar", ikon: "etiket", ciz: () => `${ust("Esnaf hesapları")}${guncelKart()}<div class="hesl">${Object.keys(HESAP).map(t => `<button data-a="hesap" data-v="${t}">${ik(HESAP[t].i)}<b>${HESAP[t].ad}</b><small>${HESAP[t].alt}</small></button>`).join("")}</div>` },
    { id: "kayit", ad: "Sakladıklarım", ikon: "yildizbos", ciz: kayitlarS },
    { id: "ayar", ad: "Ayarlar", ikon: "ayar", ciz: () => `${ust("Ayarlar")}${guncelKart()}<h2 class="bs">Makine</h2><div class="grp">${satir("oranlar", "yuzde", "KDV oranları", oranlar().map(o => "%" + sayi(o)).join(", "))}${anahtar("f_titre", "Tuşlarda hafif titreşim", "", K.ayar.titre)}</div>${temelAyarlar()}` }],
  sayfalar: { hesap: { ciz: hesapSayfa } },
  eylem: {
    tus: d => { if (K.ayar.titre) yerel("titre", 12); tus(d.v); }, oran: d => { K.ayar.kdv = Number(d.v); kaydet(); ciz(); },
    kdvek: d => { const s = ifade(M.i.replace(/[+\-*/]+$/, "")); if (s == null || !s) { serit("Önce tutarı yaz"); return; } const o = K.ayar.kdv, ek = d.v === "1", n = yv(ek ? s * (1 + o / 100) : s / (1 + o / 100)); seritEkle(`${sayi(s, 2)} ${ek ? "+" : "−"} KDV %${sayi(o)} (${sayi(Math.abs(n - s), 2)})`, n); M.i = String(n); M.bitti = true; ciz(); },
    satirsec: d => { const x = K.serit[d.i]; S.si = Number(d.i); pencere("satir", `<h2>${sayi(x.s, 6)}</h2><p class="not">${kac(x.a)}</p><button class="ana genis" data-a="skullan">Bu sayıyla devam et</button><div class="cift"><button class="iki" data-a="skopya">Kopyala</button><button class="iki" data-a="sbirsil">Satırı sil</button></div>`); },
    skullan: () => { const s = String(K.serit[S.si].s); pencereKapat(); if (/[+\-*/]$/.test(M.i)) { M.i += s.replace(/^-/, "-"); } else { M.i = s; M.bitti = true; } kagitYaz(); }, skopya: () => { yerel("kopyala", sayi(K.serit[S.si].s, 6)); pencereKapat(); serit("Kopyalandı"); }, sbirsil: () => { K.serit.splice(S.si, 1); kaydet(); pencereKapat(); ciz(); },
    gtal: () => { M.i = String(yv(K.serit.reduce((a, x) => a + x.s, 0), 6)); M.bitti = true; kagitYaz(); }, ssil: () => { const e = K.serit; K.serit = []; kaydet(); ciz(); serit("Şerit temizlendi", "Geri al", () => { K.serit = e; kaydet(); ciz(); }); },
    spaylas: () => yerel("paylas", K.serit.map(x => x.a + " = " + sayi(x.s, 6)).join("\n") + (K.serit.length > 1 ? "\nToplam = " + sayi(yv(K.serit.reduce((a, x) => a + x.s, 0), 6), 6) : "")),
    hesap: d => sayfaAc("hesap", yeniHesap(d.v)), hbol: d => { const p = suan(); p.v[d.k] = d.v; ciz(); K.ilk[p.t] = ilkSakla(p); kaydet(); }, hhizli: d => { const p = suan(), k = HESAP[p.t].hizli.k; p.v[k] = d.v; document.activeElement.blur(); ciz(); },
    hsifir: () => { const p = suan(), y = yeniHesap(p.t); p.v = y.v; delete p.id; delete p.ad; document.activeElement.blur(); ciz(); }, urunek: () => { suan().v.u.push({}); ciz(); }, hpaylas: () => yerel("paylas", sonucMetni(suan())),
    hkaydet: () => { const p = suan(); pencere("sakla", `<h2>Sakla</h2><form id="g_sakla">${alan("f_sad", "Ürün ya da kısa ad", p.ad || (p.t === "kasa" ? "Kasa " + tarihYaz(Date.now(), true) : ""))}<button class="ana genis">Sakla</button></form>`); $("#f_sad").focus(); },
    kac: d => { const x = K.kayit.find(q => q.id === d.v); if (x) sayfaAc("hesap", { t: x.t, v: Object.assign(kopyaV(HESAP[x.t].ilk), kopyaV(x.v)), id: x.id, ad: x.ad }); }, ksil: d => { const e = K.kayit.slice(); K.kayit = K.kayit.filter(x => x.id !== d.v); kaydet(); ciz(); serit("Silindi", "Geri al", () => { K.kayit = e; kaydet(); ciz(); }); },
    oranlar: () => pencere("oranlar", `<h2>KDV oranları</h2><p class="not">Aralarına boşluk koyarak yaz. En çok dört tane.</p><form id="g_oran">${alan("f_oran", "Oranlar (%)", oranlar().map(o => sayi(o)).join("  "))}<button class="ana genis">Kaydet</button></form>`)
  },
  girdi: { hal: x => { suan().v[x.dataset.k] = x.value; sonucYaz(); }, urun: x => { suan().v.u[x.dataset.i][x.dataset.k] = x.value; sonucYaz(); }, paran: x => { suan().v.n[x.dataset.k] = x.value; $("#ps_" + x.dataset.k * 100).textContent = sayiOku(x.value) ? para(sayiOku(x.value) * x.dataset.k) : ""; sonucYaz(); }, f_ara: x => { S.ara = x.value; $("#t_kay").innerHTML = kayitListe(K.kayit.filter(q => sade(q.ad + " " + HESAP[q.t].ad).includes(sade(S.ara)))); } },
  degis: { hsec: x => { suan().v[x.dataset.k] = x.value; sonucYaz(); }, f_titre: x => { K.ayar.titre = x.checked; kaydet(); } },
  gonder: {
    g_sakla: () => { const p = suan(), ad = deger("f_sad").trim() || HESAP[p.t].ad, x = { id: p.id || Date.now().toString(36), t: p.t, v: kopyaV(p.v), ad, z: Date.now() }, i = K.kayit.findIndex(q => q.id === x.id); if (i >= 0) K.kayit[i] = x; else K.kayit.unshift(x); p.id = x.id; p.ad = ad; kaydet(); pencereKapat(); ciz(); serit("Saklandı"); },
    g_oran: () => { const l = deger("f_oran").split(/[\s;%]+/).filter(Boolean).map(sayiOku); if (!l.length || l.length > 4 || l.some(x => x == null || x <= 0 || x >= 100)) { serit("1 10 20 gibi yaz"); return; } K.ayar.oran = l; if (!l.includes(K.ayar.kdv)) K.ayar.kdv = l[0]; kaydet(); pencereKapat(); ciz(); }
  }
});
document.addEventListener("keydown", v => { if (S.sekme !== "makina" || S.yol.length || S.pencere) return; const t = { Enter: "=", Backspace: "geri", Escape: "C", ",": "." }[v.key] || v.key; if (/^[\d+\-*/%=.C]$|^geri$/.test(t)) { v.preventDefault(); tus(t); } });
