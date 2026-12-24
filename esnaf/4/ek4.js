"use strict";
/* Arayüz 4: son hesaplar, hesap arama, sonucu resim olarak paylaşma, toptancı ve ortalama ekranları, günün ve ayın dökümü. */
// ---- son hesaplar: yazılan her hesap kendiliğinden burada durur, uygulama kapansa da kaybolmaz -------------------------------
const GECMIS_EN = 30;
/** Geçerli sonucu olan, saklanmamış hesabı geçmişe yazar; aynı ekrandaki değişiklik aynı satırı günceller. */
function gecmisDokun(p) {
  if (!p || p.id || !p.r || p.r.hata || !HESAP[p.t]) return; if (!p.gid) p.gid = "g" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  const x = { id: p.gid, t: p.t, v: kopyaV(p.v), z: Date.now() }; delete x.v.bugun; K.gecmis = [x].concat(K.gecmis.filter(q => q.id !== p.gid)).slice(0, GECMIS_EN);
}
const gecmisListe = () => K.gecmis.length ? `<div class="aygez"><h2>Son hesaplar</h2><button class="bag" data-a="gtemiz">Temizle</button></div><div class="grp">${K.gecmis.map(x => `<div class="hz"><button data-a="gac" data-v="${kac(x.id)}"><span><b>${kac(HESAP[x.t].ad)}</b><small>${tarihYaz(x.z)} ${saatYaz(x.z)}</small></span><em>${kac(ozet(x))}</em></button><button class="yu" data-a="gsil" data-v="${kac(x.id)}" aria-label="Sil">${ik("cop")}</button></div>`).join("")}</div><p class="not">Yazdığın hesaplar kendiliğinden burada durur, en çok ${GECMIS_EN} tane. Kalıcı olsun istersen hesabı açıp “Sakla”ya bas.</p>` : "";

// ---- hesaplar sekmesi: arama ------------------------------------------------------------------------------------------------
const HES_EK = { satis: "fiyat belirle kar marj etiket", kar: "kazanc marj zarar", kdv: "vergi dahil haric", iskonto: "indirim mal fazlasi", koli: "paket kutu tane adet", hangi: "karsilastir gram kilo litre ucuz pahali birim fiyat", zam: "indirim artis degisim", pos: "kart komisyon banka", ustu: "para ustu bozuk", kasa: "say banknot bozuk para", vade: "taksit faiz veresiye odeme plani", fire: "manav kasa cürük dara kilo", basabas: "masraf kira ciro hedef", kampanya: "3 al 2 ode bedava", tarti: "gram kilo terazi sarkuteri kuruyemis dara", yuzde: "yuzde oran", toptanci: "tedarikci fiyat karsilastir iskonto", ortalama: "stok maliyet agirlikli" };
const hesapUyar = t => !S.hara || sade(HESAP[t].ad + " " + HESAP[t].alt + " " + (HES_EK[t] || "")).includes(sade(S.hara));
const hesapKutular = () => { const l = Object.keys(HESAP).filter(hesapUyar); return l.length ? `<div class="hesl">${l.map(t => `<button data-a="hesap" data-v="${t}">${ik(HESAP[t].i)}<b>${HESAP[t].ad}</b><small>${HESAP[t].alt}</small></button>`).join("")}</div>` : '<p class="not">Böyle bir hesap yok. “kâr”, “taksit”, “gram” gibi yazmayı dene.</p>'; };
const hesaplarS = () => `${ust("Esnaf hesapları")}${guncelKart()}<label class="ara">${ik("ara")}<input id="f_hara" type="search" value="${kac(S.hara || "")}" placeholder="Hesap ara: kâr, taksit, gram…" autocomplete="off"></label><div class="grp" style="margin:12px 0">${satir("sayfa", "kasa", "Kasa defteri", K.defter.some(x => x.g === gunNo(Date.now())) ? "Bugün kapatıldı" : "Günün cirosu ve kasa farkı", 'data-v="defter"')}</div><div id="t_hesl">${hesapKutular()}</div>${yerelVar("yazdir") ? `<div class="grp" style="margin-top:14px">${satir("sayfa", "yazici", "Raf etiketi bas", K.etiket.length ? K.etiket.length + " etiket hazır" : "Fiyat etiketlerini A4 kâğıda diz", 'data-v="etiket"')}</div>` : ""}`;

