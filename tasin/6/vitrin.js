"use strict";
/* Mağazanın vitrini: arama, neler geldi, kısa kullanım, cihaza göre kurma listesi, istenmeyeni gizleme. */
const IPUCU = {
  asistan: ["Mikrofona dokun, konuşur gibi söyle: “Yarın 9'da sütçüyü ara diye hatırlat”.", "“Ne yapabilirsin?” dersen bütün işleri sayar.", "“Dükkânı açıyorum” gibi tek sözle birkaç işi birden yapar: Hazır işler."],
  cuzdan: ["Artı düğmesiyle harcamanı yaz; kategoriyi kendisi önerir.", "Daha bölümünde bütçe, sabit ödemeler ve yıl özeti var.", "Ayda bir yedek al."],
  tarayici: ["Kâğıdı düz bir yere koy, kenarlar yeşil olunca kendisi çeker.", "Çektiğin belgenin yazısını okur, içinde arama yapabilirsin.", "Paylaş'tan PDF ya da resim olarak gönder."],
  radyo: ["Yıldızladığın radyolar en üstte durur.", "Dünya haritasında bir şehre dokun, oranın radyosunu dinle.", "Alarm'dan sabah sevdiğin radyoyla uyan."],
  podcast: ["Konuyu yaz, Bölümler'e dokun: bölümlerin içinde de arar.", "İndirdiğin bölümü internetsiz dinlersin."],
  arac: ["Hedefi söyle: “Akhisar'a git”. Yolun radarları ve havası önce çıkar.", "“Yolda kaç radar var”, “yolda hava nasıl” diye sor.", "Tablette GPS yoksa telefonunun konumunu verebilirsin: Ayarlar'da."],
  hoparlor: ["Her cihaza kur, 6 haneli kodla eşleştir, birinden çal.", "Yankı duyarsan o cihazın gecikme ayarını oynat."],
  kumanda: ["Önce “Bu telefonda çalışıyor mu?” denemesini yap.", "Bilgisayara program kurman gerekmez, Bluetooth'tan eşleştir."],
  ekran: ["Bir manzara seç, Duvar kâğıdı yap'a dokun.", "Ana ekran kutusunu eklemek için ana ekranda boş yere basılı tut."],
  kalkan: ["Bir site ya da uygulama açılmazsa “Bozulan uygulamayı düzelt”e gir.", "Aynı anda başka VPN çalışmaz."],
  tuzak: ["Şüpheli mesajı basılı tut, Paylaş, Tuzak Avcısı.", "QR kodu açmadan önce buradan denetle."],
  haberci: ["İzlemek istediğin sözü yaz; haberi çıkınca bildirim gelir.", "Xiaomi'de pil ayarını “Kısıtlama yok” yap."],
  okul: ["Çocuğun telefonuna yalnız bunu kurman yeter.", "Anne Baba Köşesi'nden süreyi ve ödülleri ayarla."],
  dunya: ["Haritada uçağa ya da depreme dokun, bilgisi açılır."], alet: ["En çok kullandığın aleti yıldızla, üste çıksın."], esnaf: ["Hesabı bitince paylaş düğmesiyle gönder."], zil: ["Şarkıyı seç, güzel yerini kes, Zil yap'a dokun."],
  pano: ["Ana ekranda boş yere basılı tut, kutulardan Pano'yu seç."], gezi: ["Ayı, bütçeni ve kiminle gideceğini seç; yerler ona göre sıralanır."]
};
/** Cihaza göre hazır listeler. */
const KUTU = [["telefon", "Telefonum", ["asistan", "cuzdan", "tarayici", "radyo", "podcast", "arac", "kalkan", "tuzak", "haberci", "alet", "zil", "ekran", "hoparlor", "kumanda", "dunya", "gezi", "esnaf", "pano"]], ["tablet", "Evdeki tablet", ["radyo", "podcast", "hoparlor", "dunya", "ekran", "okul", "gezi", "kalkan", "tarayici"]], ["araba", "Arabadaki tablet", ["arac", "radyo", "podcast", "hoparlor", "asistan"]], ["cocuk", "Çocuğun telefonu", ["okul"]], ["buyuk", "Büyüklerin telefonu", ["tuzak", "kalkan", "radyo", "alet"]]];
const gizliMi = u => (K.gizli || []).includes(u), kurulur = () => UYG.filter(x => !dr(x.u).kurulu && dr(x.u).yeni && !gizliMi(x.u));
/** Türkçe harf farkı gözetmeyen arama. */
const vSade = s => String(s).toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, c => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" })[c]);
function vAra(q) { const l = vSade(q).split(/\s+/).filter(Boolean); return UYG.filter(x => { const t = vSade(x.ad + " " + x.ne + " " + (IPUCU[x.u] || []).join(" ") + " " + (YENI[x.u] || []).map(y => y[1].map(z => z.join(" ")).join(" ")).join(" ")), a = vSade(x.ad + " " + x.ne); x.puan = l.every(k => a.includes(k)) ? 0 : 1; return l.every(k => t.includes(k)); }).sort((a, b) => a.puan - b.puan); }
const vBul = () => { const l = vAra(S.ara), g = (YENI && l) || []; return g.length ? grup(g.length + " uygulama", g) : '<p class="not">Bunu yapan bir uygulama bulunamadı. Başka bir sözle dene.</p>'; };
/** Yenilikler: kurulu uygulamalarda, görülmemişler önce. */
const yeniNo = u => YENI[u] && YENI[u][0] ? YENI[u][0][0] : 0, gorulmedi = u => dr(u).kurulu && yeniNo(u) > ((K.gordu || {})[u] || 0), gorulmeyen = () => UYG.filter(x => gorulmedi(x.u));
const yeniH = (u, n) => (YENI[u] || []).slice(0, n || 9).map(y => y[1].map(z => `<div class="sat"><span>${z[0] ? `<b>${kac(z[0])}</b>` : ""}<small>${kac(z[1])}</small></span></div>`).join("")).join("");
function vitrinUst() { const n = gorulmeyen().length; return `<label class="vara">${ik("ara")}<input id="f_mara" type="search" placeholder="Uygulama ya da iş ara: fiş, radar, zil…" value="${kac(S.ara || "")}" autocomplete="off" aria-label="Mağazada ara"></label><button class="iki genis" data-a="yenilikler">Neler geldi${n ? ` · ${n} uygulamada yeni` : ""}</button>`; }
const vitrinAlt = () => { const g = (K.gizli || []).filter(u => !dr(u).kurulu); return g.length ? `<h2 class="bs">Gizlediklerin</h2><div class="grp">${g.map(u => `<div class="sat"><span><b>${kac(bul(u).ad)}</b></span><button class="kc" data-a="goster" data-v="${kac(u)}" aria-label="${kac(bul(u).ad)}: yeniden göster">Göster</button></div>`).join("")}</div>` : ""; };
/** Arama sırasında yalnız liste yenilenir, yazılan kutu yerinde kalır. */
const listeYaz = () => { const e = document.getElementById("t_ml"); if (e) e.innerHTML = S.ara ? vBul() : magazaL(); };
const yenilikP = { ciz: () => { const g = S.yg || [], l = UYG.filter(x => dr(x.u).kurulu && YENI[x.u]).sort((a, b) => g.includes(b.u) - g.includes(a.u)); return ust("Neler geldi") + '<p class="not">Uygulamaların çoğu kendiliğinden yenilenir. Son gelenler burada; görmüyorsan uygulamayı internet açıkken bir kez kapatıp aç.</p>' + (l.length ? l.map(x => `<h2 class="bs">${kac(x.ad)}${g.includes(x.u) ? ' <em class="yni">Yeni</em>' : ""}</h2><div class="grp">${yeniH(x.u, 1)}<button class="sat vac" data-a="ac" data-v="${x.u}"><span>Uygulamayı aç</span></button></div>`).join("") : '<p class="not">Kurulu uygulama yok.</p>'); } };
const secP = { ciz: () => { const l = kurulur(), s = S.sec || [], n = l.filter(x => s.includes(x.u)).length; return ust("Hangileri kurulsun?") + '<p class="not">Bu cihazı ne için kullanacaksın? Hazır listeyi seç, istemediğinin işaretini kaldır.</p>' + cipler("kutu", KUTU.map(k => [k[0], k[1]]), S.kutu || "", true) + (l.length ? `<div class="grp">${l.map(x => `<div class="uy"><label class="git">${simge(x.u, x.p)}<span><b>${kac(x.ad)}</b><small>${kac(x.ne)}</small></span><input type="checkbox" data-d="vsec" data-u="${x.u}" ${s.includes(x.u) ? "checked" : ""}></label></div>`).join("")}</div><button class="ana genis" data-a="seckur" ${n ? "" : "disabled"}>${n ? sifSay(n) + " kur" : "Önce seç"}</button><p class="not">Android her biri için bir kez sorar, “Yükle” de.</p>` : '<p class="not">Kurulabilecek bütün uygulamalar bu cihazda var.</p>'); } };
/** Uygulama sayfasının altı. */
const uygEk = u => (IPUCU[u] ? `<h2 class="bs">Nasıl kullanılır</h2><div class="grp">${IPUCU[u].map(i => `<div class="sat"><span>${kac(i)}</span></div>`).join("")}</div>` : "") + (YENI[u] ? `<h2 class="bs">Son gelenler</h2><div class="grp">${yeniH(u)}</div>` : "") + (!dr(u).kurulu ? `<button class="iki genis" data-a="${gizliMi(u) ? "goster" : "gizle"}" data-v="${u}">${gizliMi(u) ? "Mağazada yeniden göster" : "Bunu istemiyorum, gizle"}</button>` : "");
const VEY = {
  yenilikler: () => { S.yg = gorulmeyen().map(x => x.u); K.gordu = Object.assign({}, K.gordu); UYG.forEach(x => { if (dr(x.u).kurulu && yeniNo(x.u)) K.gordu[x.u] = yeniNo(x.u); }); kaydet(); sayfaAc("yenilikler"); },
  gizle: d => { K.gizli = listeSec(K.gizli, d.v, false); kaydet(); S.seritKal = true; sayfaGeri(); serit(bul(d.v).ad + " gizlendi", "Geri al", () => { K.gizli = listeSec(K.gizli, d.v, true); kaydet(); ciz(); }); }, goster: d => { K.gizli = listeSec(K.gizli, d.v, true); kaydet(); ciz(); },
  secac: () => { S.sec = []; S.kutu = ""; sayfaAc("sec"); }, kutu: d => { S.kutu = d.v; const k = KUTU.find(x => x[0] === d.v); S.sec = k ? k[2].slice() : []; ciz(); }, seckur: () => { const l = kurulur().filter(x => (S.sec || []).includes(x.u)).map(x => x.u); if (!l.length) return; S.sec = []; sayfaGeri(); siraBasla(l); }
};
