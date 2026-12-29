/* Tatlı Tarayıcı, arayüz 35: okunan yazıdan son tarihi kendiliğinden yakalama ve sayfaya işaret (ok, daire, kutu, çizgi, tik, çarpı) koyma. uyg.js'ten önce yüklenir. */

// ------------------------------------------------------------------ son tarih yakalama
const TARIH_ON = new WeakMap();
/** Belgenin yazısında geçen, henüz bitmemiş ve kişinin "Hayır" demediği son tarih: {tur, tarih, satir, tahmin}. Yoksa null. Yazı değişmedikçe yeniden aranmaz. */
function tarihYakala(b) {
  if (b.sonTarih || b.arsiv) return null;
  const im = b.sayfalar.map(s => (s.metin || "").length + ":" + (s.og || 0)).join() + "|" + b.guncel; let k = TARIH_ON.get(b);
  if (!k || k.im !== im) { k = {im, o: sonTarihBul(b)}; TARIH_ON.set(b, k); }
  const o = k.o, g = o ? kalanGun(o.tarih) : NaN; return o && g >= 0 && g < 366 * 20 && b.stYok !== o.tarih ? o : null;
}
const tarihAday = () => D.belgeler.map(b => ({b, o: tarihYakala(b)})).filter(x => x.o).sort((x, y) => tarihSayi(x.o.tarih) - tarihSayi(y.o.tarih));
const tarihNeden = o => o.tahmin ? "Bitiş günü yazmıyor; satış tarihinden hesaplandı" : `Belgede: “${e(o.satir)}”`;
/** Belge açıkken: bulunan tarihi sorar. Kişi onaylamadan kayda geçmez. */
function tarihKartiBelge(b) {
  const o = tarihYakala(b); if (!o) return "";
  return `<div class="odeme yakin tbul"><span><b>${e(o.tur)}: ${e(o.tarih)} günü bitiyor gibi</b><small>${tarihNeden(o)}. Yaklaşınca haber vereyim mi?</small></span><button data-a="tbevet">Evet</button><button class="ikinci" data-a="sontarih">Düzelt</button><button class="ikinci" data-a="tbhayir">Hayır</button></div>`;
}
/** Ana ekranda tek satır: kaç belgede tarih bulundu. */
function tarihKartiListe() {
  const l = tarihAday(); if (!l.length) return "";
  return `<div class="odeme yakin tbul"><span><b>${l.length === 1 ? "Bir belgede" : l.length + " belgede"} bitiş tarihi buldum</b><small>${l.slice(0, 2).map(x => e(x.b.ad) + ", " + x.o.tarih).join(" · ")}${l.length > 2 ? " …" : ""}</small></span><button data-a="tarihler">Bak</button><button class="ikinci" data-a="tbhepsihayir">Gerek yok</button></div>`;
}
function tarihSayfasi() {
  const l = tarihAday();
  sayfaAc(`<h3>Bulunan tarihler</h3>${l.length ? `<div class="not" style="margin-top:0">Belgelerin yazısından bulundu, yanlış okunmuş olabilir. İşaretli olanlar yaklaşınca haber verilir.</div>
    ${l.map((x, j) => `<label class="tbs"><input type="checkbox" class="f_tb" data-id="${x.b.id}" checked><span><b>${e(x.o.tur)} · ${e(x.o.tarih)}</b>${e(x.b.ad)}<small>${tarihNeden(x.o)}</small></span></label>`).join("")}
    <div class="dugmeler"><button class="dugme ana" data-a="tbkaydet" style="flex:1">İşaretlileri kaydet</button></div>` : `<div class="bilgi" style="margin-top:0">Yeni bir tarih yok. Garanti, sigorta, sözleşme ya da kimlik tarayınca bitiş günü burada sorulur.</div>`}`);
}
/** Seçilenlere son tarihi yazar, seçilmeyenleri bir daha sormaz; hepsi tek dokunuşla geri alınır. */
function tarihUygula(evet, hayir) {
  const once = evet.concat(hayir).map(x => ({b: x.b, st: x.b.sonTarih, yok: x.b.stYok}));
  for (const x of evet) { x.b.sonTarih = {tur: x.o.tur, tarih: x.o.tarih, tamam: false}; delete x.b.stYok; } for (const x of hayir) x.b.stYok = x.o.tarih;
  simdiKaydet(); sayfaKapat(); ciz();
  tost(evet.length === 1 ? evet[0].o.tur + " tarihi eklendi." : evet.length ? evet.length + " tarih eklendi." : "Tamam, bir daha sormam.", () => { for (const y of once) { if (y.st) y.b.sonTarih = y.st; else delete y.b.sonTarih; if (y.yok) y.b.stYok = y.yok; else delete y.b.stYok; } simdiKaydet(); ciz(); });
}

