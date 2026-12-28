"use strict";
/* Alet çantası — yedinci çekmece (köprü 4): söküp takma rehberi, telefon denetimi, cep barometresi.
   Köprü 3'te fotoğraf saklanamaz (adımlar yazıyla sürer), basınç ve yakınlık algılayıcısı ile telefon bilgisi gelmez; ekranlar bunu söyler. */
const IK7 = {
  sokum: "M22.700 19 13.600 9.900c.9-2.300.4-5-1.500-6.900-2-2-5-2.400-7.400-1.300L9 6 6 9 1.600 4.700C.4 7.100.9 10.100 2.900 12.100c1.900 1.900 4.600 2.400 6.900 1.500l9.100 9.100c.4.4 1 .4 1.400 0l2.300-2.300c.5-.4.5-1.100.1-1.400z",
  denetim: "M17 1H7a2 2 0 0 0-2 2v18c0 1.100.9 2 2 2h10a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2zm0 18H7V5h10zm-6.200-3.200L7.900 12.900l1.300-1.300 1.600 1.600 4-4 1.300 1.300z",
  barometre: "M12 3a9 9 0 0 0-9 9c0 2.500 1 4.700 2.600 6.400l1.500-1.500A6.900 6.900 0 0 1 5 12a7 7 0 1 1 14 0c0 1.900-.8 3.600-2.100 4.900l1.500 1.500A9 9 0 0 0 12 3zm4.200 4.800-5 3.300a1.700 1.700 0 1 0 1.700 1.700z",
  foto: "M12 9a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM9 3 7.200 5H4a2 2 0 0 0-2 2v12c0 1.100.9 2 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.200L15 3zm3 15a5.500 5.500 0 1 1 0-11 5.500 5.500 0 0 1 0 11z"
};

// ---- söküp takma rehberi: fotoğraflar files/sokum/ içinde, kalanı K.sokum'da --------------------------------------------------------------
const SOK_IS = 100, SOK_ADIM = 200;
const sokBul = id => K.sokum.find(x => x.id === id), sokAdim = (i, a) => i && i.adim.find(x => x.id === a), sokFoto = f => "veri/sokum/" + f;
const sokNo = o => Date.now().toString(36) + rast(46656).toString(36) + (o || "");
/** Takarken sıradaki: en son sökülüp henüz takılmamış adımın sırası; hepsi takıldıysa -1. */
function sokSira(i) { for (let n = i.adim.length - 1; n >= 0; n--) if (!i.adim[n].t) return n; return -1; }
/** Yeni adıma önerilen kap: şimdiye kadarki en büyük numaranın bir fazlası. */
const sokKap = i => String(i.adim.reduce((m, a) => /^\d{1,3}$/.test(a.k) ? Math.max(m, Number(a.k)) : m, 0) + 1);
const sokDurum = i => { const n = i.adim.length, t = i.adim.filter(a => a.t).length; return !n ? "Henüz adım yok" : i.asama === "tak" ? t === n ? "Takıldı, iş bitti" : `Takılıyor · ${t}/${n}` : `Sökülüyor · ${n} adım`; };
/** Ok ve daireler: [tür, x1, y1, x2, y2], fotoğrafın eni ve boyu 1. o: en/boy oranı. */
function sokIsaret(c, o) {
  if (!c || !c.length) return ""; const W = 1000 * o, H = 1000, cz = (renk, kal) => c.map(s => {
    const x1 = s[1] * W, y1 = s[2] * H, x2 = s[3] * W, y2 = s[4] * H, ek = `fill="none" stroke="${renk}" stroke-width="${kal}" stroke-linecap="round" stroke-linejoin="round"`;
    if (s[0] === "daire") return `<ellipse cx="${(x1 + x2) / 2}" cy="${(y1 + y2) / 2}" rx="${Math.abs(x2 - x1) / 2}" ry="${Math.abs(y2 - y1) / 2}" ${ek}/>`;
    const a = Math.atan2(y2 - y1, x2 - x1), u = 60; return `<path d="M${x1} ${y1}L${x2} ${y2}M${x2 - u * Math.cos(a - .5)} ${y2 - u * Math.sin(a - .5)}L${x2} ${y2}L${x2 - u * Math.cos(a + .5)} ${y2 - u * Math.sin(a + .5)}" ${ek}/>`;
  }).join("");
  return `<svg class="sis" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${cz("#111", 20)}${cz("#FFC83D", 11)}</svg>`;
}
const sokResim = (a, ad) => `<span class="sfo" style="max-width:calc(46vh * ${a.o});" ><span style="padding-top:${100 / a.o}%"></span><img src="${sokFoto(a.f)}" alt="${kac(ad)}">${sokIsaret(a.c, a.o)}</span>`;
const sokKapYazi = k => k ? "Kap " + k : "Vida yok";
const sokSatir = (i, a, n, tak) => `<div class="hz"><button data-a="sokadimac" data-v="${a.id}" class="ssat">${a.f ? `<span class="skf"><img src="${sokFoto(a.f)}" alt=""></span>` : `<span class="skf bosf">${ik("sokum")}</span>`}<span><b>${n + 1}. adım${a.k ? ` <i class="kap">${kac(sokKapYazi(a.k))}</i>` : ""}</b><small>${kac(a.n || (a.k ? "Not yok" : "Vida yok, not yok"))}</small></span></button>${tak ? `<button class="yu ${a.t ? "tkl" : ""}" data-a="soktak" data-v="${a.id}" aria-pressed="${a.t}" aria-label="${n + 1}. adım ${a.t ? "takıldı, işareti kaldır" : "takıldı diye işaretle"}">${ik(a.t ? "tamam" : "sayac0")}</button>` : ""}</div>`;
ALET.sokum = { ad: "Söküp takma",
  ciz: () => `${ust("Söküp takma", yuv("sokyeni", "arti", "Yeni iş"))}${K.sokum.length ? `<div class="grp">${K.sokum.slice().sort((a, b) => b.z - a.z).map(i => satir("sokac", sokSira(i) < 0 && i.adim.length ? "tamam" : "sokum", i.ad, sokDurum(i) + " · " + tarihYaz(i.z), `data-v="${i.id}"`)).join("")}</div><button class="ana genis" data-a="sokyeni">${ik("arti")}Yeni iş</button>` : bos("sokum", "Sökmeden önce fotoğrafla", "Her adımın fotoğrafını çek, vidaları numaralı kaplara koy. Takarken aynı adımlar sondan başa gelir.", '<button class="ana" data-a="sokyeni">Yeni iş</button>')}
    <p class="not">Fotoğraflar yalnız bu telefonda durur, galeride görünmez. Ayarlardaki yedek dosyasına yazılar girer, fotoğraflar girmez.${yerelVar("sokumYaz") ? "" : " Fotoğraf çekmek için uygulamanın yeni sürümünü kur; şimdilik adımları yazıyla tutabilirsin."}</p>` };