// ---- satırlı ekranlar ----------------------------------------------------------------------------------------------------------
const ug = (i, k, ad, kip, v) => `<label class="alan"><span>${ad}</span><input id="u_${i}_${k}" data-g="urun" data-i="${i}" data-k="${k}" value="${kac(v == null ? "" : v)}" inputmode="${kip}" autocomplete="off"></label>`;
const OZEL4 = {};
OZEL4.hangi = (p, h) => `${ust(h.ad, yuv("hsifir", "yenile", "Baştan"))}<p class="not">Birimi seçersen 500 gram ile 1 kiloyu, 330 ml ile 1 litreyi de karşılaştırır. Seçmezsen hepsini aynı birimle yaz.</p>${p.v.u.map((u, i) => `<div class="urk">${ug(i, "a", "Ürün " + (i + 1), "text", u.a)}<div class="ury">${ug(i, "f", "Fiyat (₺)", "decimal", u.f)}${ug(i, "m", "Miktar", "decimal", u.m)}<label class="alan"><span>Birim</span><select id="u_${i}_b" data-d="urunb" data-i="${i}">${Object.keys(BRM).map(k => `<option value="${k}" ${k === (u.b || "") ? "selected" : ""}>${k ? BRM[k][0] : "Yok"}</option>`).join("")}</select></label></div></div>`).join("")}${p.v.u.length < 6 ? '<button class="bag" data-a="urunek">Bir ürün daha</button>' : ""}<div id="t_snc">${sonucCiz(p)}</div>`;
OZEL4.toptanci = (p, h) => `${ust(h.ad, yuv("hsifir", "yenile", "Baştan"))}<p class="not">Fiyatların hepsi KDV dahil ya da hepsi hariç olsun. İskonto ve mal fazlası yoksa boş bırak.</p>${p.v.u.map((u, i) => `<div class="urk"><div class="ury">${ug(i, "a", (i + 1) + ". toptancı", "text", u.a)}${ug(i, "f", "Liste fiyatı (₺)", "decimal", u.f)}</div><div class="ury">${ug(i, "isk", "İskonto (10+5)", "text", u.isk)}${ug(i, "mf", "Mal fazlası (12+1)", "text", u.mf)}</div></div>`).join("")}${p.v.u.length < 6 ? '<button class="bag" data-a="urunek">Bir toptancı daha</button>' : ""}<label class="alan"><span>Kaç tane alacaksın (istersen)</span><input id="h_adet" data-g="hal" data-k="adet" value="${kac(p.v.adet || "")}" inputmode="decimal" autocomplete="off"></label><div id="t_snc">${sonucCiz(p)}</div>`;
OZEL4.ortalama = (p, h) => `${ust(h.ad, yuv("hsifir", "yenile", "Baştan"))}<p class="not">Elindeki malı ve yeni aldığını yaz; hepsinin ortalama maliyetini bulur.</p>${p.v.u.map((u, i) => `<div class="ury">${ug(i, "n", i ? "Yeni alış: miktar" : "Eldeki: miktar", "decimal", u.n)}${ug(i, "f", "Birim fiyatı (₺)", "decimal", u.f)}</div>`).join("")}${p.v.u.length < 6 ? '<button class="bag" data-a="urunek">Bir alış daha</button>' : ""}<div id="t_snc">${sonucCiz(p)}</div>`;