// ------------------------------------------------------------------ işaretler
const ISARET = [["ok", "Ok"], ["daire", "Daire"], ["kutu", "Kutu"], ["cizgi", "Çizgi"], ["tik", "Tik"], ["carpi", "Çarpı"]];
/** İşaretin yolu: ilk nokta parmağın bastığı, son nokta bıraktığı yer. Tik ve çarpı dokununca da konur. */
function isaretYolu(x, o) {
  const [a, z] = [o.n[0], o.n[o.n.length - 1]], dx = z[0] - a[0], dy = z[1] - a[1], boy = Math.hypot(dx, dy);
  x.beginPath();
  if (o.s === "daire") x.ellipse((a[0] + z[0]) / 2, (a[1] + z[1]) / 2, Math.abs(dx) / 2, Math.abs(dy) / 2, 0, 0, 7);
  else if (o.s === "kutu") x.rect(Math.min(a[0], z[0]), Math.min(a[1], z[1]), Math.abs(dx), Math.abs(dy));
  else if (o.s === "tik" || o.s === "carpi") {
    const kisa = boy < o.w * 3, r = o.w * 5, l = kisa ? a[0] - r : Math.min(a[0], z[0]), u = kisa ? a[1] - r : Math.min(a[1], z[1]), w = kisa ? 2 * r : Math.abs(dx), h = kisa ? 2 * r : Math.abs(dy);
    if (o.s === "tik") { x.moveTo(l, u + h * .55); x.lineTo(l + w * .36, u + h * .95); x.lineTo(l + w, u + h * .05); } else { x.moveTo(l, u); x.lineTo(l + w, u + h); x.moveTo(l + w, u); x.lineTo(l, u + h); }
  } else { x.moveTo(a[0], a[1]); x.lineTo(z[0], z[1]);
    if (o.s === "ok" && boy) { const t = Math.atan2(dy, dx), u = Math.min(boy * .6, Math.max(o.w * 4.5, boy * .14)); for (const y of [2.6, -2.6]) { x.moveTo(z[0], z[1]); x.lineTo(z[0] + u * Math.cos(t + y), z[1] + u * Math.sin(t + y)); } } }
  x.stroke();
}
/** Yanlışlıkla dokunma işaret sayılmaz; yalnız tik ve çarpı tek dokunuşla konur. */
const isaretGecer = (o, olcek) => o.s === "tik" || o.s === "carpi" || Math.hypot(o.n[o.n.length - 1][0] - o.n[0][0], o.n[o.n.length - 1][1] - o.n[0][1]) * olcek >= 12;

const ISARET_EYLEM = {
  tarihler: () => tarihSayfasi(), tbevet: () => { const b = belge(S.belge), o = tarihYakala(b); if (o) tarihUygula([{b, o}], []); }, tbhayir: () => { const b = belge(S.belge), o = tarihYakala(b); if (o) tarihUygula([], [{b, o}]); },
  tbhepsihayir: () => tarihUygula([], tarihAday()), tbkaydet: () => { const sec = new Set([...document.querySelectorAll(".f_tb:checked")].map(x => x.dataset.id)), l = tarihAday(); tarihUygula(l.filter(x => sec.has(x.b.id)), l.filter(x => !sec.has(x.b.id))); },
  klisaret: d => { T.kl.isaret.s = d.s; kalemArac(); }
};
