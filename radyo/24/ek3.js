"use strict";
/* Tatlı Radyo — arayüz 24'ün ekleri: şarkıların gün gün listesi ("bunu nerede duymuştum") ve günlük akış (saatine göre radyo).
   uyg.js'ten önce yüklenir; oradaki K, S, e, ik… çalışırken bulunur. APK gerekmez. */

// ---- şarkı günlüğü: K.sg = {z: son bakılan an, l: [[an, şarkı, radyo]] eskiden yeniye} ------------------------------------
const SG_KAC = 2500, SG_TEKRAR = 15 * 60000, SG_GOSTER = 120, SG_DILIM = ["Sabah", "Öğle", "Akşam", "Gece"];
const sgKayit = x => Array.isArray(x) && +x[0] > 0 && +x[0] < 8e15 && typeof x[1] === "string" && x[1].trim();
function sgTemizle(v) {
  const a = v.sg && typeof v.sg === "object" ? v.sg : {}; v.sg = { z: +a.z || 0, l: (Array.isArray(a.l) ? a.l : []).filter(sgKayit).map(x => [+x[0], x[1].slice(0, 200), String(x[2] || "").slice(0, 80)]).sort((x, y) => x[0] - y[0]).slice(-SG_KAC) };
  const k = v.akis && typeof v.akis === "object" ? v.akis : {}; v.akis = { acik: k.acik === true, l: (Array.isArray(k.l) ? k.l : []).filter(x => x && typeof x === "object" && x.saat >= 0 && x.saat < 24 && x.dk >= 0 && x.dk < 60 && istasyonMu(x.ist)).slice(0, AKIS_KAC).map((x, i) => { const g = Math.floor(+x.gunler); return { id: typeof x.id === "string" && x.id ? x.id : "k" + i, saat: Math.floor(+x.saat), dk: Math.floor(+x.dk), gunler: g > 0 && g < 128 ? g : 127, ist: tipDuzelt(x.ist) }; }) };
}
/** Telefondaki "son çalanlar" 200'de kesilir; yenileri günlüğe geçirir. Radyonun kendi adı ve anonsu yazılmaz, 15 dakika içindeki tekrar bir kez durur. */
function sgTopla() {
  const l = cozJ(yerel("sarkilar"), []); if (!Array.isArray(l)) return; const g = K.sg; let en = g.z, n = 0;
  for (const x of l.slice().reverse()) {
    if (!x || typeof x.s !== "string" || !(+x.z > g.z)) continue; en = Math.max(en, +x.z); const s = x.s.trim().slice(0, 200), i = String(x.i || "").slice(0, 80), p = sarkiBol(s), r = duz(i); if (s.length < 4 || (p ? duz(p[0]) === r : r && duz(s).includes(r))) continue;
    const k = sarkiSade(s); if (g.l.slice(-12).some(y => +x.z - y[0] < SG_TEKRAR && y[2] === i && sarkiSade(y[1]) === k)) continue; g.l.push([+x.z, s, i]); n++;
  }
  if (en === g.z) return; g.z = en; if (n) g.l = g.l.sort((a, b) => a[0] - b[0]).slice(-SG_KAC); kaydet();
}
const sgBasi = (n, t) => { const d = new Date(t || Date.now()); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - n).getTime(); };
const sgGunAd = z => z >= sgBasi(0) ? "Bugün" : z >= sgBasi(1) ? "Dün" : new Date(z).toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long", ...(new Date(z).getFullYear() !== new Date().getFullYear() ? { year: "numeric" } : {}) });
/** Aranan sözlerin hepsi şarkıda ya da radyo adında geçmeli; yeniden eskiye. */
function sgSuz() {
  const q = duz(S.sgAra || "").split(/\s+/).filter(Boolean), g = S.sgGun || "", d = S.sgDilim, a = g === "bu" ? sgBasi(0) : g === "dun" ? sgBasi(1) : g === "hf" ? sgBasi(6) : 0, b = g === "dun" ? sgBasi(0) : Infinity;
  return K.sg.l.filter(x => x[0] >= a && x[0] < b && (d == null || dilim(x[0]) === d) && (!q.length || (m => q.every(k => m.includes(k)))(duz(x[1] + " " + x[2])))).reverse();
}
const sgCip = (a, l, v) => `<div class="turler sgc">${l.map(x => `<button data-a="${a}" data-v="${x[0]}" aria-pressed="${String(x[0]) === String(v)}">${x[1]}</button>`).join("")}</div>`;
function sgListe() {
  const l = sgSuz(), n = S.sgKac || SG_GOSTER; let gun = ""; if (!l.length) return `<p>${K.sg.l.length ? "Buna uyan şarkı yok. Günü ya da saati genişlet." : ""}</p>`;
  return `<p class="kucuk sgs">${l.length} şarkı${l.length === 1 ? "" : " · en yenisi üstte"}</p>` + l.slice(0, n).map(x => { const g = sgGunAd(x[0]), bas = g !== gun ? `<div class="baslik"><h2>${e(gun = g)}</h2></div>` : ""; return bas + `<div class="satir sarki"><i class="sgz">${saatYaz(x[0])}</i><button class="ad" data-a="sgac" data-z="${x[0]}" data-m="${e(x[1])}"><b>${e(x[1])}</b><span>${e(x[2] || "Radyo adı yok")}</span></button>${begenDugme(x[1], x[2])}</div>`; }).join("")
    + (l.length > n ? `<button class="dugme hafif" data-a="sgcok" style="width:100%;margin-top:10px">Daha eskileri göster (${l.length - n})</button>` : "") + `<div class="ikili" style="margin-top:12px"><button class="dugme hafif" data-a="sgtemizle">Hepsini sil</button><button class="dugme" data-a="sgpaylas">Bu listeyi paylaş</button></div>`;
}
function sgAc() {
  const kay = S.pencere === "sarkilar" && $(".pencere") ? $(".pencere").scrollTop : 0, odak = document.activeElement && document.activeElement.id === "f_sg", bos = !K.sg.l.length, yer = odak ? $("#f_sg").selectionStart : 0;
  pencere("sarkilar", `<h2>Şarkılar</h2>${sarkiSekmeler()}${bos ? "<p>Radyo dinledikçe çalan şarkılar gün gün burada birikir. “Bunu nerede duymuştum?” dersen günü, saati ya da aklında kalan sözü seçip bulursun.</p><p class=\"kucuk\">Şarkı adını göndermeyen radyolar yazılamaz.</p>" : `<label class="kutu sarkiara">${ik("ara")}<input id="f_sg" type="search" enterkeyhint="search" placeholder="Şarkı, sanatçı ya da radyo" aria-label="Şarkı günlüğünde ara" value="${e(S.sgAra || "")}" autocomplete="off"></label>${sgCip("sggun", [["", "Bütün günler"], ["bu", "Bugün"], ["dun", "Dün"], ["hf", "Son 7 gün"]], S.sgGun || "")}${sgCip("sgdilim", [["", "Her saat"], ...SG_DILIM.map((x, i) => [i, x])], S.sgDilim == null ? "" : S.sgDilim)}<div id="sgl">${sgListe()}</div>`}`);
  if (odak && $("#f_sg")) { $("#f_sg").focus(); $("#f_sg").setSelectionRange(yer, yer); } $(".pencere").scrollTop = kay;
}
/** Adıyla radyoyu bulur (senin verdiğin ad da olur); yoksa null. */
const radyoBul = ad => { const k = duz(ad || ""); return k ? [...K.fav, ...K.ozel, ...K.son, ...K.kuyruk, ...TR].find(x => duz(x.ad) === k || (K.adlar[x.id] && duz(K.adlar[x.id].asil) === k)) || null : null; };
/** Şarkının ayrıntısı: hangi radyoda, ne zaman, kaç kez duyuldu. */
function sgSarkiAc(z, m) {
  S.sgZ = +z; S.sgM = m; const k = sarkiSade(m), l = K.sg.l.filter(x => sarkiSade(x[1]) === k).reverse(), x = l.find(y => y[0] === +z) || l[0]; if (!x) return sgAc(); const r = radyoBul(x[2]);
  pencere("sgsarki", `<h2>${e(x[1])}</h2><p>${e(x[2] || "Radyo adı yok")} · ${e(sgGunAd(x[0]))} ${saatYaz(x[0])}</p>${sarkiDugme(x[1])}
    ${r ? `<button class="satir" data-a="sgradyo">${ik("cal", 1)}<span class="ad"><b>${e(r.ad)} çal</b><span>Şarkıyı duyduğun radyo, canlı yayın</span></span></button>` : ""}
    <div class="satir sarki"><span class="ad"><b>Beğendiklerimde dursun</b></span>${begenDugme(x[1], x[2])}</div>
    ${l.length > 1 ? `<div class="baslik"><h2>${l.length} kez duydun</h2></div>${l.slice(0, 30).map(y => `<div class="satir"><i class="sgz">${saatYaz(y[0])}</i><span class="ad"><b>${e(y[2] || "Radyo adı yok")}</b><span>${e(sgGunAd(y[0]))}</span></span></div>`).join("")}` : ""}
    <button class="satir" data-a="sgsil">${ik("sil")}<span class="ad"><b>Bu kaydı günlükten sil</b></span></button><div class="ikili" style="margin-top:12px"><button class="dugme" data-a="sggeri">Listeye dön</button></div>`);
}
const sgMetin = l => { let g = ""; return "Radyoda dinlediğim şarkılar\n" + l.slice(0, 300).map(x => { const a = sgGunAd(x[0]), b = a !== g ? "\n" + (g = a) + "\n" : ""; return b + saatYaz(x[0]) + " " + x[1] + (x[2] ? " (" + x[2] + ")" : ""); }).join("\n") + (l.length > 300 ? `\n… ve ${l.length - 300} şarkı daha` : ""); };

