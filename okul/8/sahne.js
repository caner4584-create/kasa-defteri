"use strict";
/* Canvas oyunlarının ortak yarısı: sabit ölçülü tahta ekrana sığdırılır, durum canvas'tan bağımsızdır (yeniden çizim oyunu bozmaz). */
/** Oyunun kendi kaydı: K.bilgi altında durur, eski yedeklerle uyumludur. */
const nesB = id => { if (!duzNesne(K.bilgi[id])) K.bilgi[id] = {}; return K.bilgi[id]; };
const yildB = (id, a) => { const v = nesB(id)[a]; return v >= 1 && v <= 3 ? v : 0; };
/** Bölümün en iyi yıldızını saklar, turu bitirir. */
function bolumBitti(id, a, n, not) { if (n > yildB(id, a)) nesB(id)[a] = n; turBitti(id, n, not); }
/** Takılan çocuk orada kalmasın: yıldız alınamayan bölüm üç kez açılınca sıradaki de açılır. Deneme sayısı K.bilgi.deneme'de; hiçbir yerde gösterilmez. */
const DENEEN = 3, bolumDene = a => { const b = nesB("deneme"); b[a] = Math.min(9, (b[a] > 0 ? b[a] : 0) + 1); kaydet(); };
const bolumAcik = (id, i) => !!(!i || yildB(id, i - 1) || yildB(id, i) || nesB("deneme")[id + ":" + (i - 1)] >= DENEEN);
const bolumIz = (id, i) => yildB(id, i) ? "" : `data-bl="${id}:${i}"`;
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-bl]"); if (b && !b.disabled) bolumDene(b.dataset.bl); }, true);
/** Bölüm düğmeleri; önceki bitmeden (ya da üç kez denenmeden) sonraki açılmaz. */
const bolumDug = (id, eylem, l) => `<div class="bolm">${l.map((ad, i) => { const ac = bolumAcik(id, i), y = yildB(id, i); return `<button ${bolumIz(id, i)} data-a="${eylem}" data-v="${i}" ${ac ? "" : "disabled"}><b>${i + 1}</b><span>${kac(ad)}</span><small>${ac ? [1, 2, 3].map(k => `<i class="${k <= y ? "v" : ""}">★</i>`).join("") : "kilitli"}</small></button>`; }).join("")}</div>`;
const dgm = (a, v, ad, ek) => `<button class="od ${ek || ""}" data-a="${a}" data-v="${kac(v)}">${ad}</button>`;
const htmlYaz = (s, h) => { const e = $(s); if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
/** o: {en, boy, baslik(), sag, ust(), alt(), adim(dt), ciz(g), bas/sur/birak(x, y, id), kap(), acildi()} — ölçüler tahta birimiyle. */
function sahneSayfa(ad, o) {
  const kur = () => {
    const c = $("#shk"); if (!c) return; const t = tuval(c), { g, w, h } = t, en = typeof o.en === "function" ? o.en() : o.en, boy = typeof o.boy === "function" ? o.boy() : o.boy, k = Math.min(w / en, h / boy), dx = (w - en * k) / 2, dy = (h - boy * k) / 2; let bir = 0;
    const yer = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left - dx) / k, (e.clientY - r.top - dy) / k, e.pointerId]; };
    c.onpointerdown = e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (x) {} if (o.bas) o.bas(...yer(e)); }; c.onpointermove = e => { if (o.sur) o.sur(...yer(e)); }; c.onpointerup = c.onpointercancel = e => { if (o.birak) o.birak(...yer(e)); }; c.oncontextmenu = () => false;
    if (o.kuruldu) o.kuruldu();
    dongu(dt => {
      if (Math.abs(c.parentNode.clientHeight - h) > 3 || Math.abs(c.parentNode.clientWidth - w) > 3) { kur(); return; }
      if (o.adim && !S.pencere) { bir += dt; let n = 0; while (bir >= 1 / 120 && n++ < 12) { bir -= 1 / 120; o.adim(1 / 120); } if (n > 11) bir = 0; } if (!$("#shk") || $("#shk") !== c) return;
      g.clearRect(0, 0, w, h); g.save(); g.translate(dx, dy); g.scale(k, k); g.beginPath(); g.rect(0, 0, en, boy); g.clip(); g.lineJoin = g.lineCap = "round"; o.ciz(g); g.restore(); if (o.yaz) o.yaz();
    });
  };
  SAYFA[ad] = { tam: true, ciz: () => ust(o.baslik(), `<b id="shs"></b>${o.sag || ""}`) + (o.ust ? o.ust() : "") + `<div class="sahne"><canvas id="shk"></canvas></div><div id="shalt" class="shalt">${o.alt ? o.alt() : ""}</div>`, acildi: p => { if (o.acildi) o.acildi(p); kahResim(); kur(); }, yenilendi: kur, kapandi: () => { oyunDur(); if (o.kap) o.kap(); } };
}
/** Çizim kısayolları */
const MRK = "#1D2540", dolu = (g, r, k) => { g.fillStyle = r; g.fill(); if (k !== 0) { g.strokeStyle = MRK; g.lineWidth = k || 2.5; g.stroke(); } };
const yuvC = (g, x, y, r, renk, k) => { g.beginPath(); g.arc(x, y, r, 0, 7); dolu(g, renk, k); }, kutC = (g, x, y, w, h, renk, k) => { g.beginPath(); g.rect(x, y, w, h); dolu(g, renk, k); };
const yolC = (g, l, renk, k, acik) => { g.beginPath(); l.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (!acik) g.closePath(); if (renk) dolu(g, renk, k); else { g.strokeStyle = MRK; g.lineWidth = k || 2.5; g.stroke(); } };
const yazC = (g, s, x, y, b, renk, hz) => { g.font = "800 " + b + "px system-ui,sans-serif"; g.textAlign = hz || "center"; g.textBaseline = "middle"; g.fillStyle = renk || MRK; g.fillText(s, x, y); };
