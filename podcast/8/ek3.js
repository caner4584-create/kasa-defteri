"use strict";
/* Tatlı Podcast — bölüm içinde arama, zaman notları, sırayı düzenleme, aylık süre ve kazanılan zaman, hoparlörlerde çalma. uyg.js'ten çağrılır; yeni köprü işleri yöntemin varlığıyla sınanır. */

const sesIsi = () => KOPRU > 5, hopVar = () => typeof Y.hoparlorVar === "function" && yerel("hoparlorVar") === true;

// ---- bölümün içinde arama ve zaman notları -----------------------------------------------------------------------
/** Not satırları, konular ve yer imleri içinde arar; her sözcük geçmeli. Dönen: [{t: saniye | null, tur, m}]. Ses yazıya dökülmez, konuşmanın içi aranmaz. */
function bolumIci(q, satir, sure, imler) {
  const s = sade(q).split(/\s+/).filter(Boolean), uyar = m => { const d = sade(m); return s.every(x => d.includes(x)); }, l = [], v = new Set(); if (!s.length) return l;
  const ekle = (t, tur, m) => { const k = t + "|" + m; if (!v.has(k)) { v.add(k); l.push({ t, tur, m }); } };
  for (const i of imler) if (uyar(i.n || "")) ekle(i.t, "Yer imi", i.n);
  const met = duz(satir), kon = konular(met, sure); for (const k of kon) if (uyar(k.ad)) ekle(k.t, "Konu", k.ad);
  for (const x of met.split("\n")) {
    if (!x.trim() || !uyar(x)) continue; ZAMAN.lastIndex = 0; const m = ZAMAN.exec(x), t = m ? saniye(m[2]) : null;
    if (t != null && kon.some(k => k.t === t)) continue; ekle(t == null || sure && t >= sure ? null : t, "Not", x.trim().slice(0, 300));
  }
  return l.sort((a, b) => (a.t == null) - (b.t == null) || (a.t || 0) - (b.t || 0)).slice(0, 60);
}
function iceAc(b) {
  if (!b) return; S.ib = b; S.iceS = satirlara(yerel("aciklama", b.pod, b.id) || b.o || "");
  pencere("ice", `<h2>Bölümün içinde ara</h2><p>Bölüm notunda, konularda ve yer imlerinde arar. Konuşmanın içini arayamaz.</p><input id="f_ice" type="search" autocomplete="off" placeholder="Konu, konuk, sözcük" aria-label="Bölümün içinde ara"><div id="iceL" aria-live="polite"></div>`); $("#f_ice").focus();
}
function iceCiz() {
  const q = $("#f_ice").value, b = S.ib, l = bolumIci(q, S.iceS, sureS(b), K.im.filter(x => x.b.id === b.id));
  $("#iceL").innerHTML = !q.trim() ? "" : l.length ? l.map(x => x.t == null ? `<p class="icy">${e(x.m)}</p>` : `<button class="kn" data-a="an" data-t="${x.t}"><small>${saat(x.t)}</small><span>${e(x.m)}<em>${x.tur}</em></span></button>`).join("") : '<p class="not">Bulunamadı.</p>';
}
const imlerim = b => K.im.filter(x => x.b.id === b.id).sort((x, y) => x.t - y.t);
/** O anı kaydeder ve notu hemen yazdırır; yazarken bölüm çalmayı sürdürür. */
function zamanNot() { const b = simdiB(); if (!b) return; const t = Math.floor(simdiki() / 1000); imEkle(); $("#serit").hidden = true; const im = K.im.find(x => x.b.id === b.id && Math.abs(x.t - t) < 5); if (im) { imAc(im); $("#f_not").focus(); } }
const notMetni = b => b.podAd + "\n" + b.ad + "\n\n" + imlerim(b).map(x => saat(x.t) + "  " + (x.n || "(notsuz)")).join("\n");
/** Tam ekrandaki işler sırası. */
function tamIsler(b) {
  return `<div class="cip tis">${S.ac.length || imlerim(b).length ? '<button data-a="ice">Bölümde ara</button>' : ""}<button data-a="zamannot">Şu ana not yaz</button>${imlerim(b).length ? '<button data-a="notpaylas">Notlarımı paylaş</button>' : ""}${hopVar() && !cvAcik(b.pod) ? K.hop === b.id ? '<button data-a="hopal">Hoparlörden geri al</button>' : '<button data-a="hopcal">Hoparlörlerde çal</button>' : ""}</div>`;
}

// ---- hoparlörler ---------------------------------------------------------------------------------------------------
const tamYenile = () => { S.tamId = ""; if (S.tam) { tamCiz(); tikla(); } };
window.hoparlorSonuc = y => { const b = simdiB(); if (y && y.tamam && b) { K.hop = b.id; kaydet(); tamYenile(); serit(y.ekran ? "Tatlı Hoparlör açılıyor, bu telefon sustu" : "Hoparlörlerde çalıyor, bu telefon sustu"); } else serit("Hoparlörlere yollanamadı"); };
window.hoparlorAlindi = ok => { delete K.hop; kaydet(); konumOku(); tamYenile(); serit(ok ? "Hoparlördeki yerinden sürüyor" : "Hoparlörlerde bu bölüm çalmıyor"); };