// ---- günlük akış: saati gelince çalan radyodan akıştaki radyoya geçer --------------------------------------------------------
const AKIS_KAC = 16, akisDizi = () => K.akis.l.slice().sort((a, b) => a.saat * 60 + a.dk - b.saat * 60 - b.dk);
/** t anında geçerli dilim: {b, z: başladığı an}; bir haftada hiç yoksa null. */
function akisSimdi(t) { let y = null; for (let n = 0; n < 8; n++) for (const b of K.akis.l) { const d = new Date(sgBasi(n, t)), z = new Date(d.getFullYear(), d.getMonth(), d.getDate(), b.saat, b.dk).getTime(); if (z <= t && b.gunler >> (d.getDay() + 6) % 7 & 1 && (!y || z > y.z)) y = { b, z }; } return y; }
/** Sıradaki geçiş; yoksa null. */
function akisSonra(t) { let y = null; for (let n = 0; n < 8; n++) for (const b of K.akis.l) { const d = new Date(sgBasi(-n, t)), z = new Date(d.getFullYear(), d.getMonth(), d.getDate(), b.saat, b.dk).getTime(); if (z > t && b.gunler >> (d.getDay() + 6) % 7 & 1 && (!y || z < y.z)) y = { b, z }; } return y; }
const akisCal = ist => { const l = K.fav.some(x => x.id === ist.id) ? K.fav : [ist, ...K.fav]; cal(l, l.findIndex(x => x.id === ist.id)); };
/** 15 saniyede bir ve radyodan haber gelince. Yalnız dilim saati radyo çalarken geçildiyse değişir: senin sonradan seçtiğin radyoya dokunmaz. */
function akisBak(t) {
  t = t || Date.now(); const once = S.akisZ || t; S.akisZ = t; if (!K.akis.acik || !K.akis.l.length || t < once || !caliyorMu() || D.alarm || (D.kayit && !D.kayit.planli)) return; const y = akisSimdi(t); if (!y || y.z <= once || t - y.z > 36e5) return; const s = simdi(); if (s && s.id === y.b.ist.id) return;
  S.akisGeri = s ? { l: K.kuyruk.slice(), i: K.sira, id: y.b.ist.id, z: t } : null; akisCal(y.b.ist); serit(`Günlük akış: ${y.b.ist.ad}`, s ? "Geri dön" : "", akisGeri);
}
function akisGeri() { const g = S.akisGeri; S.akisGeri = null; if (g && g.l[g.i]) cal(g.l, g.i); }
/** Akıştaki radyo açılmazsa önceki radyoya döner. */
function akisDurum(d, once) { if (once.parca !== d.parca || once.id !== d.id) setTimeout(sgTopla, 1500); const g = S.akisGeri; if (g && d.id === g.id && d.durum === "hata" && Date.now() - g.z < 120000) { serit("Akıştaki radyo açılmadı, öncekine dönüldü"); akisGeri(); return true; } return false; }
const akisOzet = () => { const a = K.akis, y = a.acik && akisSonra(Date.now()); return !a.l.length ? "Sabah haber, öğleden sonra müzik: saati gelince radyo değişsin" : !a.acik ? "Kapalı · " + a.l.length + " saat yazılı" : y ? `Sıradaki: ${akisZaman(y.z)} ${y.b.ist.ad}` : "Açık"; };
const akisZaman = z => (z < sgBasi(-1) ? "" : z < sgBasi(-2) ? "yarın " : new Date(z).toLocaleDateString("tr-TR", { weekday: "long" }) + " ") + saatYaz(z);
function akisAc() {
  const a = K.akis, l = akisDizi(), kay = S.pencere === "akis" && $(".pencere") ? $(".pencere").scrollTop : 0, y = l.length && akisSimdi(Date.now());
  pencere("akis", `<h2>Günlük akış</h2><p>Hangi saatte hangi radyo çalsın, bir kez yaz. Radyo açıkken saati gelince kendiliğinden geçer.</p>
    ${l.length ? `<button class="satir" role="switch" aria-checked="${a.acik}" data-a="akisacik"><span class="ad"><b>Saati gelince radyo değişsin</b><span>${e(akisOzet())}</span></span><span class="anahtar"></span></button>
    ${l.map(b => `<button class="satir${y && y.b === b ? " sec" : ""}" data-a="akisduz" data-id="${e(b.id)}"><i class="sgz">${iki(b.saat)}:${iki(b.dk)}</i><span class="ad"><b>${e(b.ist.ad)}</b><span>${gunYaz(b.gunler)}${y && y.b === b ? " · şu anın radyosu" : ""}</span></span></button>`).join("")}` : ""}
    <div class="ikili" style="margin-top:14px"><button class="dugme${l.length ? " hafif" : ""}" data-a="akisduz" data-id="">Saat ekle</button>${y ? `<button class="dugme" data-a="akiscal">Şimdi akışı çal</button>` : ""}</div>
    <p class="kucuk">Susmuş radyoyu açmaz; onun için “Radyoyla uyan” var. Kayıt sürerken geçmez. Telefon uygulamayı arka planda uyutursa geçiş gecikebilir ya da olmayabilir.</p>`); $(".pencere").scrollTop = kay;
}
function akisForm(id) {
  const b = K.akis.l.find(x => x.id === id); if (!b && K.akis.l.length >= AKIS_KAC) return serit("En çok " + AKIS_KAC + " saat yazılabilir"); const r = alarmSecenek(b && b.ist); if (!r.length) return serit("Önce bir radyoyu favorilere ekle"); S.akisF = { id: b ? b.id : "", g: b ? b.gunler : 127, r };
  pencere("akisform", `<h2>${b ? "Saati düzenle" : "Akışa saat ekle"}</h2><label class="alan">Saat<input id="k_saat" type="time" class="saatkutu" value="${b ? iki(b.saat) + ":" + iki(b.dk) : iki(new Date().getHours()) + ":00"}"></label>
    <div class="alan">Günler<div class="gunler">${GUN.map((g, n) => `<button data-a="akisgun" data-g="${n}" aria-pressed="${!!(S.akisF.g >> n & 1)}">${g}</button>`).join("")}</div><span id="k_gun">${gunYaz(S.akisF.g)}</span></div>
    <label class="alan">Radyo<select id="k_ist">${r.map((s, n) => `<option value="${n}"${b && s.id === b.ist.id ? " selected" : ""}>${e(s.ad)}</option>`).join("")}</select></label>
    <div class="ikili"><button class="dugme hafif" data-a="akis">Vazgeç</button><button class="dugme" data-a="akiskaydet">Kaydet</button></div>${b ? `<button class="satir" data-a="akissil" style="margin-top:12px">${ik("sil")}<span class="ad"><b>Bu saati sil</b></span></button>` : ""}`);
}
const akisSatir = () => `<button class="satir" data-a="akis">${ik("takas")}<span class="ad"><b>Günlük akış</b><span>${e(akisOzet())}</span></span></button>`;
const dahaTaze = () => { if (S.sekme === "daha") listeKoru(); };

