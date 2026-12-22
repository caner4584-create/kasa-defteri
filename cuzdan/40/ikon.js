"use strict";
/* Tatlı Cüzdan — simge seti (24×24, çizgi), tema ve renk paletleri. Kendi çizimlerimiz; dış dosya yok. */
const IKON = {
  sepet: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12h11l2-8H6.2"/>',
  catal: '<path d="M5 3v7a2 2 0 0 0 4 0V3M7 3v18M17 3c-2 2-3 4-3 7h3zM17 10v11"/>',
  kahve: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>',
  kadeh: '<path d="M5 4h14l-7 8zM12 12v8M8 20h8"/>',
  araba: '<path d="M3 13l2-6a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 6v5h-3v-2H6v2H3z"/><path d="M3 13h18"/><circle cx="7.5" cy="15.5" r=".8"/><circle cx="16.5" cy="15.5" r=".8"/>',
  yakit: '<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M6 8h6M14 11h2a2 2 0 0 1 2 2v3a1.5 1.5 0 0 0 3 0V8l-3-3"/>',
  park: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>',
  otobus: '<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M8 18v3M16 18v3"/><circle cx="8" cy="14.5" r=".8"/><circle cx="16" cy="14.5" r=".8"/>',
  ucak: '<path d="M21 3L3 10l7 3 3 7z"/><path d="M10 13l5-5"/>',
  kamyon: '<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  ev: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  koltuk: '<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 18v2M18 18v2"/>',
  yatak: '<path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.8"/>',
  anahtar: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>',
  alet: '<path d="M15 4a4.5 4.5 0 0 0-4.2 6L4 16.8A2.2 2.2 0 0 0 7.2 20l6.8-6.8A4.5 4.5 0 0 0 20 9l-3 3-3-1-1-3z"/>',
  ampul: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.700 1-2.5A6 6 0 0 0 12 3z"/>',
  simsek: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  damla: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
  alev: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
  wifi: '<path d="M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19.5" r="1"/>',
  telefon: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  banka: '<path d="M3 10l9-6 9 6zM5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>',
  yuzde: '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
  muzik: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  oyun: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="15.5" cy="11.5" r=".8"/><circle cx="18" cy="13.5" r=".8"/>',
  dizustu: '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 20h20"/>',
  canta: '<path d="M5 8h14l1 13H4z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  kutu: '<path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8"/>',
  etiket: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
  tisort: '<path d="M8 3l4 2 4-2 5 4-3 3-2-1v12H8V9l-2 1-3-3z"/>',
  makas: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8 7.5L20 18M8 16.5L20 6"/>',
  saglik: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>',
  kalp: '<path d="M12 20s-8-5-8-11a4.500 4.500 0 0 1 8-2.500A4.500 4.500 0 0 1 20 9c0 6-8 11-8 11z"/>',
  ilac: '<rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M9.200 9.200l5.600 5.600"/>',
  spor: '<path d="M6 7v10M3 9.5v5M18 7v10M21 9.5v5M6 12h12"/>',
  mezun: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c2 2 10 2 12 0v-4.500M22 9v6"/>',
  kitap: '<path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/>',
  cocuk: '<circle cx="12" cy="12" r="9"/><path d="M8.500 14.500c1 1.500 6 1.500 7 0"/><circle cx="9" cy="10" r=".8"/><circle cx="15" cy="10" r=".8"/>',
  pati: '<circle cx="7" cy="9" r="1.8"/><circle cx="12" cy="6.500" r="1.8"/><circle cx="17" cy="9" r="1.8"/><path d="M12 12c-3 0-5 3-5 5 0 2.500 3 2 5 2s5 .5 5-2c0-2-2-5-5-5z"/>',
  film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v16M16 4v16M3 9h5M3 15h5M16 9h5M16 15h5"/>',
  bilet: '<path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4zM14 6v12"/>',
  gunes: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M5 19l1.500-1.500M17.500 6.500L19 5"/>',
  top: '<circle cx="12" cy="12" r="9"/><path d="M12 7l4.500 3.300-1.700 5.300H9.200L7.500 10.300zM12 3v4M3.500 9.500l4 .8M20.500 9.500l-4 .8M6.500 19l2.700-3.400M17.500 19l-2.700-3.400"/>',
  kamera: '<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.500"/>',
  yaprak: '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15zM5 19l8-8"/>',
  hediye: '<rect x="3" y="9" width="18" height="4"/><path d="M5 13v8h14v-8M12 9v12M12 9c-1-4-6-4-5-1 .5 1.500 3 1 5 1zM12 9c1-4 6-4 5-1-.5 1.500-3 1-5 1z"/>',
  fis: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  kalkan: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/>',
  evrak: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
  dukkan: '<path d="M4 9l1.500-5h13L20 9M4 9v11h16V9M4 9a2.700 2.700 0 0 0 5.300 0 2.700 2.700 0 0 0 5.400 0A2.700 2.700 0 0 0 20 9M10 20v-5h4v5"/>',
  kisiler: '<circle cx="9" cy="8" r="3.500"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M16 4.500a3.500 3.500 0 0 1 0 7M18 14c2.500.5 4 2.500 4 6"/>',
  cuzdan: '<path d="M16 5H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2H5"/><path d="M20 11h-4a2 2 0 0 0 0 4h4"/>',
  nakit: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.500"/><path d="M6 10v4M18 10v4"/>',
  kart: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>',
  para: '<circle cx="9" cy="9" r="6"/><path d="M14.700 9.300a6 6 0 1 1-5.400 5.400"/>',
  artis: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  iade: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  aktar: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>',
  yildiz: '<path d="M12 3l2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z"/>',
  nokta: '<circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/>',
  // arayüz
  yuva: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  liste: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.500" cy="6" r="1"/><circle cx="3.500" cy="12" r="1"/><circle cx="3.500" cy="18" r="1"/>',
  takvim: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  grafik: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  pasta: '<path d="M12 3v9h9A9 9 0 1 1 12 3z"/><path d="M15 3.500A9 9 0 0 1 20.500 9H15z"/>',
  hedef: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  bayrak: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
  kilit: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  zil: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
  klasor: '<path d="M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  mesaj: '<path d="M4 5h16v11H9l-5 4z"/>',
  sil: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  pano: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6"/>',
  indir: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
  paylas: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
  kayit: '<path d="M5 3h11l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 3v5h7M8 21v-7h8v7"/>',
  yenile: '<path d="M20 11a8 8 0 0 0-14.500-4L3 9M3 4v5h5M4 13a8 8 0 0 0 14.500 4L21 15M21 20v-5h-5"/>',
  palet: '<path d="M12 3a9 9 0 1 0 0 18c1.500 0 2-1 1.500-2.200-.6-1.500.3-2.800 2-2.800H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10z"/><circle cx="7.500" cy="11" r="1"/><circle cx="10.500" cy="7" r="1"/><circle cx="15" cy="7.500" r="1"/>',
  arti: '<path d="M12 5v14M5 12h14"/>',
  ara: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.500-4.500"/>',
  yukari: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  asagi: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  ileri: '<path d="M9 5l7 7-7 7"/>',
  tamam: '<path d="M4 12l5 5L20 6"/>',
};
/** Kategori seçicide gösterilen simgeler (arayüz simgeleri hariç). */
const KATEGORI_IKONLARI = Object.keys(IKON).slice(0, Object.keys(IKON).indexOf("yuva"));
const svg = (ad, sinif) => `<svg class="sv ${sinif || ""}" viewBox="0 0 24 24">${IKON[ad] || IKON.nokta}</svg>`;

