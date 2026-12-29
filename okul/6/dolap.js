"use strict";
/* Kahraman Dolabı: parçalar toplam yıldızla (K.yildiz.top) açılır, yıldız harcanmaz. Kayıt K.dolap {sap, goz, kiy, pel, ark: parça adı ya da "", gy: resimli yüzde gözlük kaydırması, gor}.
   Ölçü kahraman çiziminin 100 × 112'lik kutusudur; baş (50, 40), şapka yukarı en çok -18'e çıkar. Boş kıyafet = takım renkleri. */
KESIFLER.push({ id: "dolap", grup: "kose", ad: "Kahraman Dolabı", alt: "Şapka, gözlük, pelerin", renk: "#D9D3F7", resim: `<rect x="16" y="10" width="68" height="78" rx="6" fill="#C98B4E" ${cizg}/><path d="M50 10v78M24 88v6M76 88v6" ${cizg}/><circle cx="44" cy="52" r="3" fill="#FFC83D" ${cizg}/><circle cx="56" cy="52" r="3" fill="#FFC83D" ${cizg}/><path d="M26 34c0-12 14-12 14 0l4 3H22z" fill="#E8503A" ${cizg}/><path d="M60 26l6-4 4 4 4-4 6 4-3 6v14H63V32z" fill="#6FC3E8" ${cizg}/>` });
Object.assign(VARSAYILAN, { dolap: { sap: "", goz: "", kiy: "", pel: "", ark: "", gy: 0, gor: 0 } });
const dY = (d, f, w) => `<path d="${d}" fill="${f || "none"}" stroke="#1D2540" stroke-width="${w || 3}" stroke-linejoin="round" stroke-linecap="round"/>`, dD = (d, f) => `<path d="${d}" fill="${f}"/>`, dO = (x, y, r, f, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f || "none"}" stroke="#1D2540" stroke-width="${w == null ? 3 : w}"/>`, dN = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const dYil = (x, y, r, f, w) => { let s = ""; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; s += (i ? "L" : "M") + (x + Math.cos(a) * q).toFixed(1) + " " + (y + Math.sin(a) * q).toFixed(1); } return w ? dY(s + "z", f, w) : dD(s + "z", f); }, dKalp = (x, y, r, f, w) => dY(`M${x} ${y + r}C${x - 2 * r} ${y - r * .3} ${x - r * .8} ${y - r * 1.4} ${x} ${y - r * .4}C${x + r * .8} ${y - r * 1.4} ${x + 2 * r} ${y - r * .3} ${x} ${y + r}z`, f, w || 2);
const dYaka = "M36 73l14 14 14-14";
const DKUT = (f, ic) => `<rect x="1" y="2" width="98" height="108" rx="14" fill="${f}"/>${ic}<rect x="1" y="2" width="98" height="108" rx="14" fill="none" stroke="#1D2540" stroke-width="2.500"/>`, DYER = (y, f) => dD(`M1 ${y}h98V96a14 14 0 0 1-14 14H15A14 14 0 0 1 1 96z`, f);
/* bölme: [başlık, parçalar {id: [ad, yıldız, çizim(a, b)]}]; kıyafet {a: gövde rengi, c: üstündeki çizim} döner; a, b takım renkleri */
const DOLAP = {
  sap: ["Şapka", {
    kep: ["Takım kepi", 0, (a, b) => dY("M24 21C24-3 76-3 76 21z", a) + dY("M50 3v18", "", 2) + dN(50, 3, 3, b) + dY("M58 15c16-1 32 3 34 9-11 4-22 1-34-3z", b)],
    bere: ["Ponponlu bere", 8, () => dO(50, -8, 7, "#fff") + dY("M25 18C26-6 74-6 75 18z", "#E8503A") + dY("M33 5l6 8 6-9 6 9 6-9 6 9 5-7", "", 2) + dY("M22 14h56v10H22z", "#fff")],
    parti: ["Parti külahı", 20, () => dY("M32 19L50-11l18 30q-18 7-36 0z", "#FF8FB1") + dN(46, 4, 3, "#FFC83D") + dN(55, 11, 3, "#6FC3E8") + dN(43, 15, 3, "#7CC36A") + dYil(50, -10, 5.500, "#FFC83D", 2)],
    cicek: ["Çiçek tacı", 35, () => dY("M23 24q27-17 54 0", "", 4) + [[24, 22, "#FF8FB1"], [37, 15, "#FFC83D"], [50, 13, "#fff"], [63, 15, "#B99BE0"], [76, 22, "#FF9F5A"]].map(q => [0, 1, 2, 3, 4].map(i => dO((q[0] + Math.cos(i * 1.257) * 4).toFixed(1), (q[1] + Math.sin(i * 1.257) * 4).toFixed(1), 3, q[2], 1.2)).join("") + dN(q[0], q[1], 2.4, "#F2C230")).join("")],
    hasir: ["Hasır şapka", 50, () => dY("M30 17C31-6 69-6 70 17z", "#F3DDA5") + dY("M30 11h40v7H30z", "#E8503A") + dY("M10 19q40-10 80 0-10 9-40 9t-40-9z", "#F3DDA5")],
    asci: ["Aşçı şapkası", 70, () => dY("M32 14c-16-4-12-24 3-21 5-12 25-12 30 0 15-3 19 17 3 21v10H32z", "#fff") + dY("M32 15h36M43 13V6M57 13V6", "", 2)],
    kovboy: ["Kovboy şapkası", 90, () => dY("M32 16c0-10 3-22 9-22 5 0 5 4 9 4s4-4 9-4c6 0 9 12 9 22z", "#B9793F") + dY("M31 11h38v6H31z", "#6B4423") + dY("M6 12c8 8 20 6 44 6s36 2 44-6c0 12-16 16-44 16S6 24 6 12z", "#B9793F")],
    kasif: ["Kâşif şapkası", 115, () => dY("M28 18C28-7 72-7 72 18z", "#D9C48F") + dY("M50-1v14", "", 2) + dY("M28 12h44v6H28z", "#8A6B3A") + dY("M16 18h68q4 8-6 8H22q-10 0-6-8z", "#D9C48F")],
    kask: ["Bisiklet kaskı", 140, () => dY("M22 22C20-6 80-6 78 22q-28-9-56 0z", "#2B7FE8") + dY("M36 0q-4 8-3 16M50-3v17M64 0q4 8 3 16", "#fff", 4) + dY("M25 24l5 20M75 24l-5 20", "", 2)],
    kulak: ["Kulaklık", 170, () => dY("M22 40C18-2 82-2 78 40", "", 8) + `<path d="M22 40C18-2 82-2 78 40" fill="none" stroke="#7CC36A" stroke-width="3.500"/>` + dY("M16 34h10v18H16q-5-9 0-18zM84 34H74v18h10q5-9 0-18z", "#E8503A")],
    korsan: ["Korsan şapkası", 200, () => dY("M12 20C20-4 36-12 50-12S80-4 88 20q-38-12-76 0z", "#2A2F45") + dO(50, 1, 6, "#fff", 2) + dN(48, 0, 1.4, "#1D2540") + dN(52, 0, 1.4, "#1D2540") + dY("M40 10l20 3M60 10l-20 3", "", 2.4) + `<path d="M40 10l20 3M60 10l-20 3" stroke="#fff" stroke-width="1.400"/>`],
    silin: ["Silindir şapka", 240, () => dY("M33 16V-13q17-5 34 0v29z", "#2A2F45") + dY("M33 5h34v8H33z", "#E8503A") + dY("M18 17q32-8 64 0-2 8-32 8t-32-8z", "#2A2F45")],
    mezun: ["Mezuniyet kepi", 290, () => dY("M30 8h40v13q-20 7-40 0z", "#2B4BA8") + dY("M50-11L92 4 50 17 8 4z", "#2B4BA8") + dY("M50 3l32 6v13", "", 2.4) + dY("M79 22h6l1 8h-8z", "#FFC83D", 2)],
    sihir: ["Sihirbaz külahı", 350, () => dY("M30 17Q42 0 62-14q-2 14 8 31z", "#6B4FB8") + dYil(48, 7, 5, "#FFC83D") + dYil(59, -3, 3.4, "#FFC83D") + dN(60, 11, 2, "#fff") + dY("M12 18q38-9 76 0-6 9-38 9t-38-9z", "#6B4FB8")],
    tac: ["Altın taç", 420, () => dY("M27 22L22-6l15 12L50-13 63 6 78-6l-5 28q-23 6-46 0z", "#FFC83D") + dO(50, 13, 3.6, "#E8503A", 1.6) + dO(36, 14, 2.8, "#6FC3E8", 1.6) + dO(64, 14, 2.8, "#7CC36A", 1.6) + dN(50, -13, 3, "#fff")],
    uzay: ["Uzay kaskı", 500, () => `<circle cx="50" cy="39" r="35" fill="#BFE3F5" fill-opacity=".28" stroke="#1D2540" stroke-width="7"/><circle cx="50" cy="39" r="35" fill="none" stroke="#fff" stroke-width="3"/><path d="M27 26q6-12 17-15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` + dY("M83 28V6", "", 2.4) + dO(83, 5, 3.6, "#E8503A", 2)]
  }],
  goz: ["Gözlük", {
    yuv: ["Yuvarlak gözlük", 4, () => dO(40, 42, 9) + dO(60, 42, 9) + dY("M49 41q1-2 2 0M31 40l-6-2M69 40l6-2")],
    kare: ["Kare gözlük", 15, () => dY("M30 35h17v14H30zM53 35h17v14H53zM47 40h6M30 39l-5-1M70 39l5-1", "", 3.4) + `<path d="M30 35h17v14H30zM53 35h17v14H53z" fill="none" stroke="#E8503A" stroke-width="1.400"/>`],
    gunes: ["Güneş gözlüğü", 30, () => dY("M28 36h20q0 14-9 14t-11-14zM52 36h20q-2 14-11 14t-9-14zM48 38h4M28 38l-4-1M72 38l4-1", "#2A2F45") + `<path d="M33 40l5 5M57 40l5 5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`],
    kalpg: ["Kalpli gözlük", 60, () => dKalp(39, 43, 8, "#FF8FB1", 2.6) + dKalp(61, 43, 8, "#FF8FB1", 2.6) + dY("M47 41h6")],
    ucb: ["Üç boyut gözlüğü", 100, () => dY("M27 34h46v15H54l-4-5-4 5H27z", "#fff") + dD("M31 38h14v7H31z", "#E8503A") + dD("M55 38h14v7H55z", "#2B7FE8")],
    maske: ["Kahraman maskesi", 150, (a) => dY("M24 34q13-4 26 3 13-7 26-3 2 16-10 17-9 0-16-8-7 8-16 8-12-1-10-17z", a) + dY("M33 42q6-5 11 1-6 5-11-1zM67 42q-6-5-11 1 6 5 11-1z", "#fff", 2) + dN(39, 43, 2, "#1D2540") + dN(61, 43, 2, "#1D2540")],
    yildg: ["Yıldızlı gözlük", 220, () => dYil(39, 42, 11, "#FFC83D", 2.4) + dYil(61, 42, 11, "#FFC83D", 2.4) + dY("M48 40h4", "", 2.4)],
    dalgic: ["Dalgıç gözlüğü", 310, () => dY("M23 40l5 2M77 40l-5 2", "", 5) + dY("M29 33h42q5 0 5 8t-9 10H57l-7-5-7 5H33q-9-2-9-10t5-8z", "#6FC3E8", 4) + `<path d="M33 40q3-4 9-4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>` + dY("M84 54V22q0-7 6-7", "", 7) + `<path d="M84 54V22q0-7 6-7" fill="none" stroke="#FF9F5A" stroke-width="3" stroke-linecap="round"/>`]
  }],
  kiy: ["Kıyafet", {
    cizgi: ["Denizci tişörtü", 2, () => ({ a: "#FFFFFF", c: dD("M22 86q28 5 56 0l1.500 6q-29 5-59 0zM18 98q32 5 64 0l1 7q-33 5-66 0z", "#2B7FE8") + dY("M37 73q13 12 26 0", "", 2.4) })],
    kapus: ["Kapüşonlu", 12, () => ({ a: "#7CC36A", c: dY("M31 74q19 20 38 0", "", 5) + dY("M43 84v13M57 84v13", "", 2) + dY("M36 110V99h28v11", "", 2.4) })],
    tulum: ["Kot tulum", 25, () => ({ a: "#FFC83D", c: dY("M32 111V88h36v23M32 88l-5-9M68 88l5-9", "#3D6FB5") + dY("M42 95h16v9H42z", "", 2) + dN(35, 91, 2.2, "#FFC83D") + dN(65, 91, 2.2, "#FFC83D") })],
    kazak: ["Kar taneli kazak", 45, () => ({ a: "#C92A2A", c: dD("M20 92q30 5 60 0l1 7q-31 5-62 0z", "#fff") + dY("M36 73q14 9 28 0", "", 5) + [32, 50, 68].map(x => `<path d="M${x} 80v7M${x - 3} 81.500l6 4M${x + 3} 81.500l-6 4" stroke="#fff" stroke-width="1.600" stroke-linecap="round"/>`).join("") })],
    forma: ["10 numara forma", 65, (a, b) => ({ a, c: dY(dYaka, "", 3) + `<path d="M40 90l5-3v18M54 87h7q3 0 3 4v10q0 4-3 4h-7q-3 0-3-4V91q0-4 3-4z" fill="none" stroke="${b}" stroke-width="4" stroke-linejoin="round"/>` })],
    doktor: ["Bilim önlüğü", 95, () => ({ a: "#FFFFFF", c: dY("M41 72l9 22 9-22", "#6FC3E8", 2.6) + dY("M50 94v17M60 96h11v9H60z", "", 2.2) + dY("M63 96v-5M67 96v-6", "#E8503A", 2.4) })],
    yagmur: ["Sarı yağmurluk", 130, () => ({ a: "#FFD83D", c: dY("M33 74q17 14 34 0", "", 5) + dY("M50 82v29", "", 2.4) + dN(55, 90, 2.4, "#1D2540") + dN(55, 100, 2.4, "#1D2540") + dY("M27 100h13M62 100h11", "", 2.4) })],
    takimel: ["Papyonlu takım", 180, () => ({ a: "#2A2F45", c: dD("M40 72h20l-10 34z", "#fff") + dY("M40 72l10 34 10-34", "", 2.4) + dY("M50 80l-9-5v10zM50 80l9-5v10z", "#E8503A", 2) + dN(50, 92, 1.6, "#1D2540") + dN(50, 98, 1.6, "#1D2540") })],
    kahr: ["Süper kahraman", 260, (a, b) => ({ a: "#2B4BA8", c: dY("M50 82l15 6-4 14-11 7-11-7-4-14z", "#FFC83D", 2.6) + dYil(50, 95, 8.500, "#E8503A") })],
    sovalye: ["Şövalye zırhı", 330, () => ({ a: "#B9C2D3", c: dY("M34 73l16 10 16-10M50 83v28M24 90q12 5 26 5t26-5M22 102q14 5 28 5t28-5", "", 2.4) + dN(30, 84, 2, "#fff") + dN(70, 84, 2, "#fff") })],
    astro: ["Astronot tulumu", 480, () => ({ a: "#F4F6FA", c: dY("M35 86h30v17H35z", "#C3CBDD", 2.4) + dN(41, 92, 2.6, "#E8503A") + dN(50, 92, 2.6, "#FFC83D") + dN(59, 92, 2.6, "#7CC36A") + dY("M40 98h20", "", 2.4) + dY("M33 74q17 10 34 0", "", 6) + `<path d="M33 74q17 10 34 0" fill="none" stroke="#6FC3E8" stroke-width="2.500"/>` })]
  }],
  pel: ["Pelerin", {
    canta: ["Sırt çantası", 6, () => dY("M12 104V78q0-9 10-9h56q10 0 10 9v26z", "#FF9F5A") + dY("M12 90h76", "", 2.4)],
    kirm: ["Kırmızı pelerin", 40, () => dY("M32 70C18 78 10 94 4 110h92C90 94 82 78 68 70z", "#E8503A") + dY("M22 84l-6 24M78 84l6 24", "", 2)],
    takimp: ["Takım pelerini", 80, (a, b) => dY("M32 70C18 78 10 94 4 110h92C90 94 82 78 68 70z", b) + dD("M20 82l-9 27h9l6-32zM80 82l9 27h-9l-6-32z", a) + dY("M32 70C18 78 10 94 4 110h92C90 94 82 78 68 70z", "", 3)],
    kelebek: ["Kelebek kanadı", 125, () => dY("M40 82C24 56 2 58 3 76c0 10 9 14 18 13-9 4-10 17 1 19 10 1 17-10 18-26zM60 82c16-26 38-24 37-6 0 10-9 14-18 13 9 4 10 17-1 19-10 1-17-10-18-26z", "#B99BE0") + dN(16, 75, 4, "#FFC83D") + dN(84, 75, 4, "#FFC83D") + dN(22, 98, 3, "#FF8FB1") + dN(78, 98, 3, "#FF8FB1")],
    gece: ["Yıldızlı pelerin", 190, () => dY("M32 70C18 78 10 94 4 110h92C90 94 82 78 68 70z", "#2B3370") + dYil(15, 99, 4.500, "#FFC83D") + dYil(85, 97, 4.500, "#FFC83D") + dYil(22, 85, 3, "#fff") + dYil(78, 85, 3, "#fff")],
    gokk: ["Gökkuşağı pelerini", 280, () => ["#E8503A", "#FF9F5A", "#FFC83D", "#7CC36A", "#2B7FE8"].map((r, i) => dD(`M32 70C${18 + i * 2.4} 78 ${10 + i * 3} 94 ${4 + i * 4} 110h${92 - i * 8}C${90 - i * 3} 94 ${82 - i * 2.4} 78 68 70z`, r)).join("") + dY("M32 70C18 78 10 94 4 110h92C90 94 82 78 68 70z")],
    ejder: ["Ejderha kanadı", 390, () => dY("M38 86L20 58 2 62l6 12-5 10 10 3-1 11 13-3zM62 86l18-28 18 4-6 12 5 10-10 3 1 11-13-3z", "#5DB85A") + dY("M20 58L8 74M20 58l-7 29M20 58l5 37M80 58l12 16M80 58l7 29M80 58l-5 37", "", 2)],
    jet: ["Jet çantası", 560, () => dY("M8 72q0-10 9-10t9 10v26H8zM74 72q0-10 9-10t9 10v26H74z", "#B9C2D3") + dY("M10 98h14l-3 7H13zM76 98h14l-3 7h-8z", "#5B6480", 2) + dY("M12 105l5 6 5-6M78 105l5 6 5-6", "#FFC83D", 2) + dD("M8 80h18v5H8zM74 80h18v5H74z", "#E8503A")]
  }],
  ark: ["Arka plan", {
    gok: ["Mavi gök", 0, () => DKUT("#BFE3F5", dD("M8 30q4-9 13-5 8-7 14 3 7 0 5 7H11q-6-1-3-5zM66 22q4-8 12-4 8-5 13 3 5 1 4 6H69q-6-1-3-5z", "#fff") + DYER(92, "#86CB6C"))],
    kumsal: ["Kumsal", 10, () => DKUT("#CDEBFA", dN(82, 20, 9, "#FFC83D") + dD("M1 66h98v20H1z", "#4FA3E3") + dD("M4 72q6-5 12 0t12 0M70 76q6-5 12 0t12 0", "#CDEBFA") + DYER(84, "#F3DDA5"))],
    orman: ["Orman", 22, () => DKUT("#DDF1CF", [[12, 74], [30, 66], [72, 66], [89, 74]].map(q => dD(`M${q[0] - 2} ${q[1]}h4v24h-4z`, "#8A5A2B") + dD(`M${q[0]} ${q[1] - 46}l11 26h-6l8 24h-26l8-24h-6z`, "#4FAE5B")).join("") + DYER(92, "#6DB36A"))],
    yamac: ["Kır yolu", 55, () => DKUT("#FFE9C9", dN(18, 24, 9, "#FF9F5A") + dD("M1 78l28-34 20 22 18-28 32 40z", "#A98BD0") + dD("M29 44l7 8-7 5-6-6zM67 38l7 9-7 5-6-6z", "#fff") + DYER(78, "#86CB6C") + dD("M44 78h12l14 32H30z", "#F3DDA5"))],
    kar: ["Karlı gün", 85, () => DKUT("#A9C8E8", [[12, 20], [28, 46], [16, 68], [84, 18], [90, 52], [76, 70], [50, 12], [88, 84]].map(q => dN(q[0], q[1], 2.600, "#fff")).join("") + DYER(86, "#fff"))],
    stat: ["Stadyum", 120, (a, b) => DKUT("#CFE8F7", dD("M1 34h98v34H1z", a) + dD("M1 42h98v5H1zM1 55h98v5H1z", b) + DYER(68, "#5DB85A") + `<path d="M4 88h92M50 68v42" stroke="#fff" stroke-width="2"/>` + dD("M10 6h10v8H10zM80 6h10v8H80z", "#fff"))],
    kusak: ["Gökkuşağı", 160, () => DKUT("#DDF1FA", ["#E8503A", "#FF9F5A", "#FFC83D", "#7CC36A", "#2B7FE8", "#A98BD0"].map((r, i) => `<path d="M${5 + i * 5} 96V52a${45 - i * 5} ${42 - i * 5} 0 0 1 ${90 - i * 10} 0v44" fill="none" stroke="${r}" stroke-width="5"/>`).join("") + DYER(94, "#86CB6C"))],
    sehir: ["Gece şehri", 230, () => DKUT("#2B3370", dN(82, 20, 8, "#FFF0B0") + [[3, 50, 16], [21, 36, 14], [66, 40, 14], [82, 54, 15]].map(q => `<rect x="${q[0]}" y="${q[1]}" width="${q[2]}" height="60" fill="#46538A"/>` + [0, 1, 2, 3].map(i => `<path d="M${q[0] + 3} ${q[1] + 7 + i * 11}h4M${q[0] + 9} ${q[1] + 7 + i * 11}h3" stroke="#FFC83D" stroke-width="4"/>`).join("")).join("") + DYER(98, "#1B2350"))],
    deniz: ["Deniz altı", 300, () => DKUT("#4FA3E3", dD("M8 100q-6-14 2-22t0-18q10 8 4 18t2 22zM88 100q6-16-2-26t2-20q-12 10-6 22t-2 24z", "#2F9D55") + dD("M76 28q8-8 16 0 4-4 5-3v8q-2 0-5-3-8 6-16-2z", "#FF9F5A") + dO(14, 34, 3, "none", 1.500) + dO(20, 24, 2, "none", 1.500) + DYER(96, "#F3DDA5"))],
    uzay: ["Uzay", 370, () => DKUT("#1B2350", [[10, 14], [26, 30], [8, 52], [90, 40], [74, 12], [92, 72], [14, 84], [50, 8]].map(q => dN(q[0], q[1], 1.700, "#fff")).join("") + dN(84, 26, 9, "#FF9F5A") + `<ellipse cx="84" cy="26" rx="15" ry="4" fill="none" stroke="#FFE0B0" stroke-width="2.500" transform="rotate(-18 84 26)"/>` + DYER(94, "#8E97A8"))],
    sahne: ["Işıklı sahne", 450, () => DKUT("#6B2C5E", dD("M20 2l-16 92h40zM80 2l16 92H56z", "#FFC83D") + `<path d="M20 2l-16 92h40zM80 2l16 92H56z" fill="#6B2C5E" opacity=".45"/>` + [[12, 22, "#7CC36A"], [30, 14, "#6FC3E8"], [70, 16, "#FF8FB1"], [90, 30, "#7CC36A"], [8, 60, "#FF8FB1"], [92, 62, "#6FC3E8"]].map(q => `<rect x="${q[0]}" y="${q[1]}" width="5" height="5" fill="${q[2]}" transform="rotate(30 ${q[0]} ${q[1]})"/>`).join("") + DYER(94, "#C98B4E"))]
  }]
};
const DSLOT = Object.keys(DOLAP), dBul = (s, i) => i && DOLAP[s][1][i] || null, dAcik = p => K.yildiz.top >= p[1], DTUM = [].concat(...DSLOT.map(s => Object.keys(DOLAP[s][1]).map(i => ({ s, i, p: DOLAP[s][1][i] }))));
GTEMIZ.push(() => { const d = K.dolap; DSLOT.forEach(s => { const p = typeof d[s] === "string" && Object.prototype.hasOwnProperty.call(DOLAP[s][1], d[s]) ? dBul(s, d[s]) : null; if (!p || !dAcik(p)) d[s] = ""; }); d.gy = Number.isFinite(d.gy) ? Math.max(-14, Math.min(8, d.gy)) : 0; if (!Number.isFinite(d.gor)) d.gor = 0; });
const dRenk = () => { const t = takimim(); return [t ? t.a : "#2B4BA8", t ? t.b : "#FFC83D"]; }, dCiz = (s, d) => { const p = dBul(s, d[s]); return p ? p[2](...dRenk()) : ""; };
/** Başın üstüne gelenler: gözlük, sonra şapka (resimli yüzün de üstüne çizilir). */
function dolapOn(d) { const x = d || K.dolap, g = dCiz("goz", x); return (g ? `<g transform="translate(0 ${d || !K.profil.foto ? 0 : x.gy - 3})">${g}</g>` : "") + dCiz("sap", x); }
/** uyg.js kahraman(): alt (arka plan ve pelerin), gövde rengi, kıyafet, üst. "x": oyun ve hikâye içi çizim, arka plansız. */
function dolapKat(ek, d) { const x = d || K.dolap; if (!x) return { alt: "", kiy: "", on: "" }; const k = dCiz("kiy", x); return { alt: (ek === "x" ? "" : dCiz("ark", x)) + dCiz("pel", x), a: k && k.a, kiy: k && k.c, on: dolapOn(d) }; }
// ---- sayfa ----
const dolapSonra = () => { const l = DTUM.filter(x => !dAcik(x.p)).sort((a, b) => a.p[1] - b.p[1]); return l.length ? "Sıradaki: " + l[0].p[0] + ", " + (l[0].p[1] - K.yildiz.top) + " yıldız sonra" : "Bütün parçalar açık"; };
/** Yatay kayan seçimde seçili olanı görünür yapar */
const cipGor = () => { const c = $("#ekran .cip.kay"), s = c && $(".sec", c); if (s) c.scrollLeft = s.offsetLeft - (c.clientWidth - s.offsetWidth) / 2; };
SAYFA.dolap = {
  yenilendi: () => cipGor(),
  acildi: () => { cipGor(); const d = K.dolap, y = d.gor ? DTUM.filter(x => x.p[1] > d.gor && dAcik(x.p)).map(x => x.p[0]) : []; d.gor = Math.max(1, K.yildiz.top); kaydet(); if (y.length) serit("Yeni parça: " + y.slice(0, 3).join(", ") + (y.length > 3 ? " ve " + (y.length - 3) + " tane daha" : "")); },
  ciz: () => { const s = S.dol || "sap", d = K.dolap, l = DOLAP[s][1]; return ust("Kahraman Dolabı", `<span class="yild">${ik("yildiz")}${K.yildiz.top}</span>`) + `<div class="dls"><div class="dlk">${kahBuyuk(132)}</div><div class="dly"><p class="not">Yıldız topladıkça açılır, yıldızın harcanmaz. ${kac(dolapSonra())}.</p>${K.profil.foto && d.goz ? `<div class="sira">${dgm("dolapgy", -1, "Gözlük ↑")}${dgm("dolapgy", 1, "Gözlük ↓")}</div>` : ""}${DSLOT.some(x => d[x]) ? '<button class="bag tek" data-a="dolapbos">Hepsini çıkar</button>' : ""}</div></div>${cipler("dolapsec", DSLOT.map(x => [x, DOLAP[x][0]]), s, true)}<div class="dlg"><button data-a="dolapgiy" data-v="" class="${d[s] ? "" : "sec"}"><span class="dly0">${ik(s === "kiy" ? "kalp" : "kapat")}</span><b>${s === "kiy" ? "Takım renkleri" : "Yok"}</b></button>${Object.keys(l).map(i => { const a = dAcik(l[i]); return `<button data-a="dolapgiy" data-v="${i}" class="${d[s] === i ? "sec" : ""} ${a ? "" : "kil"}" aria-pressed="${d[s] === i}">${kahraman("dlo", { [s]: i })}<b>${a ? kac(l[i][0]) : l[i][1] + " ★"}</b></button>`; }).join("")}</div>`; }
};
const dolapDegis = () => { kaydet(); kahResim(); if (typeof albumBak === "function") albumBak(); ciz(); };
Object.assign(EYLEM, {
  dolapsec: d => { S.dol = d.v; const e = $("#ekran").scrollTop; ciz(); $("#ekran").scrollTop = e; }, dolapbos: () => { DSLOT.forEach(s => { K.dolap[s] = ""; }); dolapDegis(); }, dolapgy: d => { K.dolap.gy = Math.max(-14, Math.min(8, K.dolap.gy + Number(d.v))); dolapDegis(); },
  dolapgiy: d => { const s = S.dol || "sap", p = dBul(s, d.v); if (d.v && !p) return; if (p && !dAcik(p)) { serit(p[0] + " için " + (p[1] - K.yildiz.top) + " yıldız daha topla. Yıldızların harcanmaz."); return; } K.dolap[s] = K.dolap[s] === d.v ? "" : d.v; dolapDegis(); }
});