const sokIs = { ad: "İş",
  ciz(p) {
    const i = sokBul(p.id); if (!i) return ust("İş") + bos("sokum", "Bu iş silinmiş", ""); const n = i.adim.length, tak = i.asama === "tak", s = sokSira(i), bas = `${ust(i.ad, yuv("sokmenu", "daha", "Adını değiştir, paylaş ya da sil"))}${bolme("sokasama", [["sok", "Sökme"], ["tak", "Takma"]], i.asama)}`;
    if (!tak) return `${bas}<button class="ana genis" data-a="sokekle">${ik("foto")}Adım ekle</button>${n ? `<h2 class="bs">${n} adım</h2><div class="grp">${i.adim.map((a, x) => sokSatir(i, a, x)).join("")}</div>` : '<p class="not">Parçayı çıkarmadan önce fotoğrafını çek, çıkan vidaları 1 numaralı kaba koy. Her adımda böyle devam et. Yumurta kolisi ya da kapağına numara yazılmış kutular işini görür.</p>'}`;
    if (!n) return bas + bos("sokum", "Takılacak adım yok", "Önce Sökme bölümünde adımları ekle.");
    const a = i.adim[s], kart = s < 0 ? `<div class="kart sokk"><b>Hepsi takıldı</b><p class="not">Kaplarda vida kaldıysa bir adım atlanmış olabilir; aşağıdaki listeden bak.</p><button class="iki genis" data-a="soksifir">Baştan takma</button></div>`
      : `<div class="kart sokk"><small>Takma ${n - s} / ${n} · sökerken ${s + 1}. adımdı</small><div class="gosterge" aria-hidden="true"><i style="width:${(n - 1 - s) / n * 100}%"></i></div>${a.f ? `<button class="sbuy" data-a="sokbuyut" data-v="${a.id}" aria-label="Fotoğrafı büyüt">${sokResim(a, s + 1 + ". adımın fotoğrafı")}</button>` : ""}<b class="${a.k ? "kapb" : ""}">${a.k ? "Kap " + kac(a.k) : "Bu adımda vida yok"}</b>${a.n ? `<p class="snot">${kac(a.n)}</p>` : ""}<button class="ana genis" data-a="soktakti" data-v="${a.id}">${ik("tamam")}Taktım, sıradaki</button>${s < n - 1 ? '<button class="bag tek" data-a="sokgeri">Bir önceki takmaya dön</button>' : ""}</div>`;
    return `${bas}${kart}<h2 class="bs">Takma sırası</h2><div class="grp">${i.adim.map((x, y) => [x, y]).reverse().map(x => sokSatir(i, x[0], x[1], true)).join("")}</div>`;
  } };
/** Çekim ekranı. p: {id, yen: fotoğrafı değişecek adım}. */
const sokCek = { ad: "Fotoğraf", tam: true,
  ciz(p) { const i = sokBul(p.id), n = i ? p.yen ? i.adim.findIndex(a => a.id === p.yen) + 1 : i.adim.length + 1 : 0, v = yerelVar("sokumYaz"); return `${ust(n + ". adım", yuv("bflas7", "isik", "Işık", "id=\"t_sfl\" hidden"))}<div class="sahne kara">${v ? '<video id="t_vid" playsinline muted></video>' : '<div class="yzr" style="top:36%;bottom:auto">Fotoğraf için uygulamanın yeni sürümü gerekiyor.</div>'}</div><div class="tus">${p.yen ? "" : '<button class="iki" data-a="sokbos">Fotoğrafsız adım</button>'}${v ? `<button class="ana" data-a="sokcek" id="t_scek" disabled>${ik("foto")}Çek</button>` : ""}</div>`; },
  async acildi(p) { AL = {}; if (!yerelVar("sokumYaz")) return; yerel("ekranAcik", true); const a = AL, k = await kameraAc($("#t_vid")); if (AL !== a) { if (k) k.getTracks().forEach(t => t.stop()); return; } if (!k) { if ($("#t_vid")) kameraYok(); return; } AL.akis = k; AL.iz = k.getVideoTracks()[0]; const d = $("#t_scek"); if (d) d.disabled = false; try { if ((AL.iz.getCapabilities() || {}).torch) $("#t_sfl").hidden = false; } catch (x) {} },
  yenilendi(p) { kameraKapat(); this.acildi(p); }, kapandi() { kameraKapat(); yerel("ekranAcik", false); } };
/** Görüntünün en uzun kenarı 1280 noktaya iner; {u: veri adresi, o: en/boy}. */
function sokKare(v) { const w = v.videoWidth, h = v.videoHeight; if (!w || !h) return null; const k = Math.min(1, 1280 / Math.max(w, h)), c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext("2d").drawImage(v, 0, 0, c.width, c.height); return { u: c.toDataURL("image/jpeg", .82), o: Math.round(c.width / c.height * 1000) / 1000 }; }
function sokYeniAdim(i, f, o) { const a = { id: sokNo(), f: f || "", o: o || 1, k: sokKap(i), n: "", c: [], t: false }; i.adim.push(a); i.z = Date.now(); kaydet(); return a; }
const sokAdimS = { ad: "Adım",
  ciz(p) {
    const i = sokBul(p.id), a = sokAdim(i, p.a); if (!a) return ust("Adım") + bos("sokum", "Bu adım silinmiş", ""); const n = i.adim.indexOf(a);
    return `${ust(n + 1 + ". adım", yuv("sokadimsil", "cop", "Adımı sil"))}${a.f ? `<button class="sbuy" data-a="sokbuyut" data-v="${a.id}" aria-label="Fotoğrafı büyüt">${sokResim(a, n + 1 + ". adımın fotoğrafı")}</button><div class="cift"><button class="iki" data-a="sokciz">Ok, daire çiz</button><button class="iki" data-a="sokyenile">Yeniden çek</button></div>` : yerelVar("sokumYaz") ? `<button class="iki genis" data-a="sokyenile">${ik("foto")}Fotoğraf ekle</button>` : ""}
    <div class="alan"><span>Vidalar hangi kapta</span><div class="kapsec"><button class="yu" data-a="sokkap" data-v="-1" aria-label="Bir azalt">${ik("eksi")}</button><input id="f_skap" value="${kac(a.k)}" maxlength="12" autocomplete="off" aria-label="Kap numarası ya da adı" placeholder="Yok"><button class="yu" data-a="sokkap" data-v="1" aria-label="Bir artır">${ik("arti")}</button><button class="bag" data-a="sokkapyok">Vida yok</button></div></div>
    <label class="alan"><span>Not</span><textarea id="f_snot" maxlength="500" placeholder="Kısa vida üste, kablo sağdan geçiyor…">${kac(a.n)}</textarea></label><button class="iki genis" data-a="sokses" style="margin-top:0">${ik("mik")}Sesle yazdır</button>
    ${p.cek ? '<div class="cift" style="margin-top:18px"><button class="iki" data-a="sokliste">Adımlara dön</button><button class="ana" data-a="geri">Sonraki adım</button></div>' : `<button class="ana genis" data-a="geri">Tamam</button><div class="cift"><button class="iki" data-a="soktasi" data-v="-1" ${n ? "" : "disabled"}>Öne al</button><button class="iki" data-a="soktasi" data-v="1" ${n < i.adim.length - 1 ? "" : "disabled"}>Sona al</button></div>`}<p class="not">Yazdığın anda saklanır.</p>`;
  } };
