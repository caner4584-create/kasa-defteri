"use strict";
/* Tatlı Hoparlör arayüz 5: "Şarkıyı bil" oyunu. ek.js'ten sonra, uyg.js'ten önce yüklenir. */
// ---- kaynak: adı farklı en az dört şarkısı olan sevilenler ve listeler; radyo ve hazır ses sayılmaz ----------------------------
const bilL = l => { const v = new Set(); return l.filter(o => { const a = kucuk(o.ad || "").trim(); if (o.tur === "radyo" || o.tur === "tik" || !a || v.has(a)) return false; v.add(a); return true; }); };
const bilN = () => neler().map(x => [x[0], x[1], bilL(x[2])]).filter(x => x[2].length > 3);
const karis = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
/** Sıradaki şarkıyı çalar; tek başına oynarken üç yanlış ad daha seçer. */
function bilTur() {
  const s = S.sb; s.i++; s.sec = ""; if (s.i >= s.l.length) { bilSon(); return; } const o = s.l[s.i]; s.d = "cal"; s.ad = karis([o.ad].concat(karis(s.hep.filter(x => x.id !== o.id)).slice(0, 3).map(x => x.ad)));
  komut("cal", { sira: [kis(o)], no: 0 }); D.cal = true; ciz();
}
const bilSon = () => { S.sb.d = "bitti"; komut("dur"); D.cal = false; ciz(); };
/** Oyundan önceki sıra geri gelir; o sırada çalmıyorduysa durdurulur (komutlar sırasız işlenebildiği için aralıklı). */
function bilGeri(e) { if (!e) return; if (!e.sira.length) { komut("bosalt"); return; } komut("cal", { sira: e.sira, no: e.no }); if (!e.cal) setTimeout(() => komut("dur"), 500); }
const bilPuan = s => s.kim.length ? `<div class="kart denet">${s.kim.map((o, i) => [o, s.puan[i]]).sort((a, b) => b[1] - a[1]).map(x => `<div class="den"><span><b>${kac(x[0])}</b></span><small>${x[1]} puan</small></div>`).join("")}</div>` : `<p class="ort" id="t_bils">${s.tur} şarkıda ${s.dogru} doğru</p>`;
EV.sayfalar.bil = {
  acildi() { yerel("ekranAcik", true); }, kapandi() { const e = S.sb && S.sb.eski; S.sb = null; yerel("ekranAcik", false); bilGeri(e); },
  ciz: () => {
    const s = S.sb = S.sb || { d: "hazir", dis: [] }, n = bilN(), bas = ust("Şarkıyı bil"), bit = '<button class="bag tek" data-a="bilbit">Oyunu bitir</button>';
    if (s.d === "hazir") { if (!n.length) return bas + bos("nota", "Önce şarkı topla", "Sevilenlerde ya da bir listende adı farklı en az dört şarkı olsun.", '<button class="ana" data-a="sekme" data-v="muzik">Müziğe git</button>'); if (!n.some(x => x[0] === s.ne)) s.ne = n[0][0];
      return `${bas}<div class="kart"><p>Şarkı çalar, adını ilk bilen puan alır. Oyuncu seçmezsen tek başına oynarsın: dört addan birini seçersin.</p></div><h2 class="bs">Hangi şarkılar?</h2>${cipler("bilne", n.map(x => [x[0], x[1] + " (" + x[2].length + ")"]), s.ne)}<h2 class="bs">Oyuncular</h2>${K.oyuncu.length ? cokSec("biloyn", K.oyuncu.map(o => [o, o]), K.oyuncu.filter(o => !s.dis.includes(o))) : ""}<form id="g_bilo" class="yan-yana">${alan("f_bilo", "Oyuncu ekle", "", 'maxlength="20"')}<button class="iki">Ekle</button></form><button class="ana genis" data-a="bilbas">Başla</button><p class="not">Şarkının adı bildirimde ve öteki cihazların ekranında görünür; oynarken onlara bakmayın. Oyun bitince önceki sıran geri gelir.</p>`; }
    if (s.d === "bitti") return `${bas}<div class="buyukluk otur"><b>Oyun bitti</b></div>${bilPuan(s)}<button class="ana genis" data-a="bilyeni">Yeniden oyna</button>`;
    const no = `<p class="not ort">${s.i + 1}. şarkı, ${s.l.length} şarkıdan</p>`, o = s.l[s.i];
    if (s.d === "cal") return `${bas}${no}<div class="buyukluk dans"><b>Bu hangi şarkı?</b></div>${s.kim.length ? '<button class="ana genis" data-a="bilgoster">Cevabı göster</button>' : `<div class="bilad">${s.ad.map(a => `<button data-a="bilsec" data-v="${kac(a)}">${kac(a)}</button>`).join("")}</div><button class="bag tek" data-a="bilgoster">Bilemedim, göster</button>`}${bit}`;
    return `${bas}${no}<div class="buyukluk otur bilc"><b>${kac(o.ad)}</b>${s.kim.length ? o.kim ? `<span>${kac(o.kim)}</span>` : "" : `<span>${s.sec === o.ad ? "Doğru!" : "Bilemedin"}</span>`}</div>${s.kim.length ? `<h2 class="bs">Kim bildi?</h2><div class="cumle">${s.kim.map((x, i) => `<button data-a="bilpuan" data-v="${i}">${kac(x)}</button>`).join("")}</div><button class="iki genis" data-a="bilyok">Kimse bilemedi, sonraki</button>` : `${bilPuan(s)}<button class="ana genis" data-a="bilyok">Sonraki şarkı</button>`}${bit}`;
  }
};
Object.assign(EV.eylem, {
  bilne: d => { S.sb.ne = d.v; ciz(); }, biloyn: d => { degistir(S.sb.dis, d.v); ciz(); }, bilyeni: () => { S.sb.d = "hazir"; ciz(); }, bilyok: () => bilTur(),
  bilbas: () => {
    const s = S.sb, n = bilN().find(x => x[0] === s.ne); if (!n) return; const kim = K.oyuncu.filter(o => !s.dis.includes(o)); if (kim.length === 1) { serit("En az iki oyuncu seç ya da hiç seçme"); return; }
    if (!s.eski) s.eski = { sira: D.sira.map(kis), no: Math.max(0, D.no), cal: !!D.cal }; Object.assign(s, { hep: n[2], l: karis(n[2]).slice(0, 20), i: -1, kim, puan: kim.map(() => 0), dogru: 0, tur: 0 }); bilTur();
  },
  bilgoster: () => { const s = S.sb; if (s.d !== "cal") return; s.d = "cevap"; s.tur++; ciz(); }, bilsec: d => { const s = S.sb; if (s.d !== "cal") return; s.sec = d.v; s.d = "cevap"; s.tur++; if (d.v === s.l[s.i].ad) s.dogru++; ciz(); },
  bilpuan: d => { S.sb.puan[Number(d.v)]++; bilTur(); }, bilbit: () => bilSon()
});
EV.gonder.g_bilo = () => { const a = deger("f_bilo").trim(); if (!a || K.oyuncu.includes(a)) return; K.oyuncu.push(a); K.oyuncu = K.oyuncu.slice(0, 20); kaydet(); document.activeElement.blur(); ciz(); };

