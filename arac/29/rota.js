"use strict";
/* Yol tarifinin hesapları: yol çizgisini çözme, konumu yola oturtma, sıradaki dönüş, kalan yol ve süre, yoldan çıkma, varış, Türkçe talimatlar.
   Ekrana ve telefona bağlı değil; node ile sınanır (sinama/rota.js). Yol OSRM'den gelir (Rota.java, veri/rota). */
const ROTA = (function () {
  const RD = Math.PI / 180, SIRA = ["", "birinci", "ikinci", "üçüncü", "dördüncü", "beşinci", "altıncı", "yedinci", "sekizinci", "dokuzuncu"];
  const sinirla = (v, a, b) => Math.max(a, Math.min(b, v));
  /** İki nokta arası, metre. */
  const metre = (a, b, c, d) => { const x = Math.sin((c - a) * RD / 2), y = Math.sin((d - b) * RD / 2); return 12742000 * Math.asin(Math.min(1, Math.sqrt(x * x + Math.cos(a * RD) * Math.cos(c * RD) * y * y))); };
  /** İlk noktadan ikinciye pusula açısı: 0 kuzey, 90 doğu. */
  const aci = (a, b, c, d) => { const y = Math.sin((d - b) * RD) * Math.cos(c * RD), x = Math.cos(a * RD) * Math.sin(c * RD) - Math.sin(a * RD) * Math.cos(c * RD) * Math.cos((d - b) * RD); return (Math.atan2(y, x) / RD + 360) % 360; };
  const aciFark = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
  const merX = lo => (lo + 180) / 360, merY = la => { const r = sinirla(la, -85, 85) * RD; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2; };
  const merLa = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) / RD;

  /** Sıkıştırılmış yol çizgisi (polyline, 6 basamak) → [[enlem, boylam], …]. */
  function coz(s, kat) {
    const l = [], f = kat || 1e6; let i = 0, la = 0, lo = 0; s = String(s || "");
    while (i < s.length) {
      for (let n = 0; n < 2; n++) { let r = 0, k = 0, b; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << k; k += 5; } while (b >= 32 && i < s.length); const d = r & 1 ? ~(r >> 1) : r >> 1; if (n) lo += d; else la += d; }
      l.push([la / f, lo / f]);
    }
    return l;
  }

  // ---- OSRM yanıtından yol ----------------------------------------------------------------------------------------------
  const TUR = { depart: "bas", arrive: "var", turn: "don", "new name": "don", continue: "don", "use lane": "serit", notification: "", merge: "katil", "on ramp": "gir", "off ramp": "cik", fork: "ayrim", "end of road": "son", roundabout: "kavsak", rotary: "kavsak", "roundabout turn": "kdon", "exit roundabout": "", "exit rotary": "" };
  const YON = { uturn: "u", "sharp right": "ks", right: "s", "slight right": "hs", straight: "d", "slight left": "hl", left: "l", "sharp left": "kl" };
  /** Dönüşün yapılacağı kavşaktaki şeritler: soldan sağa "1" bu dönüş için uygun, "0" değil ("0011"). Bilgi yoksa ya da bütün şeritler uygunsa "". */
  function seritAl(s) { const k = s && Array.isArray(s.intersections) && s.intersections[0], l = k && Array.isArray(k.lanes) ? k.lanes : null; if (!l || l.length < 2 || l.length > 8) return ""; const r = l.map(x => x && x.valid ? "1" : "0").join(""); return r.indexOf("1") < 0 || r.indexOf("0") < 0 ? "" : r; }
  /** Şerit önerisi (küçük harfle): "sol şeritte ol", "sağdaki iki şeritten birinde ol", "orta şeritte ol"; öneri yoksa "". */
  function seritSoz(x) {
    const r = x && typeof x.ser === "string" ? x.ser : "", n = r.length, ilk = r.indexOf("1"), sonU = r.lastIndexOf("1"); if (n < 2 || ilk < 0 || r.indexOf("0") < 0) return ""; const kac = sonU - ilk + 1;
    if (r.slice(ilk, sonU + 1).indexOf("0") >= 0) return ""; const say = ["", "", "iki", "üç", "dört", "beş", "altı", "yedi"][kac] || "";
    if (ilk === 0) return kac === 1 ? "sol şeritte ol" : "soldaki " + say + " şeritten birinde ol"; if (sonU === n - 1) return kac === 1 ? "sağ şeritte ol" : "sağdaki " + say + " şeritten birinde ol";
    return kac === 1 && n === 3 ? "orta şeritte ol" : "ortadaki şeritlerde ol";
  }
  /** OSRM'nin bir yolu → saklanan sade biçim {g: çizgi, sn: süre, a: dönüşler, z: [nokta sırası, o ana dek geçen saniye]}. Düz geçilen ad değişiklikleri ve kavşak çıkışları ayrı dönüş sayılmaz. */
  function osrmden(o) {
    if (!o || typeof o.geometry !== "string" || !Array.isArray(o.legs)) return null;
    const p = coz(o.geometry), n = p.length, a = [], z = []; if (n < 2) return null; let i = 0, t = 0, son = null;
    for (const b of o.legs) for (const s of (b && b.steps) || []) {
      const mv = s.maneuver || {}, ham = String(mv.type || ""), tur = TUR[ham] == null ? "don" : TUR[ham], yon = YON[mv.modifier] || "d", k = mv.location;
      // Adımın başı çizgide hangi nokta: adım çizgilerinin toplamı; tutmazsa en yakın nokta aranır.
      i = Math.min(i, n - 1); if (Array.isArray(k) && metre(p[i][0], p[i][1], k[1], k[0]) > 20) { let en = 1e12; for (let j = son ? son.i : 0; j < n; j++) { const d = metre(p[j][0], p[j][1], k[1], k[0]); if (d < en) { en = d; i = j; } } }
      z.push([i, Math.round(t)]);
      if ((ham === "exit roundabout" || ham === "exit rotary") && son && son.tur === "kavsak") { if (!son.ad) son.ad = s.name || ""; if (!son.ref) son.ref = s.ref || ""; }
      else if (tur && !(tur === "don" && yon === "d") && !(ham === "new name" && (yon === "hs" || yon === "hl")) && !(tur === "serit" && !seritAl(s))) { son = { i, t: Math.round(t), tur, yon, ad: s.name || "", ref: s.ref || "" }; if (mv.exit > 0) son.cikis = mv.exit; const ser = seritAl(s); if (ser) son.ser = ser; if (s.destinations) son.hed = String(s.destinations).split(",").slice(0, 2).map(x => x.trim()).filter(Boolean).join(", "); a.push(son); }
      i += typeof s.geometry === "string" ? Math.max(0, coz(s.geometry).length - 1) : 0; t += s.duration > 0 ? s.duration : 0;
    }
    return { g: o.geometry, sn: Math.round(o.duration > 0 ? o.duration : t), a, z };
  }
  const tamMi = (v, n) => typeof v === "number" && isFinite(v) && v >= 0 && v < n && Math.floor(v) === v;
  /** Saklanan biçimden çalışan yol: noktalar, her noktaya dek yol (m), dönüşlerin yol üstündeki yeri. Bozuksa null. */
  function kur(H) {
    if (!H || typeof H !== "object" || typeof H.g !== "string" || !Array.isArray(H.a)) return null; const p = coz(H.g), n = p.length; if (n < 2 || n > 250000) return null;
    const k = new Float64Array(n), mx = new Float64Array(n), my = new Float64Array(n);
    for (let i = 0; i < n; i++) { if (!(Math.abs(p[i][0]) <= 90) || !(Math.abs(p[i][1]) <= 180)) return null; mx[i] = merX(p[i][1]); my[i] = merY(p[i][0]); if (i) k[i] = k[i - 1] + metre(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]); }
    const uz = k[n - 1]; if (!(uz > 0)) return null; const sn = H.sn > 0 && isFinite(H.sn) ? H.sn : uz / 13.9;
    const a = H.a.filter(x => x && typeof x === "object" && tamMi(x.i, n) && typeof x.tur === "string").map(x => ({ i: x.i, m: k[x.i], t: x.t > 0 ? x.t : 0, tur: x.tur, yon: typeof x.yon === "string" ? x.yon : "d", cikis: x.cikis > 0 ? Math.round(x.cikis) : 0, ad: typeof x.ad === "string" ? x.ad : "", ref: typeof x.ref === "string" ? x.ref : "", hed: typeof x.hed === "string" ? x.hed : "", ser: typeof x.ser === "string" && /^[01]{2,8}$/.test(x.ser) ? x.ser : "" })).sort((x, y) => x.i - y.i).filter((x, i, l) => x.tur !== "bas" && (x.tur !== "var" || i === l.length - 1) && (x.tur !== "durak" || x.i > 0 && x.i < n - 1));
    if (!a.length || a[a.length - 1].tur !== "var") a.push({ i: n - 1, m: uz, t: sn, tur: "var", yon: "d", cikis: 0, ad: "", ref: "", hed: "" });
    const v = a[a.length - 1]; v.i = n - 1; v.m = uz; a.unshift({ i: 0, m: 0, t: 0, tur: "bas", yon: "d", cikis: 0, ad: "", ref: "", hed: "" });
    const z = [[0, 0]]; for (const x of Array.isArray(H.z) ? H.z : []) if (Array.isArray(x) && tamMi(x[0], n) && x[1] >= 0 && k[x[0]] > z[z.length - 1][0] && x[1] >= z[z.length - 1][1]) z.push([k[x[0]], x[1]]);
    if (z[z.length - 1][0] < uz) z.push([uz, Math.max(sn, z[z.length - 1][1])]);
    return { p, k, mx, my, a, z, uz, sn: z[z.length - 1][1] || sn };
  }
  /** Yolun m'inci metresine OSRM'ye göre kaç saniyede varılır. */
  function zamanda(R, m) { const z = R.z; if (m <= 0) return 0; for (let i = 1; i < z.length; i++) if (m <= z[i][0]) { const a = z[i - 1], b = z[i]; return a[1] + (b[1] - a[1]) * (m - a[0]) / Math.max(1e-9, b[0] - a[0]); } return z[z.length - 1][1]; }

  // ---- konumu yola oturtma --------------------------------------------------------------------------------------------------
  /** [i0, i1) parçaları içinde konuma en yakın yer. yon verilirse ters yöne giden parça 40 m uzak sayılır (gidiş-dönüş aynı yoldaysa karışmasın). */
  function izdus(R, la, lo, i0, i1, yon) {
    const p = R.p, c = Math.cos(la * RD) * 111320; let en = null, puan = 1e12;
    for (let i = Math.max(0, i0); i < i1 && i < p.length - 1; i++) {
      const ax = (p[i][1] - lo) * c, ay = (p[i][0] - la) * 110540, dx = (p[i + 1][1] - lo) * c - ax, dy = (p[i + 1][0] - la) * 110540 - ay, u = dx * dx + dy * dy, f = u > 0 ? sinirla(-(ax * dx + ay * dy) / u, 0, 1) : 0, x = ax + f * dx, y = ay + f * dy, d = Math.sqrt(x * x + y * y);
      let s = d; if (yon != null && u > 1 && aciFark(Math.atan2(dx, dy) / RD, yon) > 100) s += 40;
      if (s < puan) { puan = s; en = { d, i, f, m: R.k[i] + (R.k[i + 1] - R.k[i]) * f }; }
    }
    return en;
  }
  /** Yeni bir tarif durumu. o: {ad: hedefin adı, istekZ: son yeniden hesaplama isteğinin saati}. */
  function yeni(R, simdi, o) {
    o = o || {};
    return { R, ad: o.ad || "", i: 0, f: 0, m: 0, mf: 0, uzak: 0, ilk: true, girdi: false, adim: 1, yeniAdim: false, as: {}, sap: 0, sapZ: 0, sapti: false, istekZ: o.istekZ || 0, bekleme: 20000, fz: 0, v: 0, gpsYok: false, tahmin: false, bitti: false, konus: 0, gSn: 0, gOsrm: 0, bek: 0, ilerM: 0, ilerZ: simdi, bas: simdi };
  }
  const yanSoz = y => /s$/.test(y) ? " Hedefin sağda." : /l$/.test(y) ? " Hedefin solda." : "";
  /**
   * Yeni bir konum. y: {lat, lon, hiz (m/sn), yon (derece), dog (m)}. Dönen olaylar: {t:"soyle", s}, {t:"sapti", ilk} (yol yeniden hesaplansın), {t:"vardi", s}.
   * Konum, son bilinen yerin biraz gerisinden ilerisine uzanan pencerede aranır: yol kendi üstünden geçse ya da yanında koşut yol olsa da geriye sıçramaz.
   */
  function konum(st, y, simdi) {
    const olay = []; if (!st || st.bitti || !y || !isFinite(y.lat) || !isFinite(y.lon) || y.dog > 100) return olay;
    const R = st.R, n = R.p.length, dt = st.fz ? (simdi - st.fz) / 1000 : 0, v = y.hiz > 0 ? y.hiz : 0, esik = sinirla((y.dog > 0 ? y.dog : 10) * 1.5 + 20, 50, 110); let b = null;
    if (!st.ilk) {
      const geri = st.mf - 40, ileri = st.mf + Math.max(300, 60 + dt * 45); let i0 = st.i, i1 = st.i + 1; while (i0 > 0 && R.k[i0] > geri) i0--; while (i1 < n - 1 && R.k[i1] < ileri) i1++;
      b = izdus(R, y.lat, y.lon, i0, i1, v > 4 && y.yon != null ? y.yon : null);
      // Pencerede yoksa yolun ilerisinde bir yere çıkmış olabilir (kestirme); geriye dönüş kabul edilmez, yol yeniden hesaplanır.
      if (!b || b.d > esik) { const g = izdus(R, y.lat, y.lon, 0, n - 1, null); if (g && g.d <= 35 && g.m >= st.mf - 40) b = g; }
    }
    if (!b) b = izdus(R, y.lat, y.lon, 0, n - 1, null); if (!b) return olay;
    st.fz = simdi; st.v = v; st.gpsYok = false; st.tahmin = false; st.uzak = b.d;
    // Yolun üstünde ama ters yöne gidiyor (U dönüşü yapmış): üst üste üç ölçüm ve 40 metre sürerse yoldan çıkmış sayılır. Durunca karar değişmez.
    if (v > 4 && y.yon != null && !st.ilk) { const p1 = R.p[b.i], p2 = R.p[b.i + 1]; if (aciFark(aci(p1[0], p1[1], p2[0], p2[1]), y.yon) > 140) { if (!st.trs) st.trs = { n: 0, la: y.lat, lo: y.lon }; st.trs.n++; } else st.trs = null; }
    const tersMi = !!st.trs && st.trs.n >= 3 && metre(y.lat, y.lon, st.trs.la, st.trs.lo) >= 40;
    if (b.d <= esik && !tersMi) {
      const once = st.mf, ilkti = st.ilk; st.i = b.i; st.f = b.f; st.m = st.mf = b.m; st.ilk = false; st.girdi = true; st.sap = 0; st.sapti = false; st.bekleme = 20000;
      // Gerçek süre ile OSRM'nin süresi: ışıkta kısa bekleme sayılır, uzun mola sayılmaz.
      if (!ilkti && dt > 0 && dt <= 10) { if (b.m > once + .5) { st.gSn += dt + Math.min(st.bek, 90); st.bek = 0; st.gOsrm += zamanda(R, b.m) - zamanda(R, once); } else st.bek += dt; }
      if (b.m > st.ilerM + 30 || ilkti) { st.ilerM = b.m; st.ilerZ = simdi; }
    } else {
      // Tarif yolun kenarındaki otoparktan başladıysa araç yola çıkana dek "yoldan çıktın" denmez.
      const basta = !st.girdi && metre(y.lat, y.lon, R.p[0][0], R.p[0][1]) < 350;
      if (v > 2 && !basta) { if (!st.sap++) st.sapZ = simdi; }
      if (st.sap >= 4 && simdi - st.sapZ >= 4000 && simdi - st.istekZ >= st.bekleme) { olay.push({ t: "sapti", ilk: !st.sapti }); st.sapti = true; st.istekZ = simdi; }
    }
    const s = R.p[n - 1], kus = metre(y.lat, y.lon, s[0], s[1]), kalan = R.uz - st.m;
    // Hedefin hemen önünde durup bekleyen (park yeri, kapı önü) de varmış sayılır.
    if (b.d <= esik && kalan <= 80 && v < 1) { if (!st.durZ) st.durZ = simdi; } else st.durZ = 0;
    if (b.d <= esik && kalan <= 30 || kus <= 30 && kalan <= 400 || st.durZ && simdi - st.durZ >= 20000) { st.bitti = true; st.m = R.uz; olay.push({ t: "vardi", s: "Hedefe vardın." + yanSoz(R.a[R.a.length - 1].yon) }); return olay; }
    adimBul(st); sozler(st, simdi, olay); return olay;
  }
  function adimBul(st) { const a = st.R.a; let j = Math.max(1, st.adim); while (j < a.length - 1 && a[j].m < st.m - 10) j++; if (j !== st.adim) { st.adim = j; st.yeniAdim = true; } }
  /** Saniyede bir: uydu sinyali kesildiyse (tünel) son hızla yol boyunca ilerlenmiş sayılır; sıradaki dönüş geçilmez, varış söylenmez. */
  function tik(st, simdi) {
    const olay = []; if (!st || st.bitti || !st.fz) return olay; const dt = (simdi - st.fz) / 1000; if (dt < 4) return olay; st.gpsYok = true;
    if (st.girdi && !st.sap && st.v > 3 && dt < 180) {
      const R = st.R, n = R.p.length, m = Math.min(st.mf + st.v * dt, R.a[st.adim].m - 25, R.uz - 50);
      if (m > st.m) { st.m = m; st.tahmin = true; while (st.i < n - 2 && R.k[st.i + 1] < m) st.i++; st.f = sinirla((m - R.k[st.i]) / Math.max(1e-9, R.k[st.i + 1] - R.k[st.i]), 0, 1); }
      if (st.tahmin) sozler(st, simdi, olay);
    }
    return olay;
  }
  /** Yol yeniden hesaplanamadı (internet yok): eldeki yolla sürülür, bir sonraki deneme daha geç yapılır. */
  function olmadi(st) { if (st) st.bekleme = Math.min(120000, st.bekleme * 2); }

  // ---- söylenenler ---------------------------------------------------------------------------------------------------------------
  const basHarf = s => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);
  const sagMi = y => y === "s" || y === "hs" || y === "ks", solMu = y => y === "l" || y === "hl" || y === "kl";
  const DON = { s: "sağa dön", hs: "hafif sağa dön", ks: "keskin sağa dön", l: "sola dön", hl: "hafif sola dön", kl: "keskin sola dön", u: "U dönüşü yap", d: "düz devam et" };
  /** Dönüşün söylenişi (küçük harfle, cümle içinde kullanılır). */
  function ses(x) {
    const y = x.yon, yan = sagMi(y) ? "sağdan" : solMu(y) ? "soldan" : "";
    switch (x.tur) {
      case "bas": return "yola çık"; case "var": return "hedefe var"; case "durak": return "ara durağa var"; case "serit": return seritSoz(x) || "şeridinde kal";
      case "son": return y === "d" ? DON.d : "yolun sonunda " + DON[y];
      case "ayrim": return "yol ayrımında " + (yan || "ortadan") + " devam et";
      case "katil": return "ana yola katıl";
      case "gir": return (yan ? yan + " " : "") + "bağlantı yoluna gir";
      case "cik": return yan ? (yan === "sağdan" ? "sağdaki" : "soldaki") + " çıkıştan çık" : "çıkıştan çık";
      case "kavsak": return x.cikis ? "döner kavşakta " + (SIRA[x.cikis] || x.cikis + ".") + " çıkıştan çık" : "döner kavşağa gir";
      case "kdon": return y === "d" ? "döner kavşaktan düz geç" : y === "u" ? "döner kavşaktan geri dön" : "döner kavşakta " + DON[y];
      default: return DON[y] || DON.d;
    }
  }
  /** Ekrandaki kısa talimat. */
  function kisa(x) {
    const y = x.yon, yan = sagMi(y) ? "Sağdan" : solMu(y) ? "Soldan" : "";
    switch (x.tur) {
      case "bas": return "Yola çık"; case "var": return "Hedef" + (sagMi(y) ? " sağda" : solMu(y) ? " solda" : ""); case "durak": return "Ara durak"; case "serit": return basHarf(seritSoz(x) || "şeridinde kal");
      case "son": return y === "d" ? "Düz devam et" : "Yol sonunda " + DON[y];
      case "ayrim": return (yan || "Ortadan") + " devam et";
      case "katil": return "Yola katıl";
      case "gir": return (yan ? yan + " b" : "B") + "ağlantı yoluna gir";
      case "cik": return (yan ? yan + " ç" : "Çıkıştan ç") + "ık";
      case "kavsak": return x.cikis ? "Döner kavşak: " + x.cikis + ". çıkış" : "Döner kavşak";
      case "kdon": return y === "d" ? "Kavşaktan düz geç" : y === "u" ? "Kavşaktan geri dön" : "Kavşakta " + DON[y];
      default: return y === "u" ? "U dönüşü" : basHarf(DON[y] || DON.d);
    }
  }
  /** Dönüşten sonra girilen yolun adı; adsız yolda varsa yön levhası ya da yol numarası. */
  const yolAd = x => x.ad || (x.hed ? x.hed + " yönü" : "") || x.ref || "";
  /** Ok simgesi: {ad: duz|hafif|don|keskin|u|kavsak|bayrak, ayna: sola bakan}. */
  function ok(x) {
    const y = x.yon; if (x.tur === "var" || x.tur === "durak") return { ad: "bayrak", ayna: false }; if (x.tur === "kavsak") return { ad: "kavsak", ayna: false };
    if (y === "u") return { ad: "u", ayna: false }; if (y === "d" || x.tur === "bas") return { ad: "duz", ayna: false };
    return { ad: y === "s" || y === "l" ? "don" : y === "hs" || y === "hl" ? "hafif" : "keskin", ayna: solMu(y) };
  }
  /** Sesle söylenen uzaklık: "250 metre", "1 buçuk kilometre", "12 kilometre". */
  function mesafeSoz(m) {
    if (m < 950) return (m < 100 ? Math.max(10, Math.round(m / 10) * 10) : m < 300 ? Math.round(m / 50) * 50 : Math.round(m / 100) * 100) + " metre";
    if (m >= 9750) return Math.round(m / 1000) + " kilometre"; const y = Math.round(m / 500); return y % 2 ? (y > 1 ? Math.floor(y / 2) + " buçuk" : "yarım") + " kilometre" : y / 2 + " kilometre";
  }
  /** Ekrana yazılan uzaklık: "80 m", "350 m", "1,2 km", "12 km". */
  function mesafeYaz(m) { if (m < 995) return (m < 300 ? Math.round(m / 10) * 10 : Math.round(m / 50) * 50) + " m"; if (m < 9950) return (Math.round(m / 100) / 10).toFixed(1).replace(".", ",").replace(",0", "") + " km"; return Math.round(m / 1000) + " km"; }
  function sureSoz(sn) { const d = Math.max(1, Math.round(sn / 60)); return d < 60 ? d + " dakika" : Math.floor(d / 60) + " saat" + (d % 60 ? " " + d % 60 + " dakika" : ""); }
  function soyle(st, simdi, olay, s) { olay.push({ t: "soyle", s: basHarf(s) }); st.konus = simdi + 900 + s.length * 70; }
  /** Tarif başlarken söylenen cümle. */
  function baslaSoz(st, simdi) { const R = st.R, s = "Yol tarifi başladı. " + (st.ad ? st.ad + ": " : "") + mesafeSoz(R.uz) + ", yaklaşık " + sureSoz(R.sn) + "."; st.konus = simdi + 900 + s.length * 70; return s; }
  /**
   * Sıradaki dönüş için söylenecek bir şey var mı. Her dönüş üç kez haber verilir: uzaktan (yaklaşık 800 m), yaklaşınca (yaklaşık 200 m) ve dönüşte;
   * eşikler hızla büyür. Bir aşama bir kez söylenir; önceki cümle bitmeden yenisi başlamaz (dönüş anı dışında).
   */
  function sozler(st, simdi, olay) {
    const a = st.R.a, j = st.adim, x = a[j], d = Math.max(0, x.m - st.m), v = st.v || 0, erken = sinirla(v * 35, 700, 2000), hazir = sinirla(v * 12, 180, 400), su = sinirla(v * 3, 25, 90);
    const as = d <= su ? 3 : d <= hazir ? 2 : d <= erken ? 1 : 0, once = st.as[j] || 0, mesgul = simdi < st.konus;
    if (st.yeniAdim) { if (as > 0 || d < 1500 || j <= 1) st.yeniAdim = false; else if (!mesgul) { st.yeniAdim = false; soyle(st, simdi, olay, mesafeSoz(d) + " boyunca yola devam et."); return; } }
    if (x.tur === "durak") { const g = d <= Math.max(su, 40) ? 3 : as; if (g <= once) return; if (g < 2) { st.as[j] = g; return; } if (g === 2) { if (mesgul) return; st.as[j] = 2; soyle(st, simdi, olay, mesafeSoz(d) + " sonra ara durağındasın" + (x.ad ? ": " + x.ad : "") + "."); return; } st.as[j] = 3; soyle(st, simdi, olay, "ara durağa vardın" + (x.ad ? ": " + x.ad : "") + "."); olay.push({ t: "durak", ad: x.ad }); return; }
    if (as <= once) return;
    if (x.tur === "var") { if (as < 2) { st.as[j] = as; return; } if (mesgul && d > 60) return; st.as[j] = 3; if (d > 60) soyle(st, simdi, olay, mesafeSoz(d) + " sonra hedefindesin." + yanSoz(x.yon)); return; }
    if (as === 3 && st.tahmin) return;
    const s = a[j + 1], ara = s ? s.m - x.m : 1e9, zincir = s && ara <= Math.max(120, v * 8), sonra = zincir ? s.tur === "var" ? " Sonra hedefindesin." : s.tur === "durak" ? " Sonra ara durağındasın." : " Sonra " + ses(s) + "." : "", ser = x.tur === "serit" ? "" : seritSoz(x);
    if (as === 1) { if (d < hazir * 1.6) { st.as[j] = 1; return; } if (mesgul) return; st.as[j] = 1; soyle(st, simdi, olay, mesafeSoz(d) + " sonra " + ses(x) + "."); return; }
    if (as === 2) { if (d < su * 1.8) { st.as[j] = 2; return; } if (mesgul) return; st.as[j] = 2; if (zincir) st.as[j + 1] = Math.max(st.as[j + 1] || 0, 1); const ad = yolAd(x); soyle(st, simdi, olay, mesafeSoz(d) + " sonra " + ses(x) + (ad ? ", " + ad : "") + "." + (ser ? " " + basHarf(ser) + "." : "") + sonra); return; }
    st.as[j] = 3; if (zincir) st.as[j + 1] = Math.max(st.as[j + 1] || 0, s.tur === "durak" ? 0 : s.tur === "var" || ara <= 40 ? 3 : 2); soyle(st, simdi, olay, "şimdi " + ses(x) + "." + sonra);
  }

  // ---- ekran için -------------------------------------------------------------------------------------------------------------------
  /** Ekranda gösterilecekler: sıradaki dönüş ve uzaklığı, ardından gelen yakın dönüş, kalan yol, kalan süre (OSRM süresi, gerçek gidiş hızıyla harmanlanır). */
  function durum(st) {
    const R = st.R, a = R.a, x = a[st.adim], s = a[st.adim + 1], kalanM = Math.max(0, R.uz - st.m), osrm = Math.max(0, R.sn - zamanda(R, st.m)), w = Math.min(.6, st.gOsrm / 1200), oran = st.gOsrm >= 120 ? sinirla(st.gSn / st.gOsrm, .6, 2.5) : 1;
    const i = Math.min(st.i, R.p.length - 2);
    return { adim: x, d: Math.max(0, x.m - st.m), sonra: s && x.tur !== "var" && x.tur !== "durak" && s.m - x.m <= 250 ? s : null, kalanM, kalanSn: osrm * (1 + w * (oran - 1)), sapti: st.sapti, yolda: !st.sap && st.girdi, gpsYok: st.gpsYok, yon: aci(R.p[i][0], R.p[i][1], R.p[i + 1][0], R.p[i + 1][1]) };
  }
  /** Aracın yol üstündeki yeri: [enlem, boylam]. */
  function yer(st) { const p = st.R.p, i = Math.min(st.i, p.length - 2), f = st.f; return [p[i][0] + (p[i + 1][0] - p[i][0]) * f, p[i][1] + (p[i + 1][1] - p[i][1]) * f]; }
  /** Noktaların (i0'dan sona) çerçevesi: [en güney, en batı, en kuzey, en doğu]. */
  function kutu(R, i0) { let a = 90, b = 180, c = -90, d = -180; for (let i = Math.max(0, i0 || 0); i < R.p.length; i++) { const q = R.p[i]; if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1]; } return [a, b, c, d]; }
  /** Çerçeveyi w×h ekrana sığdıran harita: {lat, lon, z}. pay: kenarlarda bırakılan boşluk (piksel). */
  function sigdir(k, w, h, pay) {
    const x0 = merX(k[1]), x1 = merX(k[3]), y0 = merY(k[2]), y1 = merY(k[0]), gw = Math.max(40, w - 2 * (pay || 0)), gh = Math.max(40, h - 2 * (pay || 0));
    const z = Math.floor(Math.log(Math.min(gw / Math.max(1e-9, x1 - x0), gh / Math.max(1e-9, y1 - y0)) / 256) / Math.LN2);
    return { lat: merLa((y0 + y1) / 2), lon: (k[1] + k[3]) / 2, z: sinirla(z, 4, 17) };
  }
  /**
   * Yolun i0–i1 noktaları arasının ekrandaki çizgisi (SVG yolu). ol: 256·2^z, sol/ust: ekranın sol üst köşesinin haritadaki yeri (piksel).
   * Yalnız ekrana (w×h) değen parçalar çizilir, birbirine 2,5 pikselden yakın noktalar atlanır. bas/son: uçlara eklenecek [x, y] (aracın yeri).
   */
  function cizgi(R, ol, sol, ust, w, h, i0, i1, bas, son) {
    const pay = 30; let d = "", acik = false, lx = 0, ly = 0, ox = 0, oy = 0, var0 = false;
    const ekle = (x, y) => { if (!acik) { d += "M" + x.toFixed(1) + " " + y.toFixed(1); acik = true; } else { if (Math.abs(x - lx) + Math.abs(y - ly) < 2.5) return; d += "L" + x.toFixed(1) + " " + y.toFixed(1); } lx = x; ly = y; };
    const adim = (x, y) => { if (var0) { if (!(Math.max(ox, x) < -pay || Math.min(ox, x) > w + pay || Math.max(oy, y) < -pay || Math.min(oy, y) > h + pay)) { if (!acik) ekle(ox, oy); ekle(x, y); } else acik = false; } ox = x; oy = y; var0 = true; };
    if (bas) adim(bas[0], bas[1]); for (let i = Math.max(0, i0); i <= i1 && i < R.p.length; i++) adim(R.mx[i] * ol - sol, R.my[i] * ol - ust); if (son) adim(son[0], son[1]); return d;
  }

  // ---- çok duraklı yol, yol üstü, deneme sürüşü ---------------------------------------------------------------------------
  /** [[enlem, boylam], …] → sıkıştırılmış çizgi (polyline, 6 basamak): coz'un tersi. */
  function kodla(p) {
    let r = "", la = 0, lo = 0; const yaz = v => { v = v < 0 ? ~(v * 2) : v * 2; while (v >= 32) { r += String.fromCharCode((32 | (v % 32)) + 63); v = Math.floor(v / 32); } r += String.fromCharCode(v + 63); };
    for (const q of p) { const a = Math.round(q[0] * 1e6), b = Math.round(q[1] * 1e6); yaz(a - la); yaz(b - lo); la = a; lo = b; }
    return r;
  }
  /** Art arda gelen yolları (buradan durağa, duraktan hedefe) tek yol yapar; aradaki varışlar "durak" adımı olur. adlar: durakların adları. */
  function birlestir(L, adlar) {
    if (!Array.isArray(L) || !L.length || L.some(H => !H || typeof H.g !== "string" || !Array.isArray(H.a))) return null; if (L.length === 1) return L[0];
    let p = [], a = [], z = [], t0 = 0;
    for (let k = 0; k < L.length; k++) {
      const H = L[k], q = coz(H.g), son = k === L.length - 1, off = p.length ? p.length - 1 : 0; if (q.length < 2) return null; p = p.concat(p.length ? q.slice(1) : q);
      for (const x of H.a) if (x && x.tur !== "bas" && (x.tur !== "var" || son)) a.push(Object.assign({}, x, { i: x.i + off, t: (x.t || 0) + t0 }));
      for (const x of Array.isArray(H.z) ? H.z : []) if (Array.isArray(x)) z.push([x[0] + off, x[1] + t0]);
      t0 += H.sn > 0 ? H.sn : 0; if (!son) a.push({ i: p.length - 1, t: Math.round(t0), tur: "durak", yon: "d", ad: String(adlar && adlar[k] || "") });
    }
    return { g: kodla(p), sn: Math.round(t0), a, z };
  }
  /** Yolun m'inci metresindeki yer ve gidiş yönü: {lat, lon, yon}. */
  function noktada(R, m) { m = sinirla(m, 0, R.uz); let i = 0, a = 0, b = R.p.length - 1; while (b - a > 1) { const o = (a + b) >> 1; if (R.k[o] <= m) a = o; else b = o; } i = Math.min(a, R.p.length - 2); const f = sinirla((m - R.k[i]) / Math.max(1e-9, R.k[i + 1] - R.k[i]), 0, 1), q = R.p[i], w = R.p[i + 1]; return { lat: q[0] + (w[0] - q[0]) * f, lon: q[1] + (w[1] - q[1]) * f, yon: aci(q[0], q[1], w[0], w[1]) }; }
  /** Bir yerin yola uzaklığı ve yolun kaçıncı metresinin yanında olduğu (m0'dan ileride aranır): {d, m} ya da null. */
  function yolUstu(R, la, lo, m0) { let i0 = 0; while (i0 < R.p.length - 2 && R.k[i0 + 1] < (m0 || 0)) i0++; const b = izdus(R, la, lo, i0, R.p.length - 1, null); return b ? { d: b.d, m: b.m } : null; }
  /** Yolun OSRM'ye göre m'inci metredeki hızı (m/sn); deneme sürüşü bununla ilerler. */
  function hizda(R, m) { const z = R.z; for (let i = 1; i < z.length; i++) if (m < z[i][0] || i === z.length - 1) { const dm = z[i][0] - z[i - 1][0], dt = z[i][1] - z[i - 1][1]; return sinirla(dt > 0 ? dm / dt : 13.9, 4, 36); } return 13.9; }

  // ---- yer arama sonuçları ---------------------------------------------------------------------------------------------------------
  const duz = s => String(s || "").toLocaleLowerCase("tr").replace(/\s+/g, " ").trim();
  /** Nominatim yanıtı → [{ad, alt, lat, lon, km}]. yakinMi: buradan uzaklığa göre sıralanır; adsız yer etiketle ("Benzin istasyonu") gösterilir. */
  function yerler(l, bura, yakinMi, etiket) {
    const r = [];
    for (const x of Array.isArray(l) ? l : []) {
      if (!x || typeof x !== "object") continue; const la = Number(x.lat), lo = Number(x.lon); if (!isFinite(la) || !isFinite(lo) || Math.abs(la) > 90 || Math.abs(lo) > 180) continue;
      const a = x.address && typeof x.address === "object" ? x.address : {}, bol = String(x.display_name || "").split(",").map(s => s.trim()).filter(Boolean), ad = String(x.name || "").trim() || etiket || bol[0] || ""; if (!ad) continue;
      const mah = a.suburb || a.neighbourhood || a.quarter || a.city_district || "", ilce = a.town || a.county || a.municipality || a.city || a.village || "", il = a.province || a.state || "";
      let alt = [yakinMi ? a.road || mah : mah, ilce, il].filter((s, i, d) => s && duz(s) !== duz(ad) && d.indexOf(s) === i); if (alt.length > 2) alt = yakinMi ? alt.slice(0, 2) : alt.slice(1); if (!alt.length && bol.length > 1) alt = bol.slice(1, 3);
      const km = bura && isFinite(bura.lat) && isFinite(bura.lon) ? metre(bura.lat, bura.lon, la, lo) / 1000 : null;
      if (r.some(y => duz(y.ad) === duz(ad) && metre(y.lat, y.lon, la, lo) < 300)) continue;
      r.push({ ad: ad.slice(0, 80), alt: alt.join(", "), lat: la, lon: lo, km });
    }
    if (yakinMi) r.sort((x, y) => (x.km == null ? 1e9 : x.km) - (y.km == null ? 1e9 : y.km));
    return r.slice(0, 6);
  }

  return { coz, osrmden, kur, zamanda, izdus, yeni, konum, tik, olmadi, durum, yer, kutu, sigdir, cizgi, ses, kisa, yolAd, ok, mesafeSoz, mesafeYaz, sureSoz, baslaSoz, yerler, metre, aci, seritSoz, kodla, birlestir, noktada, yolUstu, hizda };
})();
if (typeof module !== "undefined") module.exports = ROTA;
