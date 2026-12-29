"use strict";
/* Çarpım Kapmaca: tablette yan yana iki kişi ya da telefona karşı. Sırası gelen iki sayıdan birini değiştirir, çarpımı tahtada bulup kapar; yan yana 3 (kısa) ya da 4 (uzun) kapan oyunu bitirir.
   Kayıt: K.bilgi.kapmaca {kisi, n, b: ilk başlayan}. Yanlış dokunuş sırayı götürmez. Skor tutulmaz, sıralama yoktur. */
OYUNLAR.push({ id: "kapmaca", grup: "iki", ad: "Çarpım Kapmaca", alt: "Aynı tablette iki kişi, sırayla", renk: "#E5DBFF", resim: `<rect x="12" y="12" width="76" height="76" rx="8" fill="#fff" ${cizg}/><path d="M37 12v76M63 12v76M12 37h76M12 63h76" ${cizg}/><circle cx="25" cy="75" r="8" fill="#4C8BF5" ${cizg}/><circle cx="50" cy="50" r="8" fill="#4C8BF5" ${cizg}/><circle cx="75" cy="25" r="8" fill="#4C8BF5" ${cizg}/><rect x="18" y="17" width="15" height="15" rx="2" fill="#FF9E42" ${cizg}/><rect x="68" y="68" width="15" height="15" rx="2" fill="#FF9E42" ${cizg}/>` });
/** 1–9 arası iki sayının bütün çarpımları: tam 36 tane, 6×6 tahta */
const KPS = (() => { const l = []; for (let a = 1; a < 10; a++) for (let b = a; b < 10; b++) if (!l.includes(a * b)) l.push(a * b); return l.sort((x, y) => x - y); })();
const KPAD = ["Mavi", "Turuncu"], KPR = ["#4C8BF5", "#FF9E42"], KPYON = [[1, 0], [0, 1], [1, 1], [1, -1]];
/** Tahtada s oyuncusunun yan yana n karesi; yoksa null. d: 36 kare, −1 boş */
function kpSira(d, s, n) { for (let i = 0; i < 36; i++) for (const [x, y] of KPYON) { const l = []; for (let k = 0; k < n; k++) { const X = i % 6 + x * k, Y = tam(i / 6) + y * k; if (X < 0 || X > 5 || Y < 0 || Y > 5 || d[Y * 6 + X] !== s) break; l.push(Y * 6 + X); } if (l.length === n) return l; } return null; }
/** Oynanabilecek hamleler: [hangi sayı (0, 1), yeni değer, kare] */
function kpHamle(t) { const l = []; for (let r = 0; r < 2; r++) for (let v = 1; v < 10; v++) if (v !== t.s[r]) { const k = KPS.indexOf(v * t.s[1 - r]); if (t.d[k] < 0) l.push([r, v, k]); } return l; }
/** Telefon: çoğu kez kazanan ya da kapatan kareyi görür, bazen görmez. */
function kpTelefon(t) { const l = kar(kpHamle(t)), bul = s => l.find(h => { t.d[h[2]] = s; const r = kpSira(t.d, s, t.n); t.d[h[2]] = -1; return r; }); return rast(10) < 6 && bul(1) || rast(10) < 6 && bul(0) || l[0]; }
const kpB = () => { const b = drlB("kapmaca", { kisi: 2, n: 3, b: 0 }); if (b.kisi !== 1) b.kisi = 2; if (b.n !== 4) b.n = 3; return b; };
const kpKim = s => S.kp.kisi === 1 ? s ? "Telefon" : "Sen" : KPAD[s], kpSor = () => { const t = S.kp; return t.sec ? t.sec[0] ? t.s[0] + " × " + t.sec[1] : t.sec[1] + " × " + t.s[1] : ""; };
SAYFA.kapmaca = { ciz: () => { const b = kpB(); return ust("Çarpım Kapmaca") + bolme("kpkisi", [[2, "İki kişi"], [1, "Telefona karşı"]], b.kisi) + `<div class="kart"><p>1. Sıra sende: iki sayıdan <b>yalnız birini</b> değiştir.</p><p>2. Çarpımını tahtada bul, dokun, kap.</p><p>3. Yan yana, alt alta ya da çapraz <b>${b.n} kare</b> kapan oyunu bitirir.</p></div>${bolme("kpn", [[3, "Kısa: 3 kare"], [4, "Uzun: 4 kare"]], b.n)}<p class="not">${b.kisi === 2 ? "Tableti ortaya koyun, sırayla oynayın. Takılana ipucu çıkar, sıra kaybolmaz." : "Telefon bazen iyi bir kareyi gözden kaçırır."}</p><button class="ana genis" data-a="kpbas">Başla</button>`; } };
function kpTahta() {
  const t = S.kp, ip = t.yh > 1 && t.sec ? KPS.indexOf(t.sec[1] * t.s[1 - t.sec[0]]) : -1; return KPS.map((v, i) => { const x = i % 6 * 50, y = tam(i / 6) * 50, s = t.d[i], k = t.sira && t.sira.includes(i);
    return `<g ${s < 0 && !t.bit ? `data-a="kpk" data-v="${i}" role="button"` : 'role="img"'} aria-label="${v}${s < 0 ? "" : ", " + kpKim(s)}"><rect x="${x + 1.5}" y="${y + 1.5}" width="47" height="47" rx="7" fill="${s < 0 ? i === ip ? "#B8EBC4" : "#fff" : KPR[s]}" stroke="#1D2540" stroke-width="${k ? 5 : i === t.son ? 3.5 : 1.5}"/>${s === 0 ? `<circle cx="${x + 25}" cy="${y + 25}" r="17" fill="#fff"/>` : s === 1 ? `<rect x="${x + 9}" y="${y + 9}" width="32" height="32" rx="3" fill="#fff"/>` : ""}<text x="${x + 25}" y="${y + 32}" font-size="20" font-weight="800" text-anchor="middle" fill="#1D2540">${v}</text></g>`; }).join("");
}
const kpSerit = r => { const t = S.kp, v = t.sec && t.sec[0] === r ? t.sec[1] : t.s[r]; return `<div class="kps" role="group" aria-label="${r + 1}. sayı">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<button data-a="kps" data-v="${i}" data-n="${r}" class="${i === v ? "sec" : ""}" aria-pressed="${i === v}" ${t.bit || t.kisi === 1 && t.kim ? "disabled" : ""}>${i}</button>`).join("")}</div>`; };
SAYFA.kpoyun = { tam: true, kapandi: () => { if (S.kp) clearTimeout(S.kp.z); }, ciz: () => {
  const t = S.kp; if (!t) return ust("Çarpım Kapmaca");
  return ust("Çarpım Kapmaca") + `<div class="mas thm"><div class="mast"><svg class="mass" viewBox="-3 -3 306 306">${kpTahta()}</svg></div><div class="masp"><div class="kpt k${t.kim}" role="status"><i aria-hidden="true"></i><span>${t.bit ? "Oyun bitti" : t.kisi === 1 && !t.kim ? "Sıra sende" : "Sıra: " + kpKim(t.kim)}</span></div>${dlNot(t.m, t.mt)}${t.bit ? '<button class="ana genis" data-a="kpbit">Bitir</button>' : kpSerit(0) + '<div class="kpc" aria-hidden="true">×</div>' + kpSerit(1)}</div></div>`;
} };
function kpAl(k) {
  const t = S.kp, s = t.kim; if (t.sec) t.s[t.sec[0]] = t.sec[1]; const kim = kpKim(s), is = t.s[0] + " × " + t.s[1] + " = " + KPS[k]; t.d[k] = s; t.son = k; t.sec = null; t.yh = 0; t.sira = kpSira(t.d, s, t.n); t.mt = "d";
  if (t.sira) { t.bit = 1; t.sonuc = s; t.m = is + ". " + (t.kisi === 1 && !s ? "Yan yana " + t.n + " kare kaptın!" : kim + " yan yana " + t.n + " kare kaptı!"); return; }
  t.kim = 1 - s; if (!kpHamle(t).length) { t.bit = 1; t.sonuc = -1; t.m = is + ". Kapılacak kare kalmadı, berabere!"; return; }
  t.m = is + ". " + (t.kisi === 1 && !t.kim ? "Şimdi sen: bir sayıyı değiştir." : t.kisi === 1 ? "Telefon düşünüyor…" : kpKim(t.kim) + ", bir sayıyı değiştir."); if (t.kisi === 1 && t.kim) kpTelSira();
}
function kpTelSira() { const t = S.kp; clearTimeout(t.z); t.z = setTimeout(() => { if (S.kp !== t || t.bit || !t.kim || !ustSayfa() || ustSayfa().ad !== "kpoyun") return; const h = kpTelefon(t); t.sec = [h[0], h[1]]; kpAl(h[2]); ciz(); }, 1100); }
Object.assign(EYLEM, {
  kpkisi: d => { kpB().kisi = Number(d.v); kaydet(); ciz(); }, kpn: d => { kpB().n = Number(d.v); kaydet(); ciz(); },
  kpbas: () => { const b = kpB(); b.b = b.b ? 0 : 1; kaydet(); const t = S.kp = { kisi: b.kisi, n: b.n, d: KPS.map(() => -1), s: [ar(2, 9), ar(2, 9)], kim: b.kisi === 1 ? 0 : 1 - b.b, sec: null, yh: 0, bit: 0, son: -1, mt: "" }; t.m = (t.kisi === 1 ? "Sen başla" : kpKim(t.kim) + " başlasın") + ": bir sayıyı değiştir."; sayfaAc("kpoyun"); },
  kps: d => { const t = S.kp, r = Number(d.n), v = Number(d.v); if (!t || t.bit || t.kisi === 1 && t.kim) return; t.yh = 0; t.mt = ""; if (v === t.s[r]) { t.sec = null; t.m = "İki sayıdan birini değiştir."; ciz(); return; } t.sec = [r, v]; const k = KPS.indexOf(v * t.s[1 - r]); if (t.d[k] >= 0) { t.m = kpSor() + " = " + KPS[k] + ", bu kare dolu. Başka sayı dene."; t.sec = null; t.mt = "y"; } else t.m = kpSor() + " kaç eder? Tahtada bul."; ciz(); },
  kpk: d => {
    const t = S.kp, k = Number(d.v); if (!t || t.bit || t.d[k] >= 0 || t.kisi === 1 && t.kim) return; if (!t.sec) { t.m = "Önce aşağıdaki sayılardan birini değiştir."; t.mt = ""; ciz(); return; }
    const [r, v] = t.sec, b = t.s[1 - r]; if (KPS[k] === v * b) { if (t.kisi === 1) hfYaz("carpbol/tablo", !t.yh); kpAl(k); kaydet(); ciz(); return; }
    t.yh++; t.mt = "y"; t.m = t.yh > 1 ? kpSor() + " = " + v * b + ". Yeşil kareye dokun." : kpSor() + ", " + KPS[k] + " etmez. " + v + " tane " + b + " kaç eder?"; if (yerelVar("titre")) yerel("titre", 30); ciz();
  },
  kpbit: () => { const t = S.kp; if (!t || !t.bit) return; S.kp = null; turBitti("kapmaca", t.kisi === 1 && t.sonuc === 0 ? 3 : 2, t.sonuc < 0 ? "Berabere bitti. Güzel oyundu!" : t.kisi === 1 ? t.sonuc ? "Bu kez telefon tamamladı. İyi çarptın!" : "Sırayı sen tamamladın!" : KPAD[t.sonuc] + " sırayı tamamladı. İkinizin de eline sağlık!"); }
});