const EK3_EYLEM = {
  sggun: d => { S.sgGun = d.v; S.sgKac = 0; sgAc(); }, sgdilim: d => { S.sgDilim = d.v === "" ? null : +d.v; S.sgKac = 0; sgAc(); }, sgcok: () => { S.sgKac = (S.sgKac || SG_GOSTER) + 200; sgAc(); }, sgac: d => { S.sgKay = $(".pencere").scrollTop; sgSarkiAc(d.z, d.m); },
  sggeri: () => { sgAc(); $(".pencere").scrollTop = S.sgKay || 0; }, sgradyo: () => { const x = K.sg.l.find(y => y[0] === S.sgZ && y[1] === S.sgM), r = x && radyoBul(x[2]); if (r) { kapat(); akisCal(r); } }, sgpaylas: () => yerel("paylas", sgMetin(sgSuz())),
  sgsil: () => { const i = K.sg.l.findIndex(y => y[0] === S.sgZ && y[1] === S.sgM); if (i < 0) return sgAc(); const [x] = K.sg.l.splice(i, 1); kaydet(); EK3_EYLEM.sggeri(); serit("Günlükten silindi", "Geri al", () => { K.sg.l.push(x); K.sg.l.sort((a, b) => a[0] - b[0]); kaydet(); if (S.pencere === "sarkilar") sgAc(); }); },
  sgtemizle: () => { const l = K.sg.l; K.sg.l = []; kaydet(); sgAc(); serit("Şarkı günlüğü silindi", "Geri al", () => { K.sg.l = l.concat(K.sg.l); kaydet(); if (S.pencere === "sarkilar") sgAc(); }); },
  akis: () => akisAc(), akisduz: d => akisForm(d.id), akisgun: (d, el) => { S.akisF.g ^= 1 << +d.g; el.setAttribute("aria-pressed", !!(S.akisF.g >> +d.g & 1)); $("#k_gun").textContent = S.akisF.g ? gunYaz(S.akisF.g) : "En az bir gün seç"; },
  akiskaydet: () => {
    const f = S.akisF, m = /^(\d\d):(\d\d)/.exec($("#k_saat").value), ist = f.r[+$("#k_ist").value]; if (!m) return serit("Saati seç"); if (!f.g) return serit("En az bir gün seç"); if (!ist) return;
    const y = { id: f.id || "k" + Date.now().toString(36), saat: +m[1], dk: +m[2], gunler: f.g, ist: sade(ist) }, c = K.akis.l.find(x => x.id !== y.id && x.saat === y.saat && x.dk === y.dk && x.gunler & y.gunler); if (c) return serit(`O saatte ${c.ist.ad} yazılı`);
    const i = K.akis.l.findIndex(x => x.id === y.id); if (i >= 0) K.akis.l[i] = y; else { if (!K.akis.l.length) K.akis.acik = true; K.akis.l.push(y); } S.akisZ = Date.now(); kaydet(); akisAc(); dahaTaze(); },
  akissil: () => { const i = K.akis.l.findIndex(x => x.id === S.akisF.id); if (i < 0) return akisAc(); const [x] = K.akis.l.splice(i, 1), yaz = () => { kaydet(); if (S.pencere === "akis") akisAc(); dahaTaze(); }; akisAc(); yaz(); serit("Saat silindi", "Geri al", () => { K.akis.l.splice(i, 0, x); yaz(); }); },
  akisacik: () => { K.akis.acik = !K.akis.acik; S.akisZ = Date.now(); kaydet(); akisAc(); dahaTaze(); }, akiscal: () => { const y = akisSimdi(Date.now()); if (!y) return; if (D.kayit && !D.kayit.planli) return serit("Kayıt sürerken başka radyoya geçilemez"); if (!K.akis.acik) { K.akis.acik = true; kaydet(); } kapat(); akisCal(y.b.ist); dahaTaze(); serit(`${y.b.ist.ad} çalıyor; saati gelince değişecek`); }
};
let sgBekle = 0; document.addEventListener("input", ev => { if (ev.target.id !== "f_sg") return; S.sgAra = ev.target.value; S.sgKac = 0; clearTimeout(sgBekle); sgBekle = setTimeout(() => { if ($("#sgl")) $("#sgl").innerHTML = sgListe(); }, 150); });