const KAT_RENKLERI = ["#34C77B","#2FBFA5","#22B8C4","#3CA4E8","#5B8DEF","#7C6CF2","#A07CF5","#C76BE0","#EC5C9A","#EF5B6B","#F2743E","#FF8A4C","#F5A623","#E0B341","#9BC53D","#5FAD56","#B08968","#8D99AE","#6C8EAD","#9AA3B2"];

const TEMALAR = {
  gece:    {ad: "Gece",     zemin: "#0D1015", kart: "#161A22", kart2: "#1F2531", cizgi: "#272E3A", yazi: "#EEF1F6", solgun: "#8B95A5", gider: "#FF6B6B", gelir: "#34C77B"},
  siyah:   {ad: "Siyah",    zemin: "#000000", kart: "#0F1013", kart2: "#1A1C21", cizgi: "#23262C", yazi: "#F2F4F7", solgun: "#8A8F99", gider: "#FF6B6B", gelir: "#34C77B"},
  okyanus: {ad: "Okyanus",  zemin: "#0A1220", kart: "#111C2E", kart2: "#1A283E", cizgi: "#23344E", yazi: "#EAF1FB", solgun: "#8499B5", gider: "#FF7676", gelir: "#3DD39A"},
  murdum:  {ad: "Mürdüm",   zemin: "#120E1C", kart: "#1B1629", kart2: "#261F38", cizgi: "#312946", yazi: "#F1EDFA", solgun: "#9A90B0", gider: "#FF7088", gelir: "#45D19B"},
  orman:   {ad: "Orman",    zemin: "#0B1411", kart: "#121E19", kart2: "#1B2B24", cizgi: "#24372F", yazi: "#ECF5F0", solgun: "#86A094", gider: "#FF7B6B", gelir: "#4BD68F"},
  aydinlik:{ad: "Aydınlık", zemin: "#F2F4F8", kart: "#FFFFFF", kart2: "#EBEEF4", cizgi: "#DFE3EB", yazi: "#131722", solgun: "#667085", gider: "#E0464C", gelir: "#1A9B58"},
};
const VURGULAR = {zumrut: "#2FCB80", turkuaz: "#22B8C4", mavi: "#4C8DF6", mor: "#8B6CF6", pembe: "#EC5C9A", kirmizi: "#EF5B5B", turuncu: "#FF8A3D", altin: "#E0B341"};