const sokCiz = { ad: "Ok ve daire", tam: true,
  ciz(p) { const a = sokAdim(sokBul(p.id), p.a); return a && a.f ? `${ust("Ok ve daire", yuv("sokgerial", "geri0", "Son çizgiyi geri al", 'id="t_sgr"'))}${bolme("soktur", [["ok", "Ok"], ["daire", "Daire"]], S.soktur || "ok")}<div class="sahne kara" id="t_scs"><div id="t_scz"><img src="${sokFoto(a.f)}" alt="" draggable="false"><div id="t_sci"></div></div></div><div class="tus"><button class="iki" data-a="soktemiz">Hepsini sil</button><button class="ana" data-a="geri">Tamam</button></div>` : ust("Ok ve daire"); },
  acildi() { this.kur(); }, yenilendi() { this.kur(); },
  kur() {
    const y = ustSayfa(), a = sokAdim(sokBul(y.p.id), y.p.a), e = $("#t_scz"); if (!e || !a) return; const r = $("#t_scs").getBoundingClientRect(), en = Math.min(r.width, r.height * a.o); e.style.width = en + "px"; e.style.height = en / a.o + "px"; let b = null;
    const ck = g => { $("#t_sci").innerHTML = sokIsaret(g ? a.c.concat([g]) : a.c, a.o); $("#t_sgr").disabled = !a.c.length; }, yer = v => { const q = e.getBoundingClientRect(), s = x => Math.round(Math.max(0, Math.min(1, x)) * 1000) / 1000; return [s((v.clientX - q.left) / q.width), s((v.clientY - q.top) / q.height)]; }; ck(); this.ck = ck;
    const uz = g => Math.hypot((g[3] - g[1]) * a.o, g[4] - g[2]); e.onpointerdown = v => { b = yer(v); try { e.setPointerCapture(v.pointerId); } catch (x) {} }; e.onpointermove = v => { if (b) ck([S.soktur || "ok"].concat(b, yer(v))); }; e.onpointercancel = () => { b = null; ck(); };
    e.onpointerup = v => { if (!b) return; const g = [S.soktur || "ok"].concat(b, yer(v)); b = null; if (uz(g) > .03 && a.c.length < 20) { a.c.push(g); kaydet(); } else if (a.c.length < 20) serit("Çizmek için parmağını sürükle"); ck(); };
  } };
const sokSuan = () => { const y = ustSayfa(); return y ? sokBul(y.p.id) : null; }, sokSuanA = () => { const y = ustSayfa(); return y ? sokAdim(sokBul(y.p.id), y.p.a) : null; };
/** Fotoğraf dosyalarını siler; silinen yeniden kullanılmaz (her çekimin adı ayrıdır). */
const sokFotoSil = l => { const f = l.filter(Boolean); if (f.length) yerel("sokumSil", f.join(",")); };
/** PDF ve düz yazı için içerik. */
function sokMetin(i) { return { ad: i.ad, alt: `${tarihYaz(i.z, true)} · ${i.adim.length} adım. Sökerken baştan sona, takarken sondan başa.`, dosya: "Söküp takma - " + i.ad.slice(0, 40), adim: i.adim.map((a, n) => ({ f: a.f, b: `${n + 1}. adım · ${sokKapYazi(a.k)}`, m: a.n, c: a.c })) }; }
const sokYazi = i => { const m = sokMetin(i); return [m.ad, m.alt, ""].concat(m.adim.map(a => a.b + (a.m ? ": " + a.m : ""))).join("\n"); };
window.sokumPdfGeldi = v => { S.sokpdf = false; if (v) serit("PDF İndirilenler klasörüne de yazıldı"); else serit("PDF hazırlanamadı. Telefonda yer kalmamış olabilir."); };

// ---- telefon denetimi: ikinci el telefon alırken adım adım --------------------------------------------------------------------------------------
/** [kimlik, ad, kısa, anlatım, sorusu]. */
const DENET = [
  ["ekran", "Ekran", "Ölü nokta, leke, yanık iz", "Ekran sırayla tek renge boyanır; her dokunuşta renk değişir. Beyazda sarı leke, siyahta ışık sızması, bütün renklerde nokta ve silik iz ara.", "Ekran temiz mi?"],
  ["dokunma", "Dokunma", "Parmağın geçtiği yer yeşile döner", "Parmağını bütün karelerin üstünden geçir. Yeşile dönmeyen kare dokunmayı algılamıyordur.", "Her yer algıladı mı?"],
  ["hoparlor", "Hoparlör", "Kalın, orta ve ince ses", "Sesi aç, düğmeye bas. Üç ayrı ses duymalısın; cızırtı ya da boğukluk olmasın.", "Üç sesi de temiz duydun mu?"],
  ["mikrofon", "Mikrofon", "Konuşunca çubuk oynar", "Telefona normal sesle konuş. Çubuk konuşunca yükselmeli, susunca inmeli. Ses kaydedilmez.", "Çubuk sesinle oynadı mı?"],
  ["arka", "Arka kamera", "Bulanıklık, leke, siyah nokta", "Uzağa ve yakına tut; görüntü netleşmeli. Düz bir duvara bakıp leke ara.", "Görüntü net ve temiz mi?"],
  ["on", "Ön kamera", "Kendine bak", "Yüzünü net görmelisin; leke ve pus olmasın.", "Görüntü net ve temiz mi?"],
  ["flas", "Flaş", "Işık yanıyor mu", "Düğmeye bas, telefonun arkasındaki ışığa bak.", "Işık yandı mı?"],
  ["titresim", "Titreşim", "Titreşim motoru", "Telefonu elinde tut, düğmeye bas.", "Titredi mi?"],
  ["sensor", "Algılayıcılar", "Eğim ve yakınlık", "Telefonu bir yana, sonra öbür yana yatır. Ardından elini ekranın üst kenarına yaklaştırıp çek.", "İkisi de çalıştı mı?"],
  ["pil", "Pil", "Durum, kapasite, döngü", "", "Pil sana iyi göründü mü?"],
  ["wifi", "Wi-Fi", "Bağlanıyor mu", "Wi-Fi'yi aç, bir ağa bağlan. Yakında ağ yoksa başka bir telefonun internet paylaşımını kullan.", "Wi-Fi çalışıyor mu?"],
  ["elle", "Gözle bakılacaklar", "Şarj, tuşlar, SIM, ahize", "Bunları uygulama ölçemez; tek tek kendin dene:", "Hepsi tamam mı?"]
];
const DEN_ELLE = ["Şarj kablosunu tak: şarj oluyor yazıyor mu", "SIM tak, birini ara: ahizeden ses geliyor mu, sesin gidiyor mu", "Ses ve güç tuşları, parmak izi ya da yüz tanıma", "Kasada şişme, ekranda kalkma, vidalarda kurcalama izi", "Satıcının Google hesabı çıkarılmış ve telefon sıfırlanmış mı"];
const DEN_SON = { iyi: ["Sorunsuz", "tamam"], sorun: ["Sorun var", "kapat"], atla: ["Atlandı", "ok"] };
const denSonuc = id => K.denetim.s[id] || "", denSay = v => DENET.filter(x => denSonuc(x[0]) === v).length, denSiradaki = () => DENET.findIndex(x => !denSonuc(x[0]));
const gbYaz = b => sayi(b / 1e9, 0) + " GB";
/** İşletim sistemi belleğin ve depolamanın bir bölümünü ayırır; satılan boyuta yuvarlanır. */
function denBoy(b, l) { const g = b / 1073741824; return l.find(x => g <= x * 1.02) || Math.round(g); }
const denTel = () => { const t = cozJ(yerel("telefon"), null); return t ? { ad: kucuk(t.model).startsWith(kucuk(t.marka)) ? t.model : String(t.marka).charAt(0).toUpperCase() + String(t.marka).slice(1) + " " + t.model, sat: [["Android", t.android], ["Güvenlik yaması", t.yama || "–"], ["Bellek", "yaklaşık " + denBoy(t.bellek, [1, 2, 3, 4, 6, 8, 12, 16, 24]) + " GB"], ["Depolama", "yaklaşık " + denBoy(t.depo, [16, 32, 64, 128, 256, 512, 1024]) + " GB"], ["Boş yer", gbYaz(t.bos)]] } : null; };
ALET.denetim = { ad: "Telefon denetimi",
  ciz() {
    const b = DENET.length, y = DENET.filter(x => denSonuc(x[0])).length, s = denSay("sorun"), sr = denSiradaki(), t = denTel(), ozet = y ? `<div class="kart"><div class="dev agb">${sr >= 0 ? y + " / " + b : s ? s + " sorun" : "Sorun çıkmadı"}</div><div class="altyz" role="status">${denSay("iyi")} sorunsuz · ${s} sorun · ${denSay("atla")} atlandı</div></div>` : "";
    return `${ust("Telefon denetimi", y ? yuv("denpaylas", "paylas", "Sonucu paylaş") : "")}${ozet}${sr >= 0 ? `<button class="ana genis" data-a="denadim" data-v="${sr}">${y ? "Sürdür: " + DENET[sr][1] : "Denetime başla"}</button>` : `<button class="ana genis" data-a="denpaylas">${ik("paylas")}Sonucu paylaş</button>`}
    ${t ? `<div class="kart"><b>${kac(t.ad)}</b>${t.sat.map(x => `<div class="brm"><span>${x[0]}</span><b>${kac(x[1])}</b></div>`).join("")}<small>Satıcının söylediğiyle karşılaştır.</small></div>` : ""}
    <div class="grp">${DENET.map((x, i) => { const v = denSonuc(x[0]); return `<button class="sat dns ${v}" data-a="denadim" data-v="${i}">${ik(v ? DEN_SON[v][1] : "denetim")}<span><b>${x[1]}</b><small>${v ? DEN_SON[v][0] : x[2]}</small></span></button>`; }).join("")}</div>
    <h2 class="bs">IMEI kayıtlı mı?</h2><div class="kart"><p class="not" style="padding-top:0">Uygulama IMEI numarasını okumaz. Telefonun arama ekranına <b>*#06#</b> yaz, çıkan numarayı e-Devlet'teki “IMEI Sorgulama” sayfasında sorgula. Kutudaki ve ayarlardaki numarayla aynı olmalı. Kayıtsız ya da kapatılmış telefonu alma.</p><button class="iki genis" data-a="denimei">e-Devlet'te sorgula</button></div>
    ${y ? '<button class="bag tek" data-a="densifir">Baştan başla</button>' : ""}<p class="not">Uygulamayı alacağın telefona kur, denetimi onun üstünde yap. Bu denetim gözle görüleni toplar; içi açılmış ya da su görmüş telefonu kesin anlamaz.</p>`;
  } };