// ---- sonucu resim olarak paylaş ---------------------------------------------------------------------------------------------
/** Sonuç kartını 1080 piksel genişliğinde resme çizer; PNG veri adresi döner. */
function sonucResim(p) {
  const r = p.r, G = 1080, K0 = 64, sat = r.sat.slice(0, 14), Y = 150 + (p.ad ? 76 : 0) + 250 + sat.length * 84 + 120, c = document.createElement("canvas"), x = c.getContext("2d"); c.width = G; c.height = Y;
  const yaz = (m, sx, sy, boy, kalin, renk, hiza, en) => { let b = boy; x.textAlign = hiza || "left"; x.fillStyle = renk; do { x.font = `${kalin} ${b}px Roboto, "Noto Sans", sans-serif`; b -= 2; } while (en && x.measureText(m).width > en && b > 20); x.fillText(m, sx, sy); return x.measureText(m).width; };
  x.fillStyle = "#0F3D2E"; x.fillRect(0, 0, G, Y); x.fillStyle = "#F4A72C"; x.fillRect(0, 0, G, 14); let y = 104;
  yaz(HESAP[p.t].ad, K0, y, 40, 500, "#B7D2C6", "left", G - 2 * K0); if (p.ad) { y += 76; yaz(p.ad, K0, y, 56, 700, "#fff", "left", G - 2 * K0); }
  y += 96; yaz(r.ad, K0, y, 40, 400, "#CFE3DA", "left", G - 2 * K0); y += 136; yaz(r.yazi || pr(r.tutar), K0, y, 128, 700, r.kotu ? "#FFD07A" : "#fff", "left", G - 2 * K0); y += 50;
  for (const s of sat) { x.fillStyle = "rgba(255,255,255,.18)"; x.fillRect(K0, y, G - 2 * K0, 2); y += 58; const w = yaz(String(s[1]), G - K0, y, 40, 700, "#fff", "right", 620); yaz(String(s[0]), K0, y, 36, 400, "#CFE3DA", "left", G - 2 * K0 - w - 30); y += 26; }
  yaz("Esnaf Hesap Makinesi · " + tarihYaz(Date.now(), true), K0, Y - 48, 30, 400, "#8FB3A4", "left", G - 2 * K0); return c.toDataURL("image/png");
}

