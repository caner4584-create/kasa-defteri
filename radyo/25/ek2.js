"use strict";
/* Tatlı Radyo — arayüz 22 ekleri: radyo menüsü (uzun basma), gizlenenler, favorilerde arama ve dizme, son bakılan ülkeler, aylık mobil internet sınırı,
   kayıtlarda arama, sürüş ekranında sayfa, dinleme özeti. uyg.js'ten önce yüklenir; oradaki adları ancak çağrılınca kullanır. */

// ---- radyo menüsü: çalmadan işlem -----------------------------------------------------------------------------------
const istBul = id => [...K.fav, ...K.ozel, ...K.kuyruk, ...K.son, ...TR, ...(S.dunya.l || [])].find(x => x.id === id);
function menuAc(id) {
  const s = istBul(id); if (!s) return; S.menuId = id; const f = favMi(id), n = acilisSay_(id), kbps = Math.max(0, ...(s.bit || [0]));
  pencere("menu", `<h2>${e(s.ad)}</h2><p>${e([s.il, turAd(s), kbps ? kbps + " kbps" : "", n ? n + " kez açtın" : ""].filter(Boolean).join(" · ") || "Canlı yayın")}</p>
    <button class="satir" data-a="menucal">${ik("cal", 1)}<span class="ad"><b>Çal</b></span></button>
    <button class="satir" data-a="menufav">${ik("kalp", f)}<span class="ad"><b>${f ? "Favorilerden çıkar" : "Favorilere ekle"}</b></span></button>
    ${K.grup.length ? `<div class="alan" style="margin-top:12px">Grupları<div class="turler sar">${K.grup.map(g => `<button data-a="menugrup" data-id="${e(g.id)}" aria-pressed="${g.l.includes(id) && f}">${e(g.ad)}</button>`).join("")}</div></div>` : ""}
    ${alarmVar() ? `<button class="satir" data-a="menualarm">${ik("saat")}<span class="ad"><b>Bu radyoyla uyan</b><span>Alarm kur</span></span></button>` : ""}
    <button class="satir" data-a="menupaylas">${ik("paylas")}<span class="ad"><b>Radyoyu paylaş</b></span></button>
    ${K.ozel.some(x => x.id === id) ? `<button class="satir" data-a="menuozel">${ik("ayar")}<span class="ad"><b>Adını ve adresini değiştir</b></span></button>` : `<button class="satir" data-a="menugizle">${ik("goz")}<span class="ad"><b>Bu radyoyu listede gösterme</b><span>Daha › Gizlenen radyolar'dan geri gelir</span></span></button>`}`);
}
/** Gruba alır ya da çıkarır; favori değilse önce favori yapar (gruplar favorilerden oluşur). */
function menuGrup(gid) {
  const s = istBul(S.menuId), g = K.grup.find(x => x.id === gid); if (!s || !g) return;
  if (favMi(s.id) && g.l.includes(s.id)) { if (g.l.filter(favMi).length < 2) return serit("Grupta en az bir radyo kalmalı"); g.l = g.l.filter(x => x !== s.id); }
  else { if (!favMi(s.id)) K.fav.push(sade(s)); if (!g.l.includes(s.id)) g.l.push(s.id); }
  kaydet(); kuyrukTazele(); yuzGuncelle(); listeKoru(); const t = $(".pencere").scrollTop; menuAc(s.id); $(".pencere").scrollTop = t;
}
/** Sayfayı yerinden oynatmadan yeniden çizer. */
function listeKoru() { if (S.tam) return; const t = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = t; }
function gizleYap(s) {
  const fi = K.fav.findIndex(x => x.id === s.id), f = K.fav[fi]; if (!K.gizli.includes(s.id)) K.gizli.push(s.id); K.gizAd = K.gizAd || {}; K.gizAd[s.id] = s.ad; K.fav = K.fav.filter(x => x.id !== s.id); kaydet(); kapat(); yuzGuncelle(); listeKoru();
  serit(s.ad + " gizlendi", "Geri al", () => { gizAc([s.id]); if (f && !favMi(s.id)) K.fav.splice(fi, 0, f); kaydet(); kuyrukTazele(); yuzGuncelle(); listeKoru(); });
}
/** Uzun basma: yarım saniye, parmak oynamadan. Farede sağ tık. Ardından gelen dokunma yutulur. */
let basZ = 0, basT = 0, basYer = null, basYut = false;
const basBirak = () => { clearTimeout(basZ); basZ = 0; };
const basAc = d => { basBirak(); if (S.pencere || S.duzen || Date.now() - basT < 700) return; basT = Date.now(); menuAc(d.dataset.id); };
document.addEventListener("touchstart", ev => { basBirak(); const d = ev.target.closest && ev.target.closest(".ist"); if (!d || S.pencere || ev.touches.length > 1) return; basYer = [ev.touches[0].clientX, ev.touches[0].clientY]; basZ = setTimeout(() => { basYut = true; basAc(d); }, 520); }, { passive: true });
document.addEventListener("touchmove", ev => { const t = ev.touches[0]; if (basZ && t && Math.abs(t.clientX - basYer[0]) + Math.abs(t.clientY - basYer[1]) > 12) basBirak(); }, { passive: true });
for (const o of ["touchend", "touchcancel"]) document.addEventListener(o, () => { basBirak(); if (basYut) setTimeout(() => { basYut = false; }, 350); }, { passive: true });
document.addEventListener("scroll", basBirak, true);
document.addEventListener("contextmenu", ev => { const d = ev.target.closest && ev.target.closest(".ist"); if (d) { ev.preventDefault(); basAc(d); } });
document.addEventListener("click", ev => { if (basYut) { ev.preventDefault(); ev.stopPropagation(); } }, true);

// ---- gizlenenler: tek tek geri getirme --------------------------------------------------------------------------------
const gizAc = l => { K.gizli = K.gizli.filter(x => !l.includes(x)); for (const x of l) if (K.gizAd) delete K.gizAd[x]; };
function gizliAc() {
  if (!K.gizli.length) { if (S.pencere === "gizli") kapat(); return; } const t = S.pencere === "gizli" ? $(".pencere").scrollTop : 0;
  pencere("gizli", `<h2>Gizlenen radyolar</h2><p>Geri getirmek için dokun.</p>${K.gizli.map(id => { const s = istBul(id); return `<button class="satir" data-a="gizlitek" data-id="${e(id)}">${ik("goz")}<span class="ad"><b>${e(s ? s.ad : (K.gizAd || {})[id] || "Listede artık olmayan radyo")}</b><span>${e(s ? turAd(s) : "")}</span></span></button>`; }).join("")}
    ${K.gizli.length > 1 ? `<div class="ikili" style="margin-top:12px"><button class="dugme hafif" data-a="gizlihepsi">Hepsini geri getir</button></div>` : ""}`); $(".pencere").scrollTop = t;
}

// ---- favorilerde arama ve dizme -----------------------------------------------------------------------------------------
const FAV_ARA = 10;
const favAraKutu = () => K.fav.length > FAV_ARA && !S.duzen ? `<label class="kutu favara">${ik("ara")}<input id="f_fav" type="search" enterkeyhint="search" placeholder="Favorilerde ara" value="${e(S.favAra || "")}" autocomplete="off"></label>` : "";
/** Favori satırları: arama varsa adı, türü, şehri ya da notu uyanlar. Sıra numarası değişmesin diye listenin kendisi süzülür. */
function favSatirlar(l) {
  const q = duz((S.favAra || "").trim()); if (!q || S.duzen || K.fav.length <= FAV_ARA) return satirlar(l, "fav");
  const y = l.filter(s => duz([s.ad, turAd(s), s.il || (TR.find(x => x.id === s.id) || {}).il || "", K.not[s.id] || ""].join(" ")).includes(q));
  return y.length ? satirlar(y, "fav") : `<div class="bos">Favorilerinde “${e(S.favAra.trim())}” yok.</div>`;
}
const DIZ = [["cok", "En çok açtıklarım"], ["son", "Son dinlediklerim"], ["ad", "A'dan Z'ye"], ["tur", "Türe göre"]];
const dizDugme = () => `<div class="turler diz">${DIZ.map(x => `<button data-a="${x[0] === "cok" ? "cokabas" : "favdiz"}" data-n="${x[0]}">${x[1]}</button>`).join("")}</div>`;
function favDiz(nasil) {
  const o = K.fav.slice(), son = new Map(K.son.map((s, i) => [s.id, i])), z = s => son.has(s.id) ? son.get(s.id) : 1e4, t = s => turAd(s) || "￿";
  const f = { ad: (a, b) => a.ad.localeCompare(b.ad, "tr"), son: (a, b) => z(a) - z(b), tur: (a, b) => t(a).localeCompare(t(b), "tr") || a.ad.localeCompare(b.ad, "tr") }[nasil]; if (!f) return;
  favSiraKoy(o.map((s, i) => [s, i]).sort((a, b) => f(a[0], b[0]) || a[1] - b[1]).map(x => x[0]), o);
}
function favSiraKoy(yeni, o) {
  const son = () => { kaydet(); kuyrukTazele(); listeKoru(); }; if (yeni.every((s, i) => s.id === o[i].id)) return serit("Favorilerin zaten bu sırada");
  K.fav = yeni; son(); serit("Favoriler sıralandı", "Geri al", () => { const v = new Set(K.fav.map(x => x.id)), e2 = o.filter(x => v.has(x.id)); K.fav = [...e2, ...K.fav.filter(x => !e2.some(y => y.id === x.id))]; son(); });
}

// ---- dünya: son bakılan ülkeler ------------------------------------------------------------------------------------------
const ulkeSon = () => (Array.isArray(K.ayar.ulkeSon) ? K.ayar.ulkeSon : []).filter(k => typeof k === "string" && ULKE.includes(k)).slice(0, 5);
function ulkeSec(k) { if (k !== "" && !ULKE.includes(k)) return; S.dunya.ulke = k; if (k) { K.ayar.ulkeSon = [k, ...ulkeSon().filter(x => x !== k)].slice(0, 5); kaydet(); } }
const ulkeCip = () => { const l = ulkeSon(); return l.length > 1 ? `<div class="turler ulkeler" role="group" aria-label="Son baktığın ülkeler">${l.map(k => `<button data-a="ulkecip" data-u="${k}" aria-pressed="${S.dunya.ulke === k}">${e(ulkeAd(k))}</button>`).join("")}</div>` : ""; };

// ---- aylık mobil internet sınırı --------------------------------------------------------------------------------------------
const VERI_SINIR = [[0, "Kapalı"], [250, "250 MB"], [500, "500 MB"], [1000, "1 GB"], [2000, "2 GB"], [5000, "5 GB"], [10000, "10 GB"]];
const ayKimlik = () => { const d = new Date(); return d.getFullYear() + "-" + iki(d.getMonth() + 1); };
/** Bu ay mobil internetten giden bayt (Android'in saydığı). */
const ayMobil = () => { const o = cozJ(yerel("dinleme"), {}) || {}, a = ayKimlik() + "-"; return Object.keys(o).filter(g => g.startsWith(a)).reduce((t, g) => t + (+(o[g] || {}).m || 0), 0); };
/** Sınırın kaçta kaçı gitti; sınır yoksa 0. */
const veriOran = () => K.ayar.veriSinir > 0 && yeniVar() ? ayMobil() / (K.ayar.veriSinir * 1e6) : 0;
/** Her ay %80'de ve dolunca birer kez haber verir; yayını kesmez, kararı kullanıcı verir. */
function veriBak() {
  if (!(K.ayar.veriSinir > 0) || !caliyorMu() || D.alarm || yerel("sayacli") !== true) return; const o = veriOran(), b = o >= 1 ? 100 : o >= .8 ? 80 : 0, im = ayKimlik() + ":" + K.ayar.veriSinir + ":"; if (!b) return;
  const eski = String(K.ayar.veriDendi || ""), n = eski.startsWith(im) ? +eski.slice(im.length) || 0 : 0; if (n >= b) return;
  K.ayar.veriDendi = im + b; kaydet(); serit(b === 100 ? `Bu ayki mobil internet sınırın doldu (${boyYaz(ayMobil())})` : `Mobil internet sınırının %${Math.floor(o * 100)}'i gitti`, b === 100 ? "Durdur" : "", b === 100 ? () => { if (caliyorMu()) calDugme(); } : null);
}
const veriSerit = () => { const o = veriOran(); return o >= 1 ? `<button class="uyari" data-a="dinleme">${ik("uyari")}Mobil internet sınırın doldu: ${boyYaz(ayMobil())} gitti</button>` : ""; };
const veriSecim = () => yeniVar() ? `<label class="satir"><span class="ad"><b>Aylık mobil internet sınırı</b><span>${K.ayar.veriSinir ? `Bu ay ${boyYaz(ayMobil())} gitti. Yaklaşınca haber veririm, radyoyu kesmem` : "Yaklaşınca haber veririm, radyoyu kesmem"}</span></span><select id="f_veri">${VERI_SINIR.map(x => `<option value="${x[0]}"${(+K.ayar.veriSinir || 0) === x[0] ? " selected" : ""}>${x[1]}</option>`).join("")}</select></label>` : "";
setInterval(() => { if (!document.hidden) veriBak(); }, 60000);
function veriCubuk() { const o = veriOran(); return o > 0 ? `<div class="veri" role="img" aria-label="Sınırın yüzde ${Math.round(o * 100)} kadarı gitti"><i class="${o >= 1 ? "dolu" : ""}" style="width:${Math.min(100, Math.round(o * 100))}%"></i></div><p class="kucuk" style="margin-top:4px">Aylık sınırın ${boyYaz(K.ayar.veriSinir * 1e6)}; %${Math.round(o * 100)} doldu.</p>` : ""; }

// ---- dinleme özetini paylaş -----------------------------------------------------------------------------------------------------
function ozetMetni() {
  const o = cozJ(yerel("dinleme"), {}) || {}, a = ayKimlik() + "-", m = {}; let s = 0;
  for (const g of Object.keys(o).filter(g => g.startsWith(a))) { s += +o[g].s || 0; for (const id of Object.keys(o[g].i || {})) { const y = m[id] || (m[id] = { ad: String((K.adlar[id] || {}).ad || o[g].i[id][0]), s: 0 }); y.s += +o[g].i[id][1] || 0; } }
  const l = Object.values(m).filter(x => x.s >= 60).sort((x, y) => y.s - x.s).slice(0, 5), d = duyListesi().sarki.slice(0, 3);
  return `${new Date().toLocaleDateString("tr-TR", { month: "long", year: "numeric" })} radyo özetim: ${uzunSure(s)}\n` + l.map((x, i) => `${i + 1}. ${x.ad} (${uzunSure(x.s)})`).join("\n") + (d.length ? "\n\nEn çok duyduklarım:\n" + d.map(x => "• " + x.s).join("\n") : "");
}

// ---- kayıtlar: arama ve toplam ------------------------------------------------------------------------------------------------------
/** [kayıt, asıl sırası] listesi: arama daraltsa da düğmeler doğru kaydı bulur. */
const kayitSuz = l => { const q = duz((S.kayitAra || "").trim()), y = l.map((x, i) => [x, i]); return q && l.length > 5 ? y.filter(x => duz(x[0].ad + " " + new Date(x[0].z).toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" })).includes(q)) : y; };
const kayitUst = l => `<p class="kucuk" style="margin:0 16px 10px">${l.length} kayıt, ${uzunSure(l.reduce((t, x) => t + (+x.sn || 0), 0))}, ${boyYaz(l.reduce((t, x) => t + (+x.b || 0), 0))} yer tutuyor.</p>${l.length > 5 ? `<label class="kutu sarkiara">${ik("ara")}<input id="f_kayit" type="search" enterkeyhint="search" placeholder="Radyo, gün ya da ay" value="${e(S.kayitAra || "")}" autocomplete="off"></label>` : ""}`;

// ---- sürüş ekranı: sekizden çok favori ------------------------------------------------------------------------------------------------
/** Sekiz ve azı tek sayfa; fazlasında yedi radyo ve "Diğerleri" düğmesi. */
function surusSayfa(l) {
  if (l.length <= 8) { S.surusS = 0; return { l, daha: 0 }; } const n = Math.ceil(l.length / 7); S.surusS = (S.surusS || 0) % n;
  return { l: l.slice(S.surusS * 7, S.surusS * 7 + 7), daha: n };
}

const EK2_EYLEM = {
  menucal: () => { const s = istBul(S.menuId); if (!s) return; kapat(); const f = favDizi(s.id), i = TR.findIndex(x => x.id === s.id); if (f) cal(f.l, f.i); else if (i >= 0) cal(TR, i); else cal([s], 0); },
  menufav: () => { const s = istBul(S.menuId); if (!s) return; kapat(); favDegis(s); if (S.sekme !== "fav") listeKoru(); }, menugrup: d => menuGrup(d.id),
  menualarm: () => { const s = istBul(S.menuId); if (s) alarmForm(-1, s); }, menupaylas: () => { const s = istBul(S.menuId); if (s) yerel("paylas", paylasMetni(s)); }, menuozel: () => ozelDuzenAc(S.menuId),
  menugizle: () => { const s = istBul(S.menuId); if (s) gizleYap(s); },
  gizliac: gizliAc, gizlitek: d => { const s = istBul(d.id), ad = s ? s.ad : (K.gizAd || {})[d.id] || "Radyo"; gizAc([d.id]); kaydet(); listeKoru(); gizliAc(); serit(ad + " listeye döndü", "Yine gizle", () => { K.gizli.push(d.id); K.gizAd = K.gizAd || {}; K.gizAd[d.id] = ad; kaydet(); listeKoru(); if (S.pencere === "gizli") gizliAc(); }); },
  gizlihepsi: () => { const l = K.gizli.slice(), a = { ...K.gizAd }; gizAc(l); kaydet(); kapat(); listeKoru(); serit("Gizlenen radyolar geri geldi", "Geri al", () => { K.gizli = l; K.gizAd = a; kaydet(); listeKoru(); }); },
  favdiz: d => favDiz(d.n), ulkecip: d => { ulkeSec(d.u); ciz(); dunyaAra(); },
  tamdaha: () => { S.surusS = (S.surusS || 0) + 1; tamYaz(); }, ozetpaylas: () => yerel("paylas", ozetMetni()),
  gecmissil: d => { const s = S.gecmisL && S.gecmisL[+d.i], i = s ? K.son.findIndex(x => x.id === s.id) : -1; if (i < 0) return; const [x] = K.son.splice(i, 1), yaz = () => { kaydet(); if (S.pencere === "gecmis") { const t = $(".pencere").scrollTop; gecmisAc(); $(".pencere").scrollTop = t; } listeKoru(); }; yaz(); serit(x.ad + " geçmişten çıktı", "Geri al", () => { if (!K.son.some(y => y.id === x.id)) K.son.splice(i, 0, x); yaz(); }); },
  sarkisilsor: () => pencere("sarkisor", `<h2>Son çalanlar silinsin mi?</h2><p>Telefondaki şarkı geçmişi boşalır ve geri gelmez. Beğendiklerin ve “En çok” sayımı durur.</p><div class="ikili"><button class="dugme hafif" data-a="sarkilar">Vazgeç</button><button class="dugme" data-a="sarkisil">Sil</button></div>`),
};
document.addEventListener("input", ev => {
  if (ev.target.id === "f_fav") { S.favAra = ev.target.value; const k = $("#favl"); if (k) k.innerHTML = favSatirlar(favListe()); }
  if (ev.target.id === "f_kayit") { S.kayitAra = ev.target.value; const k = $("#kayitl"); if (k) k.innerHTML = kayitSatir(S.kayitL); }
});
document.addEventListener("change", ev => { if (ev.target.id === "f_veri") { K.ayar.veriSinir = +ev.target.value || 0; delete K.ayar.veriDendi; kaydet(); listeKoru(); veriBak(); } });