const denAdim = { ad: "Denetim", tam: false,
  ciz(p) {
    const x = DENET[p.i], id = x[0], kam = id === "arka" || id === "on", dug = (a, m) => `<button class="iki genis" data-a="${a}">${m}</button>`;
    return `${ust(x[1])}<small>${p.i + 1} / ${DENET.length}</small>${x[3] ? `<p class="yrd">${x[3]}</p>` : ""}
    ${id === "ekran" ? dug("denrenk", "Renkleri göster") : id === "dokunma" ? dug("dendokun", "Dokunma sınamasını aç") : id === "hoparlor" ? dug("denses", "Sesleri çal") : id === "titresim" ? dug("dentitre", "Titret") : id === "flas" ? dug("denflas", "Işığı yak, söndür") : ""}
    ${kam ? `<div class="sahne kara denk"><video id="t_vid" playsinline muted ${id === "on" ? 'style="transform:scale(-1,1)"' : ""}></video></div>` : ""}
    ${id === "mikrofon" ? '<div class="kart"><div class="gosterge" id="t_dmg"><i></i></div><div class="altyz" id="t_dma" role="status">Dinleniyor</div></div>' : id === "elle" ? `<div class="grp">${DEN_ELLE.map((m, n) => anahtar("den_" + n, m, "", (K.denetim.e || []).includes(n))).join("")}</div>` : ""}<div id="t_den"></div>
    <h2 class="bs">${x[4]}</h2><div class="cift"><button class="iki" data-a="denson" data-v="sorun">Hayır, sorun var</button><button class="ana" data-a="denson" data-v="iyi">Evet</button></div><button class="bag tek" data-a="denson" data-v="atla">Bu adımı atla</button>`;
  },
  acildi(p) { this.kur(p); }, yenilendi(p) { this.kapandi(); this.kur(p); }, onde() { const p = ustSayfa().p, id = DENET[p.i][0]; if (id === "wifi" || id === "pil") this.kur(p); },
  async kur(p) {
    AL = { den: true }; const a = AL, id = DENET[p.i][0], sat = l => l.map(x => `<div class="brm"><span>${x[0]}</span><b>${kac(x[1])}</b></div>`).join(""), yz = h => { const e = $("#t_den"); if (e) e.innerHTML = h; };
    if (id === "arka" || id === "on") { yerel("ekranAcik", true); const k = await kameraAc($("#t_vid"), id === "on"); if (AL !== a) { if (k) k.getTracks().forEach(t => t.stop()); return; } if (!k) { if ($("#t_vid") && !AL.kaldi) kameraYok(); return; } AL.akis = k; }
    else if (id === "mikrofon") { a.mn = 99; a.mx = -99; izin("mikrofon", v => { if (AL !== a) return; if (v) yerel("ses", true); else window.sesGucu(null); }); }
    else if (id === "sensor") { a.en = 9e9; a.ex = -9e9; if (!VAR.ivme) yz('<p class="not uyari">Bu telefonda eğim algılayıcısı yok.</p>'); else { yz('<div class="kart"><div class="brm"><span>Eğim</span><b id="t_dsi">Telefonu yatır</b></div><div class="brm"><span>Yakınlık</span><b id="t_dsy">Sırada</b></div></div>' + this.varlar()); yerel("algi", "ivme"); } }
    else if (id === "pil") { const v = yerelVar("pil") ? cozJ(yerel("pil"), null) : null, r = pilOku(v); yz(r ? `<div class="kart">${sat([["Doluluk", "%" + r.yuzde + " · " + r.durum]].concat(r.sat.filter(x => /durum|kapasite|sıcaklığı|döngü/i.test(x[0]))))}</div><p class="not">Tahmini kapasiteyi telefonun kutusundaki mAh değeriyle karşılaştır; yüzde 80'in altıysa pil yorgundur. Tahmin kabadır, pil %50'nin üstündeyken daha doğru çıkar.</p>` : '<p class="not">Bu telefon pil bilgisini vermiyor. Ayarlar, Pil bölümüne bak.</p>'); }
    else if (id === "wifi") { const bak = () => { if (AL !== a || !$("#t_den")) return; const v = yerelVar("ag") ? cozJ(yerel("ag"), null) : agTarayici(), w = v && v.tur === "wifi"; yz(`<div class="kart"><div class="altyz ${w ? "" : "uyari"}" role="status">${w ? v.internet ? "Wi-Fi'ye bağlı, internet geliyor" : "Wi-Fi'ye bağlı ama internet gelmiyor" : "Şu an Wi-Fi'ye bağlı değil"}</div></div><button class="iki genis" data-a="agayar" data-v="wifi">Wi-Fi ayarları</button>`); a.z = setTimeout(bak, 2500); }; bak(); }
  },
  varlar() { const l = [["Pusula", VAR.pusula], ["Işık ölçer", VAR.isik], ["Jiroskop", VAR.jiroskop], ["Basınç ölçer", VAR.basinc]].filter(x => x[1] !== undefined); return `<p class="not">Bu telefonda: ${l.map(x => x[0] + (x[1] ? " var" : " yok")).join(", ")}. Ucuz modellerde bazıları zaten olmaz.</p>`; },
  algi(ne, x, y) {
    if (ne === "ivme" && $("#t_dsi")) { AL.en = Math.min(AL.en, x); AL.ex = Math.max(AL.ex, x); if (AL.ex - AL.en > 7 && !AL.iv) { AL.iv = true; $("#t_dsi").textContent = "Çalışıyor"; if (VAR.yakinlik) { $("#t_dsy").textContent = "Elini üst kenara yaklaştır"; yerel("algi", "yakinlik"); } else $("#t_dsy").textContent = VAR.yakinlik === false ? "Yok" : "Yeni sürümde ölçülür"; } }
    if (ne === "yakinlik" && $("#t_dsy")) { const yakin = x < Math.min(5, y || 5); if (yakin) AL.yk = true; $("#t_dsy").textContent = yakin ? "Yakın" : AL.yk ? "Çalışıyor" : "Elini üst kenara yaklaştır"; }
  },
  kapandi() { clearTimeout(AL.z); clearTimeout(AL.sz); kameraKapat(); yerel("algi", ""); yerel("ses", false); yerel("ekranAcik", false); if (AL.isikY) yerel("fener", false); ekranKapat(); } };
{ const e = window.sesGucu; window.sesGucu = v => { const g = $("#t_dmg"); if (!g) { e(v); return; } const a = $("#t_dma"); if (v == null) { a.className = "altyz uyari"; a.textContent = "Mikrofon açılamadı. İzni kontrol et."; return; } AL.mn = Math.min(AL.mn, v); AL.mx = Math.max(AL.mx, v); g.firstChild.style.width = Math.max(0, Math.min(100, (v + 80) / 70 * 100)) + "%"; a.className = "altyz"; a.textContent = AL.mx - AL.mn > 18 ? "Mikrofon sesini alıyor" : "Dinleniyor, konuş"; }; }
/** Paylaşılan sonuç; telefonun kimliği yoktur. */
function denMetin() { const t = denTel(), c = v => DENET.filter(x => denSonuc(x[0]) === v).map(x => x[1]); return ["Telefon denetimi · " + tarihYaz(K.denetim.z || Date.now(), true)].concat(t ? [t.ad].concat(t.sat.map(x => x[0] + ": " + x[1])) : [], c("iyi").length ? ["Sorunsuz: " + c("iyi").join(", ")] : [], c("sorun").length ? ["Sorun var: " + c("sorun").join(", ")] : [], c("atla").length ? ["Bakılmadı: " + c("atla").join(", ")] : [], ["IMEI ayrıca e-Devlet'ten sorgulanmalı."]).join("\n"); }
{ const e = pilOku; pilOku = p => { const r = e(p); if (r && p.dongu > 0) r.sat.push(["Şarj döngüsü", sayi(p.dongu, 0) + " kez"]); return r; }; }