// ---- sıra -------------------------------------------------------------------------------------------------------------
const SIRALAR = [["kisa", "Kısalar önce"], ["eski", "Eskiden yeniye"], ["yeni", "Yeniden eskiye"], ["pod", "Podcast'e göre"]];
/** Çalanı yerinde bırakır, ardındakileri dizer. Süresi ya da tarihi yazmayan sona gider. */
function siraDiz(l, nasil) {
  const kalan = b => sureS(b) ? Math.max(0, sureS(b) - konumMs(b) / 1000) : Infinity, ar = (x, y) => x === y ? 0 : x < y ? -1 : 1, i = new Map(l.map((b, n) => [b.id, n]));
  const f = { kisa: (a, b) => ar(kalan(a), kalan(b)), eski: (a, b) => ar(a.t || Infinity, b.t || Infinity), yeni: (a, b) => ar(-(a.t || 0), -(b.t || 0)), pod: (a, b) => String(a.podAd).localeCompare(String(b.podAd), "tr") || ar(a.t || Infinity, b.t || Infinity) }[nasil];
  return l.slice(0, 1).concat(l.slice(1).sort((a, b) => f(a, b) || i.get(a.id) - i.get(b.id)));
}
const siraDugme = () => Q.liste.length > 2 ? `<section class="cip kay" role="group" aria-label="Sırayı diz">${SIRALAR.map(x => `<button data-a="srdiz" data-n="${x[0]}">${x[1]}</button>`).join("")}</section>` : "";
/** Sırayı değiştirir ve geri alınabilir yapar. Bu arada bölüm değişmişse geri alma yalnız duranları eski yerine koyar. */
function siraDegis(yeni, soz) {
  const eski = Q.liste.slice(1).map(b => b.id); Q.liste = yeni; siraYaz(); siraAc(); ciz();
  serit(soz, "Geri al", () => { kuyrukOku(); const n = b => { const i = eski.indexOf(b.id); return i < 0 ? 1e4 : i; }; Q.liste = Q.liste.slice(0, 1).concat(Q.liste.slice(1).sort((a, b) => n(a) - n(b))); siraYaz(); if (S.pencere === "sira") siraAc(); ciz(); });
}

// ---- dinleme istatistiği ---------------------------------------------------------------------------------------------
/** s: {"2026-12-26": saniye…}. Son 12 ay, eskiden yeniye: [{y, a, sn}]; baştaki boş aylar atılır. */
function aylar(s) {
  const n = new Date(), l = []; for (let i = 11; i >= 0; i--) { const t = new Date(n.getFullYear(), n.getMonth() - i, 1); l.push({ y: t.getFullYear(), a: t.getMonth(), sn: 0 }); }
  for (const k of Object.keys(s)) { const p = k.split("-").map(Number), x = l.find(z => z.y === p[0] && z.a === p[1] - 1); if (x) x.sn += Number(s[k]) || 0; }
  while (l.length && !l[0].sn) l.shift(); return l;
}
function ayCiz(s) {
  const l = aylar(s), en = Math.max.apply(null, l.map(x => x.sn).concat([1])), z = sesIsi() ? cozJ(yerel("kazanc"), {}) : {}, hz = (Number(z.h) || 0) / 1000, ss = (Number(z.s) || 0) / 1000; let h = "";
  if (hz + ss >= 60) h += baslik("Kazandığın zaman") + `<p class="not">${[hz >= 60 ? "Hızlı dinleyerek " + sureYaz(hz) : "", ss >= 60 ? "sessizlikleri atlayarak " + sureYaz(ss) : ""].filter(Boolean).join(", ").replace(/^s/, "S")}. Bu telefonda, bu özellik geldiğinden beri.</p>`;
  if (l.length > 1) h += baslik("Aylara göre") + `<div class="ayl">${l.slice().reverse().map(x => `<div><small>${AYLAR[x.a]}${x.y !== new Date().getFullYear() ? " " + x.y : ""}</small><span><i style="width:${x.sn ? Math.max(1, Math.round(100 * x.sn / en)) : 0}%"></i></span><b>${sureYaz(x.sn) || "0 dk"}</b></div>`).join("")}</div>`;
  return h;
}

// ---- ses ayarları -------------------------------------------------------------------------------------------------------
const sesAyar = () => sesIsi() ? anahtar("f_sessiz", "Uzun sessizlikleri atla", "Yalnız indirilen bölümlerde. Değişken bit hızlı MP3'lerde çalışmaz", K.ayar.sessiz) + anahtar("f_esit", "Konuşma sesini eşitle", "Kısık konuşanı yükseltir, bağıranı kısar", K.ayar.esit) : "";