// ---- yana kayan seçeneklerde dokunulan bütünüyle görünsün -----------------------------------------------------------------------
document.addEventListener("click", v => { const b = v.target.closest && v.target.closest(".cip.kay button"); if (!b) return; const a = b.dataset.a; setTimeout(() => { const s = $(`.cip.kay [data-a="${a}"].sec`); if (!s) return; const k = s.parentNode, r = s.getBoundingClientRect(); if (r.right > innerWidth - 12) k.scrollLeft += r.right - innerWidth + 28; else if (r.left < 12) k.scrollLeft -= 28 - r.left; }, 0); });

// ---- listenin adlarını paylaşma ve kopyalama ------------------------------------------------------------------------------------
Object.assign(EV.eylem, {
  lpaylas: () => { const l = suL(), n = l.l.length; pencereKapat(); if (n) yerel("paylas", l.ad + "\n\n" + l.l.slice(0, 300).map((o, i) => i + 1 + ". " + o.ad + (o.kim ? " - " + o.kim : "")).join("\n") + (n > 300 ? "\n… ve " + (n - 300) + " parça daha" : "")); },
  lkopya: () => { const l = suL(), y = { id: idY(), ad: l.ad.slice(0, 32) + " kopyası", l: JSON.parse(JSON.stringify(l.l)) }; pencereKapat(); geriIs(["liste"], () => { K.liste.splice(K.liste.findIndex(x => x.id === l.id) + 1, 0, y); S.yol = []; S.sekme = "muzik"; }, y.ad + " eklendi"); }
});