// ---- cep barometresi: basınç algılayıcısı (hPa); yalnız bu ekran açıkken okur ----------------------------------------------------------------------
const BARO_ARA = 5 * 60000, BARO_GUN = 7 * 864e5;
/** Uluslararası standart atmosfer: basınçtan yükseklik (m). p0: deniz seviyesindeki basınç. */
const baroYuk = (p, p0) => 44330.77 * (1 - Math.pow(p / p0, .190263));
/** Bilinen yükseklikten deniz seviyesindeki basınç. */
const baroDeniz = (p, h) => p / Math.pow(1 - h / 44330.77, 5.25588);
/** Kayıtlara ekler: 5 dakikadan yakınsa sonuncuyu tazelemez, bir haftadan eskiyi atar. */
function baroEkle(l, z, p) { const s = l.length ? l[l.length - 1] : null; if (s && z - s[0] < BARO_ARA && z >= s[0]) return l; return l.filter(x => x[0] > z - BARO_GUN && x[0] <= z).concat([[z, Math.round(p * 10) / 10]]).slice(-600); }
/** Üç saatlik gidiş: 2–5 saat önceki okumaya göre. Kayıt yoksa null. {f: hPa, y: yazı} */
function baroGidis(l, z, p) {
  const e = l.filter(x => z - x[0] >= 2 * 36e5 && z - x[0] <= 5 * 36e5).sort((a, b) => Math.abs(z - a[0] - 3 * 36e5) - Math.abs(z - b[0] - 3 * 36e5))[0]; if (!e) return null; const f = (p - e[1]) / ((z - e[0]) / 36e5) * 3;
  return { f, y: f <= -3 ? "Hızlı düşüyor: hava bozabilir, rüzgâr artabilir" : f <= -1 ? "Düşüyor: hava bozabilir" : f >= 3 ? "Hızlı yükseliyor: hava açabilir, rüzgârlı olabilir" : f >= 1 ? "Yükseliyor: hava açabilir" : "Pek değişmiyor: hava böyle sürebilir" };
}
ALET.barometre = { ad: "Cep barometresi",
  ciz: () => VAR.basinc ? `${ust("Barometre", yuv("baroayar", "ayar", "Bulunduğun yüksekliği yaz"))}<div class="kart"><div class="dev" id="t_bp">–</div><div class="altyz" id="t_bpa" role="status">Bekleniyor</div></div><div class="kart uc"><span><b id="t_byu">–</b><small>Yükseklik</small></span><span><b id="t_bf">0 m</b><small>Buradan fark</small></span><span><b id="t_bg">–</b><small>3 saatte</small></span></div><button class="iki genis" data-a="barosifir">Yükseklik farkını sıfırla</button>
    ${bolme("barosure", [["1", "Son gün"], ["3", "3 gün"], ["7", "Hafta"]], S.barosure || "1")}<div class="kart"><canvas id="t_bgr" style="width:100%;height:150px;display:block" role="img" aria-label="Basınç geçmişi"></canvas><small id="t_bga"></small></div>
    <p class="not">Kesin tahmin değildir: basınç düşünce hava çoğu kez bozar, yükselince açar. Kat çıkmak, yokuş ya da asansör de basıncı değiştirir; gidişi aynı yerde durduysan dikkate al. Okuma yalnız bu ekran açıkken kaydedilir, telefonda kalır.</p>` : ust("Barometre") + (VAR.basinc === false ? algiYok("Telefonun basınç algılayıcısı yok; çoğunlukla üst modellerde bulunur.") : bos("bilgi", "Uygulamayı güncelle", "Cep barometresi için Alet Çantası'nın yeni sürümü gerekiyor. Ayarlar sekmesinden güncellemeye bak.")),
  acildi() { AL = {}; if (!VAR.basinc) return; yerel("algi", "basinc"); yerel("ekranAcik", true); algiNobet("#t_bpa"); baroCiz(); }, yenilendi() { if (VAR.basinc) { AL.son = 0; baroCiz(); if (AL.p) baroYaz(); } }, kapandi() { clearTimeout(AL.nobet); yerel("algi", ""); yerel("ekranAcik", false); },
  algi(ne, p) { if (ne !== "basinc" || !$("#t_bp") || !(p > 300 && p < 1200)) return; AL.p = AL.p ? AL.p + (p - AL.p) * .15 : p; AL.p1 = AL.p1 || AL.p; const z = Date.now(); if (z - (AL.son || 0) < 450) return; AL.son = z; const e = K.baro.l; K.baro.l = baroEkle(e, z, AL.p); if (K.baro.l !== e) { kaydet(); baroCiz(); } baroYaz(); } };