// ---- günün ve ayın dökümü -------------------------------------------------------------------------------------------------------
function gunMetni(x) { const h = gunHesap(x), s = [["Sabah kasada", x.bas], ["Nakit satış", x.nak], ["Kartla satış", x.kart], ["Günün cirosu", h.ciro], ["Kasadan çıkan", x.gid], ["Kasada olması gereken", h.ols], ["Akşam sayılan", x.say], ["Yarına bırakılan", x.kal]].filter(q => q[1] != null).map(q => q[0] + ": " + pr(q[1])); return [gunAd(x.g) + " kasa kapanışı"].concat(s, h.fark == null ? [] : [farkYaz(h.fark)], x.not ? ["Not: " + x.not] : []).join("\n"); }
function ayHtml(l, ad) {
  const o = ayOzet(l), n = v => v == null ? "" : sayi(v, 2), s = l.slice().sort((a, b) => a.g < b.g ? -1 : 1);
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Kasa defteri</title><style>@page{size:A4;margin:12mm}body{font-family:Roboto,Arial,sans-serif;color:#000;font-size:10pt}h1{font-size:15pt;margin:0 0 3mm}table{width:100%;border-collapse:collapse}th,td{border:.2mm solid #000;padding:1.4mm 1.6mm;text-align:right}th{font-size:8.5pt;background:#eee}td:first-child,th:first-child,td:last-child,th:last-child{text-align:left}tfoot td{font-weight:700}p{margin:3mm 0 0;font-size:9pt}</style></head><body><h1>Kasa defteri, ${kac(ad)}</h1><table><thead><tr><th>Gün</th><th>Sabah</th><th>Nakit</th><th>Kart</th><th>Ciro</th><th>Çıkan</th><th>Sayılan</th><th>Fark</th><th>Not</th></tr></thead><tbody>${s.map(x => { const h = gunHesap(x); return `<tr><td>${new Date(gunZ(x.g)).toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "short" })}</td><td>${n(x.bas)}</td><td>${n(x.nak)}</td><td>${n(x.kart)}</td><td>${n(h.ciro)}</td><td>${n(x.gid)}</td><td>${n(x.say)}</td><td>${n(h.fark)}</td><td>${kac(x.not || "")}</td></tr>`; }).join("")}</tbody><tfoot><tr><td>Toplam</td><td></td><td>${n(o.nak)}</td><td>${n(o.kart)}</td><td>${n(o.ciro)}</td><td>${n(o.gid)}</td><td></td><td>${n(o.fark)}</td><td></td></tr></tfoot></table><p>${o.gun} gün satış yazıldı${o.gun ? ", günlük ortalama " + pr(o.ciro / o.gun) : ""}. Kasası eksik çıkan gün: ${o.eksik}.</p></body></html>`;
}

const EK4_EYLEM = {
  gac: d => { const x = K.gecmis.find(q => q.id === d.v); if (x) sayfaAc("hesap", { t: x.t, v: Object.assign(kopyaV(HESAP[x.t].ilk), kopyaV(x.v)), gid: x.id }); },
  gsil: d => { const e = K.gecmis; K.gecmis = e.filter(x => x.id !== d.v); kaydet(); ciz(); serit("Silindi", "Geri al", () => { K.gecmis = e; kaydet(); ciz(); }); },
  gtemiz: () => { const e = K.gecmis; K.gecmis = []; kaydet(); ciz(); serit("Son hesaplar temizlendi", "Geri al", () => { K.gecmis = e; kaydet(); ciz(); }); },
  hresim: () => { const p = suan(); if (!p || !p.r || p.r.hata) return; let u = ""; try { u = sonucResim(p); } catch (x) {} if (!u || yerel("resim", (p.ad || HESAP[p.t].ad).replace(/[^\wığüşöçİĞÜŞÖÇ ]+/g, " ").trim().slice(0, 40) + ".png", u, true) === false) serit("Resim hazırlanamadı. “Paylaş” ile yazı olarak gönder."); },
  dgpay: () => { const x = kapanisOku(suan().v); if (DALAN.every(([k]) => x[k] == null)) { serit("Önce tutarları yaz"); return; } yerel("paylas", gunMetni(x)); },
  dyaz: () => { if (!S.dl || !S.dl.length) return; if (yerel("yazdir", "Kasa defteri " + S.dl[0].g.slice(0, 7), ayHtml(S.dl, new Date(gunZ(S.dl[0].g)).toLocaleDateString("tr-TR", { month: "long", year: "numeric" }))) === false) serit("Yazdırma ekranı açılamadı"); },
  etiptal: () => { S.etd = null; S.etf = null; ciz(); }
};
const EK4_GIRDI = { f_hara: x => { S.hara = x.value; $("#t_hesl").innerHTML = hesapKutular(); }, etf: x => { if (!S.etf) S.etf = {}; S.etf[x.id.slice(3)] = x.value; } };
const EK4_DEGIS = { urunb: x => { suan().v.u[x.dataset.i].b = x.value; sonucYaz(); }, f_eb: x => { if (!S.etf) S.etf = {}; S.etf.b = x.value; } };
/** Bozuk ya da daha yeni bir sürümden gelen kayıt uygulamayı açılmaz hale getirmesin. */
function esnafDuzelt() {
  const dz = x => Array.isArray(x) ? x : [], nes = x => x && typeof x === "object" && !Array.isArray(x);
  K.kayit = dz(K.kayit).filter(x => nes(x) && HESAP[x.t] && nes(x.v) && x.id != null).map(x => Object.assign(x, { id: String(x.id), ad: String(x.ad || HESAP[x.t].ad), z: Number(x.z) || Date.now() }));
  K.gecmis = dz(K.gecmis).filter(x => nes(x) && HESAP[x.t] && nes(x.v) && x.id != null).map(x => Object.assign(x, { id: String(x.id), z: Number(x.z) || Date.now() })).slice(0, GECMIS_EN);
  for (const x of K.kayit.concat(K.gecmis)) { if (HESAP[x.t].ozel && x.t !== "kasa" && !(Array.isArray(x.v.u) && x.v.u.every(nes) && x.v.u.length)) x.v.u = [{}, {}]; if (x.t === "kasa" && !nes(x.v.n)) x.v.n = {}; }
  K.serit = dz(K.serit).filter(x => nes(x) && typeof x.s === "number" && isFinite(x.s)).map(x => ({ a: String(x.a || ""), s: x.s }));
  K.etiket = dz(K.etiket).filter(x => nes(x) && x.a != null && sayiOku(x.f) > 0); if (!ETB[K.etb]) K.etb = "kucuk"; K.ety = String(K.ety || "");
  K.defter = dz(K.defter).filter(x => nes(x) && /^\d{4}-\d\d-\d\d$/.test(x.g)); if (!nes(K.ilk)) K.ilk = {};
  if (!nes(K.ayar)) K.ayar = {}; K.ayar.oran = dz(K.ayar.oran).filter(o => typeof o === "number" && o > 0 && o < 100).slice(0, 4); if (!K.ayar.oran.length) K.ayar.oran = [1, 10, 20]; if (!K.ayar.oran.includes(K.ayar.kdv)) K.ayar.kdv = K.ayar.oran.includes(10) ? 10 : K.ayar.oran[0];
}
