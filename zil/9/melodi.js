"use strict";
/* Hazır melodiler: telif süresi dolmuş ezgiler ve kendi tınılarımız. melodiYap(ezgi, çalgı) → 16 bit tek kanal ses (44100). */
const MHZ = 44100;
/** Nota: "E5:1" → ad, oktav, süre (vuruş); "-" sus. vur: bir vuruşun saniyesi. */
const EZGI = {
  elise: { ad: "Für Elise", kim: "Beethoven", vur: .21, n: "E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 - C4 E4 A4 B4:2 - E4 G#4 B4 C5:2 - E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2 - C4 E4 A4 B4:2 - E4 C5 B4 A4:4" },
  turk: { ad: "Türk Marşı", kim: "Mozart", vur: .13, n: "B4 A4 G#4 A4 C5:4 D5 C5 B4 C5 E5:4 F5 E5 D#5 E5 B5 A5 G#5 A5 B5 A5 G#5 A5 C6:4 A5:2 C6:2 G5 A5 B5:2 A5:2 G5:2 A5:2 G5 A5 B5:2 A5:2 G5:2 A5:2 G5 A5 B5:2 A5:2 G5:2 F#5:2 E5:4" },
  nese: { ad: "Neşeye Övgü", kim: "Beethoven", vur: .36, n: "E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 E5:1.5 D5:.5 D5:2 E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 D5:1.5 C5:.5 C5:2" },
  gece: { ad: "Küçük Bir Gece Müziği", kim: "Mozart", vur: .2, n: "G5:2 - D5 G5:2 - D5 G5 D5 G5 B5 D6:2 -:2 C6:2 - A5 C6:2 - A5 C6 A5 F#5 A5 D5:2 -:2" },
  bahar: { ad: "Bahar", kim: "Vivaldi", vur: .2, n: "E5:2 G#5:2 G#5:2 G#5:2 F#5 E5 B5:4 -:2 B5 A5 G#5:2 G#5:2 G#5:2 F#5 E5 B5:4 -:2 B5 A5 G#5:2 A5 B5 A5:2 G#5:2 F#5:4" },
  cancan: { ad: "Kankan", kim: "Offenbach", vur: .16, n: "C5:4 D5 F5 E5 D5 G5:2 G5:2 G5 A5 E5 F5 D5:2 D5:2 D5 F5 E5 D5 C5 C6 B5 A5 G5 F5 E5 D5 C5:4" },
  menuet: { ad: "Menüet", kim: "Petzold", vur: .22, n: "D5:2 G4 A4 B4 C5 D5:2 G4:2 G4:2 E5:2 C5 D5 E5 F#5 G5:2 G4:2 G4:2 C5:2 D5 C5 B4 A4 B4:2 C5 B4 A4 G4 F#4:2 G4 A4 B4 G4 A4:6" },
  tell: { ad: "Süvari", kim: "Rossini", vur: .1, n: "B4 B4 B4:2 B4 B4 B4:2 B4 B4 E5:2 F#5:2 G#5:2 B4 B4 B4:2 B4 B4 E5:2 G#5 G#5 F#5:2 D#5:2 B4:2 B4 B4 B4:2 B4 B4 B4:2 B4 B4 E5:2 F#5:2 G#5:2 E5 G#5 B5:4 A5 G#5 F#5 E5:2 G#5:2 E5:4" },
  damla: { ad: "Damlalar", kim: "Tatlı Zil", vur: .17, n: "C6 G5 E5 G5 D6 A5 F5 A5 E6 C6 G5 C6 D6:3 - C6 G5 E5 G5 B5 G5 D5 G5 C6:5 -:3" },
  gunes: { ad: "Gün doğumu", kim: "Tatlı Zil", vur: .3, n: "C5 E5 G5 C6:3 B5 G5 A5:3 F5 A5 C6 D6:3 C6 A5 G5:4" },
  uyan: { ad: "Kalk artık", kim: "Tatlı Zil", vur: .11, n: "A5 A5 E6:2 A5 A5 E6:2 -:4 A5 A5 E6:2 A5 A5 F6:2 -:4 G5 G5 D6:2 G5 G5 D6:2 -:4" },
  // Arayüz 4
  kanon: { ad: "Kanon", kim: "Pachelbel", vur: .26, n: "F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 D5 F#5 A5 G5 F#5 D5 F#5 E5 D5 B4 D5 A5 G5 B5 A5 G5 F#5:4" },
  kugu: { ad: "Kuğu Gölü", kim: "Çaykovski", vur: .3, n: "F#5:4 B4 C#5 D5 E5 F#5:3 D5 F#5:3 D5 F#5:3 B4 D5 B4 G4 D5 B4:4" },
  sabah: { ad: "Sabah", kim: "Grieg", vur: .3, n: "G5 E5 D5 C5 D5 E5 G5 E5 D5 C5 D5 E5 G5 E5 G5 A5 E5 A5 G5 E5 D5 C5:3" },
  magara: { ad: "Dağlar Kralı", kim: "Grieg", vur: .17, n: "B4 C#5 D5 E5 F#5 D5 F#5:2 F5 C#5 F5:2 E5 C5 E5:2 B4 C#5 D5 E5 F#5 D5 F#5 B5 A5 F#5 D5 F#5 A5:4" },
  ninni: { ad: "Ninni", kim: "Brahms", vur: .34, n: "E5:.5 E5:.5 G5:3 E5:.5 E5:.5 G5:3 E5 G5 C6:2 B5:1.5 A5:.5 A5:2 G5:2 D5 E5 F5:2 D5 D5 E5 F5:3 D5 F5 B5 A5 G5:2 B5:2 C6:4" },
  tokkata: { ad: "Tokkata", kim: "Bach", vur: .2, n: "A5:.5 G5:.5 A5:4 -:1 G5:.5 F5:.5 E5:.5 D5:.5 C#5:2 D5:5 -:2 A4:.5 G4:.5 A4:4 -:1 E4 F4 C#4 D4:5" },
  yesil: { ad: "Yeşil Kollu", kim: "Eski İngiliz ezgisi", vur: .3, n: "A4 C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:2 A4 A4:1.5 G#4:.5 A4 B4:2 G#4 E4:3" },
  yildiz: { ad: "Daha Dün Annemizin", kim: "Eski Fransız ezgisi", vur: .3, n: "C5 C5 G5 G5 A5 A5 G5:2 F5 F5 E5 E5 D5 D5 C5:2 G5 G5 F5 F5 E5 E5 D5:2 G5 G5 F5 F5 E5 E5 D5:2 C5 C5 G5 G5 A5 A5 G5:2 F5 F5 E5 E5 D5 D5 C5:2" },
  dogum: { ad: "İyi ki Doğdun", kim: "Doğum günü ezgisi", vur: .36, n: "G4:.75 G4:.25 A4 G4 C5 B4:2 G4:.75 G4:.25 A4 G4 D5 C5:2 G4:.75 G4:.25 G5 E5 C5 B4 A4:2 F5:.75 F5:.25 E5 C5 D5 C5:3" },
  yilbasi: { ad: "Yılbaşı Çanları", kim: "Pierpont", vur: .22, n: "E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4" },
  dukkan: { ad: "Dükkân açıldı", kim: "Tatlı Zil", vur: .16, n: "G5 C6 E6 G6:2 E6 C6 G5:2 A5 D6 F6 A6:2 F6 D6 A5:2 G5 C6 E6 G6:3" },
  cift: { ad: "Çift tık", kim: "Kısa bildirim sesi", vur: .09, n: "E6 - E6:2" },
  damlacik: { ad: "Damlacık", kim: "Kısa bildirim sesi", vur: .12, n: "C6 G5:2" },
  haber: { ad: "Haber var", kim: "Kısa bildirim sesi", vur: .13, n: "G5 C6 E6:2" },
  tamam: { ad: "Tamamdır", kim: "Kısa bildirim sesi", vur: .11, n: "C6 E6 G6 C6:.5 G6:2" },
  // Arayüz 6: hepsi kendi tınılarımız
  eskitel: { ad: "Eski telefon", kim: "Tatlı Zil", vur: .045, n: "E6 G6 E6 G6 E6 G6 E6 G6 E6 G6 E6 G6 E6 G6 E6 G6 E6 G6 E6 G6 -:22 E6 G6 E6 G6 E6 G6 E6 G6 E6 G6 E6 G6 E6 G6 E6 G6 E6 G6 E6 G6 -:22" },
  kapi: { ad: "Kapı zili", kim: "Tatlı Zil", vur: .5, n: "E5:1.4 C5:2.6 -:1 E5:1.4 C5:2.6" },
  dijital: { ad: "Dijital saat", kim: "Tatlı Zil", vur: .08, n: "B6 - B6 - B6 - B6 -:6 B6 - B6 - B6 - B6 -:6 B6 - B6 - B6 - B6 -:6" },
  horoz: { ad: "Sabah oldu", kim: "Tatlı Zil", vur: .14, n: "G5 C6:2 C6 E6:3 D6 C6 D6:2 G6:5 -:2 G5 C6:2 C6 E6:3 G6 E6 C6:5" },
  kervan: { ad: "Kervan", kim: "Tatlı Zil", vur: .24, n: "D5 D#5 F#5 G5:2 F#5 D#5 D5:2 A5 G5 F#5 D#5 D5:3 - D5 D#5 F#5 G5:2 A5 A#5 A5:2 G5 F#5 D#5 D5:4" },
  salincak: { ad: "Salıncak", kim: "Tatlı Zil", vur: .28, n: "C5 E5 G5 E5 C6:2 G5:2 A5 F5 D5 F5 G5:4 C5 E5 G5 E5 C6:2 E6:2 D6 B5 G5 B5 C6:4" },
  yagmur: { ad: "Yağmur", kim: "Tatlı Zil", vur: .13, n: "E6 B5 G5 E5 D6 A5 F#5 D5 C6 G5 E5 C5 B5:2 G5:2 E6 B5 G5 E5 F#6 D6 A5 F#5 G6:4 -:2" },
  merdiven: { ad: "Merdiven", kim: "Tatlı Zil", vur: .12, n: "C5 D5 E5 F5 G5 A5 B5 C6:3 - C6 B5 A5 G5 F5 E5 D5 C5:3 - C5 E5 G5 C6 E6 G6 C6:4" },
  acil: { ad: "Acele et", kim: "Tatlı Zil", vur: .1, n: "A5 E6 A5 E6 A5 E6 A5 E6 -:2 C6 G6 C6 G6 C6 G6 C6 G6 -:2 A5 E6 A5 E6 A5 E6 A5 E6 -:2" },
  ucnota: { ad: "Üç nota", kim: "Kısa bildirim sesi", vur: .12, n: "E6 C6 G5:2" },
  tik: { ad: "Tık", kim: "Kısa bildirim sesi", vur: .07, n: "A6" },
  kus: { ad: "Kuş", kim: "Kısa bildirim sesi", vur: .06, n: "E6 G6 E6 - G6 E6 G6:2" },
  // Arayüz 9: ritim desenleri, hepsi kendi yazdığımız
  dkalp: { ad: "Kalp atışı", kim: "Ritim deseni", vur: .16, n: "C4 C4:2 -:4 C4 C4:2 -:4 C4 C4:2 -:4 C4 C4:2 -:4" },
  dtikuc: { ad: "Üç tık", kim: "Ritim deseni", vur: .11, n: "E6 - E6 - E6 -:7 E6 - E6 - E6 -:7 E6 - E6 - E6 -:7" },
  dsoru: { ad: "Soru cevap", kim: "Ritim deseni", vur: .17, n: "E5 G5 B5:2 -:3 B5 G5 E5:2 -:3 E5 G5 C6:2 -:3 C6 G5 C5:3 -:3" },
  dyuksel: { ad: "Yükselen", kim: "Ritim deseni", vur: .15, n: "C5 E5 G5 -:3 D5 F5 A5 -:3 E5 G5 B5 -:3 F5 A5 C6:4 -:3" },
  ddavul: { ad: "Davul", kim: "Ritim deseni", vur: .15, n: "C4:2 G4 G4 C4 G4 C4:2 C4:2 G4 G4 C4 G4 C4:2 C4 C4 G4:2 C4 C4 G4:2 C4:2 G4 G4 C4:4" },
  dnokta: { ad: "Nokta çizgi", kim: "Ritim deseni", vur: .09, n: "A5 - A5:3 - A5 - A5 -:6 A5 - A5:3 - A5 - A5 -:6 A5:3 - A5:3 -:6" },
  dcan: { ad: "Sakin çan", kim: "Ritim deseni", vur: .4, n: "G4:3 -:2 D5:3 -:2 G4:3 -:2 B4:3 -:2" },
  dkosu: { ad: "Koşar adım", kim: "Ritim deseni", vur: .1, n: "A4 A5 A4 A5 C5 C6 C5 C6 D5 D6 D5 D6 E5 E6:3 -:3 E5 E6 E5 E6 D5 D6 D5 D6 C5 C6 C5 C6 A4 A5:3 -:3" }
};
/** Çalgı: [kat, güç, sönme/sn] kısmi sesleri, vuruş gürültüsü, uzama. */
const CALGI = {
  kutu: { ad: "Müzik kutusu", k: [[1, 1, 3], [3.01, .35, 7], [5.98, .12, 12]], uz: 1.6, ok: 1 },
  piyano: { ad: "Piyano", k: [[1, 1, 2.6], [2, .5, 3.4], [3, .25, 4.6], [4, .13, 6], [5, .06, 8]], uz: 1.4, ok: 0 },
  marimba: { ad: "Marimba", k: [[1, 1, 7], [3.93, .28, 16], [9.6, .08, 30]], uz: .7, ok: 0 },
  can: { ad: "Çan", k: [[.5, .3, 1.4], [1, 1, 1.8], [2.4, .4, 2.6], [2.98, .3, 3.2], [4.5, .16, 4.5]], uz: 2.2, ok: 0 },
  oyun: { ad: "Eski oyun", kare: true, uz: .12, ok: 0 },
  flut: { ad: "Flüt", k: [[1, 1, 0], [2, .18, 0], [3, .06, 0]], tut: true, uz: .1, ok: 0 }
};
const NOTA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const notaHz = s => 440 * Math.pow(2, (NOTA[s[0]] + (s[1] === "#" ? 1 : 0) + 12 * (Number(s.slice(-1)) + 1) - 69) / 12);
const ezgiCoz = m => m.trim().split(/\s+/).map(x => { const [a, u] = x.split(":"); return { f: a === "-" ? 0 : notaHz(a), u: u ? Number(u) : 1 }; });
function melodiYap(e, c, hiz) {
  const E = typeof e === "string" ? EZGI[e] : e, C = CALGI[c], vur = E.vur / (hiz || 1), l = ezgiCoz(E.n), top = l.reduce((a, x) => a + x.u, 0) * vur + C.uz + .05, y = new Float32Array(Math.ceil(top * MHZ)); let t = 0;
  for (const n of l) {
    if (n.f) {
      const f = n.f * (C.ok ? 2 : 1), bas = Math.floor(t * MHZ), tut = n.u * vur, uz = Math.min(y.length - bas, Math.floor((tut + C.uz) * MHZ)), br = C.tut || C.kare ? tut * .92 : 1e9;
      for (let i = 0; i < uz; i++) {
        const s = i / MHZ; let v = 0; if (C.kare) v = (s * f % 1 < .25 ? .5 : -.5) * .7; else for (const k of C.k) { if (f * k[0] < MHZ / 2.2) v += k[1] * Math.exp(-k[2] * s) * Math.sin(2 * Math.PI * f * k[0] * s); }
        const gir = Math.min(1, s / (C.tut ? .04 : .003)), cik = s > br ? Math.max(0, 1 - (s - br) / C.uz) : Math.min(1, (uz - i) / (MHZ * .02)); y[bas + i] += v * gir * cik;
      }
    }
    t += n.u * vur;
  }
  let m = 0; for (let i = 0; i < y.length; i++) m = Math.max(m, Math.abs(y[i])); const r = new Int16Array(y.length), g = m ? 30000 / m : 0; for (let i = 0; i < y.length; i++) r[i] = Math.round(y[i] * g); return r;
}
function b64(buf) { const u = new Uint8Array(buf); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }
if (typeof module !== "undefined") module.exports = { EZGI, CALGI, ezgiCoz, notaHz, melodiYap };