const _rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const karistir = (a, b, t) => { const x = _rgb(a), y = _rgb(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
const acikMi = h => { const [r, g, b] = _rgb(h); return (r * 299 + g * 587 + b * 114) / 1000 > 165; };
const saydam = (h, a) => `rgba(${_rgb(h).join(",")},${a})`;

function temaUygula() {
  const t = TEMALAR[D.ayar.tema] || TEMALAR.gece, v = VURGULAR[D.ayar.vurgu] || VURGULAR.zumrut, k = document.documentElement.style;
  for (const a of ["zemin", "kart", "kart2", "cizgi", "yazi", "solgun", "gider", "gelir"]) k.setProperty("--" + a, t[a]);
  k.setProperty("--vurgu", v);
  k.setProperty("--vurgu2", karistir(v, acikMi(t.zemin) ? "#1B2A6B" : "#0B1E4A", .45));
  k.setProperty("--vurgu-yazi", acikMi(v) ? "#0B1410" : "#FFFFFF");
  k.setProperty("--vurgu-soluk", saydam(v, .14));
  k.setProperty("--golge", acikMi(t.zemin) ? "0 1px 2px rgba(16,24,40,.06),0 4px 14px rgba(16,24,40,.06)" : "none");
  document.documentElement.dataset.acik = acikMi(t.zemin) ? "1" : "0";
  const iz = t.zemin + t.kart;                           // telefonun üst ve alt çubukları da temaya uysun (köprü 3+)
  if (temaUygula._son !== iz) { temaUygula._son = iz; yerel("temaRengi", t.zemin, t.kart, acikMi(t.zemin)); }
}