function baroYaz() {
  const p = AL.p, d = K.baro.d || 1013.25, g = baroGidis(K.baro.l, Date.now(), p), f = baroYuk(p, d) - baroYuk(AL.p1, d); if (!$("#t_bp")) return; $("#t_bp").innerHTML = p.toLocaleString("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "<small>hPa</small>";
  $("#t_byu").textContent = sayi(baroYuk(p, d), 0) + " m"; $("#t_bf").textContent = (f > .05 ? "+" : "") + sayi(Math.abs(f) < .05 ? 0 : f, 1) + " m"; $("#t_bg").textContent = g ? (g.f > .05 ? "+" : "") + sayi(Math.abs(g.f) < .05 ? 0 : g.f, 1) : "–"; const e = $("#t_bpa"); e.className = "altyz"; e.textContent = g ? g.y : "Gidiş için birkaç saat sonra yeniden aç";
}
function baroCiz() {
  const el = $("#t_bgr"); if (!el) return; const gun = Number(S.barosure || 1), z = Date.now(), z0 = z - gun * 864e5, l = K.baro.l.filter(x => x[0] >= z0), { c, w, h } = tuval(el), sol = 44, alt = h - 20, ust0 = 8;
  const mn0 = l.length ? Math.min(...l.map(x => x[1])) : 1008, mx0 = l.length ? Math.max(...l.map(x => x[1])) : 1018, or = (mn0 + mx0) / 2, yr = Math.max(4, (mx0 - mn0) / 2 + 1), mn = or - yr, mx = or + yr, X = t => sol + (t - z0) / (z - z0) * (w - sol - 8), Y = p => alt - (p - mn) / (mx - mn) * (alt - ust0);
  c.font = "11px Roboto,sans-serif"; c.fillStyle = renkO("--soluk"); c.strokeStyle = renkO("--cizgi"); c.lineWidth = 1; c.textAlign = "right"; c.textBaseline = "middle"; for (const p of [mn + yr * .2, or, mx - yr * .2]) { c.beginPath(); c.moveTo(sol, Y(p)); c.lineTo(w - 8, Y(p)); c.stroke(); c.fillText(sayi(p, 0), sol - 6, Y(p)); }
  c.textBaseline = "alphabetic"; c.textAlign = "left"; c.fillText(gun === 1 ? "24 saat önce" : gun + " gün önce", sol, h - 4); c.textAlign = "right"; c.fillText("şimdi", w - 8, h - 4);
  c.strokeStyle = c.fillStyle = renkO("--ana"); c.lineWidth = 2.5; c.lineJoin = "round"; c.beginPath(); l.forEach((x, i) => { if (i && x[0] - l[i - 1][0] < 6 * 36e5) c.lineTo(X(x[0]), Y(x[1])); else c.moveTo(X(x[0]), Y(x[1])); }); c.stroke(); for (const x of l.length < 40 ? l : l.slice(-1)) { c.beginPath(); c.arc(X(x[0]), Y(x[1]), 3, 0, 7); c.fill(); }
  $("#t_bga").textContent = l.length ? `En düşük ${sayi(mn0, 1)}, en yüksek ${sayi(mx0, 1)} hPa · ${l.length} okuma. Boşluklar uygulamanın kapalı olduğu zamanlardır.` : "Henüz okuma yok.";
}

// ---- kayıt, liste, yardım, eylemler -----------------------------------------------------------------------------------------------------------------
Object.assign(ALET_EK, { sokum: "tamir vida tornavida parca sok tak montaj demonte kap fotograf adim onarim", denetim: "ikinci el test kontrol telefon sinama hoparlor mikrofon kamera imei", barometre: "basinc hava yukseklik rakim hpa milibar kat firtina" });
GRUP.find(x => x[0] === "olcum")[2].push("barometre"); GRUP.find(x => x[0] === "telefon")[2].unshift("denetim"); GRUP.splice(1, 0, ["tamir", "Tamir", ["sokum"]]);
Object.assign(YARDIM, {
  sokum: "Yeni iş aç ve sökmeye başla. Her parçayı çıkarmadan önce fotoğrafını çek, vidalarını numaralı bir kaba koy, gerekirse sesle not yazdır, fotoğrafa ok ya da daire çiz. Toplarken “Takma”ya geç: son söktüğün önce gelir, taktıkça işaretle. İstediğin zaman bırak, kaldığın adımdan sürer. Sağ üstten PDF olarak paylaşabilirsin.",
  denetim: "İkinci el telefonu almadan önce bu denetimi o telefonun üstünde yap. Ekran, dokunma, ses, kamera, pil ve Wi-Fi tek tek denenir; her adımda gördüğünü işaretlersin. Sonunda özet çıkar. IMEI'yi e-Devlet'ten kendin sorgularsın.",
  barometre: "Havanın basıncını gösterir ve ekran açıkken kaydeder. Aynı yerdeyken basınç düşüyorsa hava bozabilir. “Yükseklik farkını sıfırla” deyip merdiven çıkarsan kaç metre çıktığını yaklaşık görürsün. Yüksekliğin doğru çıkması için sağ üstten bulunduğun yerin yüksekliğini bir kez yaz."
});
for (const a of ["sokum", "denetim", "barometre"]) { const t = ALET[a], c = t.ciz; t.ciz = p => { const h = c.call(t, p), d = yuv("yardim", "bilgi", "Nasıl kullanılır"), i = h.indexOf("</h1>"); return h.slice(0, i + 5) + d + h.slice(i + 5); }; }
Object.assign(ALET, { sokumis: sokIs, sokumcek: sokCek, sokumadim: sokAdimS, sokumciz: sokCiz, denadim: denAdim });
// fotoğraf bulunamazsa (yalnız yazılar geri yüklendiyse) kırık resim yerine söylenir
document.addEventListener("error", v => { const e = v.target; if (e && e.tagName === "IMG" && String(e.getAttribute("src")).startsWith("veri/sokum/")) { const k = e.closest(".sfo,.skf"); if (k) { k.classList.add("yokf"); k.innerHTML = k.classList.contains("sfo") ? "Fotoğraf bu telefonda yok" : ik("sokum"); } } }, true);
function sokAdPenceresi(i) { S.sokd = i ? i.id : ""; pencere("sokad", `<h2>${i ? "İşin adı" : "Yeni iş"}</h2><form id="g_sokad">${alan("f_sad", "Ne söküyorsun?", i ? i.ad : "", 'maxlength="60" placeholder="Çamaşır makinesi pompası"')}<button class="ana genis">${i ? "Kaydet" : "Başla"}</button></form>`); $("#f_sad").focus(); }
const EK7_EYLEM = {
  sokyeni: () => { if (K.sokum.length >= SOK_IS) serit("En çok " + SOK_IS + " iş tutulur. Biten işlerden birini sil."); else sokAdPenceresi(null); }, sokac: d => sayfaAc("sokumis", { id: d.v }),
  sokmenu: () => { const i = sokSuan(); if (i) pencere("sokmenu", `<h2>${kac(i.ad)}</h2><div class="grp">${satir("sokpdf", "paylas", "PDF olarak paylaş", "Fotoğraflar, kaplar ve notlar")}${satir("sokyazi", "yazi", "Yalnız yazıyı paylaş")}${satir("sokadd", "kalem", "Adını değiştir")}${satir("soksil", "cop", "İşi sil", "Fotoğraflarıyla birlikte")}</div>`); },
  sokadd: () => { const i = sokSuan(); pencereKapat(); if (i) sokAdPenceresi(i); }, soksil: () => { const i = sokSuan(); pencereKapat(); if (i) sor("“" + i.ad + "” silinsin mi?", "Sil", () => { sokFotoSil(i.adim.map(a => a.f)); K.sokum = K.sokum.filter(x => x !== i); kaydet(); sayfaGeri(); serit("İş silindi"); }, "Fotoğrafları da silinir, geri getirilemez."); },
  sokyazi: () => { const i = sokSuan(); pencereKapat(); if (i) yerel("paylas", sokYazi(i)); },
  sokpdf: () => { const i = sokSuan(); pencereKapat(); if (!i) return; if (!i.adim.length) { serit("Önce adım ekle"); return; } if (S.sokpdf) return; if (yerelVar("sokumPdf")) { S.sokpdf = true; serit("PDF hazırlanıyor…"); yerel("sokumPdf", JSON.stringify(sokMetin(i))); } else yerel("yazdir", i.ad, `<html><body style="font-family:sans-serif">${sokYazi(i).split("\n").map(x => `<p>${kac(x)}</p>`).join("")}</body></html>`); },
  sokasama: d => { const i = sokSuan(); if (!i) return; i.asama = d.v; i.z = Date.now(); kaydet(); ciz(); $("#ekran").scrollTop = 0; }, sokekle: () => { const i = sokSuan(); if (!i) return; if (i.adim.length >= SOK_ADIM) { serit("Bir işte en çok " + SOK_ADIM + " adım olur"); return; } sayfaAc("sokumcek", { id: i.id }); },
  sokcek: () => { const i = sokSuan(), y = ustSayfa(), v = $("#t_vid"), r = i && v && sokKare(v); if (!r) { serit("Kamera henüz hazır değil"); return; } const ad = sokNo("f") + ".jpg"; if (yerel("sokumYaz", ad, r.u) !== true) { serit("Fotoğraf kaydedilemedi. Telefonda yer kalmamış olabilir."); return; } yerel("titre", 30); if (y.p.yen) { const a = sokAdim(i, y.p.yen); if (a) { sokFotoSil([a.f]); a.f = ad; a.o = r.o; a.c = []; kaydet(); } else sokFotoSil([ad]); sayfaGeri(); return; } sayfaAc("sokumadim", { id: i.id, a: sokYeniAdim(i, ad, r.o).id, cek: 1 }); },
  sokbos: () => { const i = sokSuan(); if (i) sayfaAc("sokumadim", { id: i.id, a: sokYeniAdim(i).id, cek: 1 }); }, sokadimac: d => { const i = sokSuan(); if (i) sayfaAc("sokumadim", { id: i.id, a: d.v }); }, sokyenile: () => { const y = ustSayfa(); sayfaAc("sokumcek", { id: y.p.id, yen: y.p.a }); }, sokciz: () => { const y = ustSayfa(); sayfaAc("sokumciz", { id: y.p.id, a: y.p.a }); },
  sokliste: () => { while (ustSayfa() && ustSayfa().ad !== "sokumis") S.yol.pop(); ciz(); }, sokadimsil: () => { const i = sokSuan(), a = sokSuanA(); if (a) sor("Bu adım silinsin mi?", "Sil", () => { sokFotoSil([a.f]); i.adim = i.adim.filter(x => x !== a); kaydet(); sayfaGeri(); }, "Fotoğrafı da silinir."); },
  sokkap: d => { const a = sokSuanA(); if (!a) return; const n = (/^\d+$/.test(a.k) ? Number(a.k) : 0) + Number(d.v); a.k = n > 0 ? String(Math.min(999, n)) : ""; $("#f_skap").value = a.k; kaydet(); }, sokkapyok: () => { const a = sokSuanA(); if (!a) return; a.k = ""; $("#f_skap").value = ""; kaydet(); },
  sokses: () => { S.sokses = ustSayfa().p.a; yerel("sesAra", "Bu adımın notunu söyle"); }, soktasi: d => { const i = sokSuan(), a = sokSuanA(); if (!a) return; const n = i.adim.indexOf(a), m = n + Number(d.v); if (m < 0 || m >= i.adim.length) return; i.adim.splice(n, 1); i.adim.splice(m, 0, a); kaydet(); ciz(); },
  soktakti: d => { const i = sokSuan(), a = sokAdim(i, d.v); if (!a) return; a.t = true; i.z = Date.now(); kaydet(); yerel("titre", 30); ciz(); $("#ekran").scrollTop = 0; }, soktak: d => { const a = sokAdim(sokSuan(), d.v); if (a) { a.t = !a.t; kaydet(); ciz(); } }, sokgeri: () => { const i = sokSuan(), s = sokSira(i); if (i.adim[s + 1]) { i.adim[s + 1].t = false; kaydet(); ciz(); } }, soksifir: () => { const i = sokSuan(); i.adim.forEach(a => { a.t = false; }); kaydet(); ciz(); },
  sokbuyut: d => { const a = sokAdim(sokSuan(), d.v); if (!a || !a.f) return; const b = ekranOrt("sbt", `<button aria-label="Kapat">${sokResim(a, "")}</button>`); $(".sfo", b).style.maxWidth = `min(100vw, calc(100vh * ${a.o}))`; b.firstChild.onclick = v => { v.stopPropagation(); ekranKapat(); }; },
  soktur: d => { S.soktur = d.v; ciz(); }, sokgerial: () => { const a = sokSuanA(); if (a && a.c.length) { a.c.pop(); kaydet(); sokCiz.ck(); } }, soktemiz: () => { const a = sokSuanA(); if (!a || !a.c.length) return; const e = a.c; a.c = []; kaydet(); sokCiz.kur(); serit("Çizgiler silindi", "Geri al", () => { a.c = e; kaydet(); if (ustSayfa() && ustSayfa().ad === "sokumciz") sokCiz.kur(); }); },
  bflas7: async () => { if (!AL.iz) return; AL.isik = !AL.isik; try { await AL.iz.applyConstraints({ advanced: [{ torch: AL.isik }] }); } catch (x) { AL.isik = false; serit("Işık açılamadı"); } },
  denadim: d => sayfaAc("denadim", { i: Number(d.v) }), denpaylas: () => yerel("paylas", denMetin()), denimei: () => { if (yerel("ac", "https://www.turkiye.gov.tr/imei-sorgulama") === false) serit("Tarayıcı açılamadı"); }, densifir: () => { const e = K.denetim; K.denetim = { z: 0, s: {}, e: [] }; kaydet(); ciz(); serit("Sonuçlar silindi", "Geri al", () => { K.denetim = e; kaydet(); ciz(); }); },
  denrenk: () => ekranRenkBasla(), dendokun: () => ekranDokunBasla(), dentitre: () => { yerel("titre", 600); }, denses: () => { bipHazir(); const a = AL; [[220, "kalın"], [880, "orta"], [3500, "ince"]].forEach((x, i) => setTimeout(() => { if (AL === a) bip(x[0], .55); }, i * 800)); serit("Sırayla kalın, orta ve ince ses çalıyor"); },
  denflas: () => { AL.isikY = !AL.isikY; if (yerel("fener", AL.isikY) === false) { AL.isikY = false; serit(VAR.fener ? "Işık açılamadı. Kamera başka yerde açık olabilir" : "Bu telefonda flaş yok"); } },
  denson: d => { const p = ustSayfa().p; K.denetim.s[DENET[p.i][0]] = d.v; K.denetim.z = Date.now(); kaydet(); $("#serit").hidden = true; const s = denSiradaki(); if (s < 0) { sayfaGeri(); $("#ekran").scrollTop = 0; } else { p.i = s; ciz(); $("#ekran").scrollTop = 0; } },
  barosure: d => { S.barosure = d.v; ciz(); }, barosifir: () => { AL.p1 = AL.p; if (AL.p) baroYaz(); serit("Şimdi çık ya da in, fark burada yazar"); },
  baroayar: () => pencere("baro", `<h2>Bulunduğun yükseklik</h2><p class="not">Denizden kaç metre yukarıdasın? Yazarsan yükseklik bundan sonra buna göre çıkar. Bilmiyorsan boş bırak; ortalama deniz basıncı kullanılır ve sonuç onlarca metre şaşabilir.</p><form id="g_baro">${alan("f_byu", "Metre", K.baro.h === null || K.baro.h === undefined ? "" : K.baro.h, 'inputmode="decimal"')}<button class="ana genis">Kaydet</button></form>`)
};
const EK7_GIRDI = { f_skap: x => { const a = sokSuanA(); if (a) { a.k = x.value.trim().slice(0, 12); kaydet(); } }, f_snot: x => { const a = sokSuanA(); if (a) { a.n = x.value.slice(0, 500); kaydet(); } } };
const EK7_DEGIS = {}; DEN_ELLE.forEach((m, n) => { EK7_DEGIS["den_" + n] = x => { const l = (K.denetim.e || []).filter(q => q !== n); K.denetim.e = x.checked ? l.concat(n) : l; kaydet(); }; });
const EK7_GONDER = {
  g_sokad: () => { const ad = deger("f_sad").trim().slice(0, 60) || "Söküp takma " + tarihYaz(Date.now()), e = sokBul(S.sokd); if (e) { e.ad = ad; kaydet(); pencereKapat(); ciz(); return; } const i = { id: sokNo(), ad, z: Date.now(), asama: "sok", adim: [] }; K.sokum.push(i); kaydet(); document.activeElement.blur(); pencereKapat(); sayfaAc("sokumis", { id: i.id }); },
  g_baro: () => { const m = deger("f_byu").trim(), h = sayiOku(m); if (!m) { K.baro.d = 0; K.baro.h = null; } else if (h == null || h < -400 || h > 6000) { serit("Metreyi sayı olarak yaz: 85 gibi"); return; } else if (!AL.p) { serit("Önce algılayıcıdan okuma gelsin"); return; } else { K.baro.h = h; K.baro.d = Math.round(baroDeniz(AL.p, h) * 100) / 100; } kaydet(); pencereKapat(); if (AL.p && $("#t_bp")) baroYaz(); }
};
{ const e = window.sesGeldi; window.sesGeldi = l => { const id = S.sokses; if (!id) { if (e) e(l); return; } S.sokses = ""; if (l === null) { serit("Bu telefonda sesle yazma yok"); return; } const m = l && l[0]; if (!m) return; let a = null; for (const i of K.sokum) a = a || sokAdim(i, id); if (!a) return; a.n = ((a.n ? a.n.trim() + " " : "") + m).slice(0, 500); kaydet(); const t = $("#f_snot"); if (t && sokSuanA() === a) t.value = a.n; }; }
/** Bozuk ya da eski yedekten gelen kayıtları ayıklar. */
function ek7Duzelt() {
  const o = v => v && typeof v === "object" && !Array.isArray(v) ? v : {}, yz = v => typeof v === "string" || typeof v === "number" ? String(v) : "", say = (v, d) => typeof v === "number" && isFinite(v) ? v : d, d = v => Array.isArray(v) ? v : [], kim = (v, n) => /^[a-z0-9]{1,30}$/.test(v) ? v : "x" + n;
  K.sokum = d(K.sokum).map(o).map((i, n) => ({ id: kim(i.id, n), ad: yz(i.ad).slice(0, 60) || "Söküp takma", z: say(i.z, Date.now()), asama: i.asama === "tak" ? "tak" : "sok", adim: d(i.adim).map(o).slice(0, SOK_ADIM).map((a, m) => ({ id: kim(a.id, m), f: /^[a-z0-9]{1,24}\.jpg$/.test(a.f) ? a.f : "", o: a.o > .2 && a.o < 5 ? a.o : 1, k: yz(a.k).slice(0, 12), n: yz(a.n).slice(0, 500), c: d(a.c).filter(c => Array.isArray(c) && (c[0] === "ok" || c[0] === "daire") && c.length === 5 && c.slice(1).every(x => typeof x === "number" && x >= 0 && x <= 1)).slice(0, 20), t: !!a.t })) }));
  const s = o(o(K.denetim).s), r = {}; for (const x of DENET) if (DEN_SON[s[x[0]]]) r[x[0]] = s[x[0]]; K.denetim = { z: say(o(K.denetim).z, 0), s: r, e: d(o(K.denetim).e).filter(x => typeof x === "number") };
  const b = o(K.baro); K.baro = { l: d(b.l).filter(x => Array.isArray(x) && x.length === 2 && x[0] > 0 && x[1] > 300 && x[1] < 1200).slice(-600), d: b.d > 800 && b.d < 1200 ? b.d : 0, h: typeof b.h === "number" ? b.h : null };
}
