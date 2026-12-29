"use strict";
/* Tatlı Asistan — hangi sesle konuşulacağı. Doğal ses (Google Gemini) için kullanıcının kendi anahtarı ve internet gerekir; olmazsa
   telefonun sesi okur. Para, kişi, hatırlatma ve not içeren yanıtlar kullanıcı açıkça istemedikçe Google'a gönderilmez. */
const SESLER = [["Sulafat", "Kadın, sıcak"], ["Achernar", "Kadın, yumuşak"], ["Aoede", "Kadın, rahat"], ["Leda", "Kadın, genç"], ["Achird", "Erkek, samimi"], ["Algieba", "Erkek, yumuşak"], ["Charon", "Erkek, ağırbaşlı"], ["Puck", "Erkek, neşeli"]];
const SES_MODEL = ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts"], TARZ = "Warm, relaxed and natural, like a friendly person chatting with someone they know. Native Turkish pronunciation. Not like an announcer.";
/** Yanıtında kişisel bilgi bulunmayan işler. Burada olmayan her iş kişisel sayılır. */
const ACIK_IS = ["selam", "nasilsin", "tesekkur", "kimsin", "veda", "yardim", "bos", "dilek", "fikra", "saat", "tarih", "hava", "gok", "deprem", "haber", "kur", "mac", "puan", "ezan", "hesap", "carp", "birim", "kdv", "indirim", "satis", "esnaf", "zar", "tura", "kura", "sayiTut", "ses", "sesKapat", "fener", "sessiz", "pil", "ayar", "alet", "kalkan", "radyo", "radyoIs", "radyoUyku", "radyoBegen", "radyoDurum", "podcast", "muzik", "medya", "ac", "vazgec", "kalsin", "sus", "karsi", "karsiBit", "cevir", "yaziYaz", "tercuman", "foto", "haberOzet", "yarisma", "pratik", "fis", "tarif", "tarifler", "masal", "hop", "tuyg", "podIs", "hazirListe", "hazirOner", "hazirKur"];
const dogalOlur = () => yerelVar("dogal"), dogalVar = () => dogalOlur() && K.dogal === true && yerel("anahtarVar") === true;
/** dil: "en-US" gibi; boşsa Türkçe. */
function seslendir(m, acik, dene, dil) {
  if (dogalVar() && (acik || K.dogalKisisel === true)) yerel("dogal", JSON.stringify({ m, model: SES_MODEL[K.dogalIyi ? 1 : 0], ses: K.dogalSes || SESLER[0][0], tarz: dil && dil !== "tr-TR" ? "Clear, natural and friendly native speaker." : TARZ, dil: dil || "", sakla: !!acik, dene: !!dene }));
  else if (dil && dil !== "tr-TR" && yerelVar("soyleDil")) yerel("soyleDil", JSON.stringify({ m, dil }));
  else yerel("soyle", m);
}
const SES_HATA = ["", "Doğal ses için internet gerekiyor, telefonun sesiyle okudum.", "Google anahtarı çalışmadı, telefonun sesiyle okudum.", "Doğal sesin ücretsiz hakkı şimdilik doldu, telefonun sesiyle okudum.", "Google'ın sesi yanıt vermedi, telefonun sesiyle okudum."];
window.dogalSonuc = (k, dene) => {
  if (dene) { const e = $("#t_sesd"); const y = k === 0 ? "Doğal ses çalışıyor." : ["", "İnternete ulaşamadım.", "Google anahtarı çalışmadı. Anahtarı yeniden kopyalayıp yapıştır.", "Ücretsiz hak şimdilik doldu, sonra yeniden dene.", "Google'ın sesi şu an yanıt vermiyor."][k] || "Olmadı."; if (e) e.textContent = y; else serit(y); return; }
  if (k && S.sesUyar !== k) { S.sesUyar = k; serit(SES_HATA[k] || SES_HATA[4], k === 2 ? "Anahtar" : "", k === 2 ? () => EYLEM.anahtar() : null); }
};
const sesDene = () => { yerel("sus"); const e = $("#t_sesd"); if (e) e.textContent = dogalVar() ? "Ses hazırlanıyor…" : ""; seslendir("Merhaba, ben Tatlı Asistan. Bundan sonra seninle böyle konuşacağım, nasıl olmuş?", true, true); };
const sesAdi = () => dogalVar() ? (SESLER.find(x => x[0] === K.dogalSes) || SESLER[0])[1] + " · doğal" : "Telefonun sesi";
const sesSatir = () => dogalOlur() ? satir("sesac", "balon", "Ses", sesAdi()) : "";
window.seslerGeldi = l => { if (!Array.isArray(l)) { if (S.pencere === "ses") yerel("sesler"); return; } S.telSes = l; if (S.pencere === "ses") sesPen(); };
function sesPen() {
  const var_ = yerel("anahtarVar") === true, d = dogalVar(), l = S.telSes || [];
  pencere("ses", `<h2>Asistanın sesi</h2>${var_ ? `<div class="grp">${anahtar("a_dogal", "Doğal ses", "Google Gemini, insan gibi konuşur", d)}${d ? secim("a_dses", "Kim konuşsun", "", SESLER, K.dogalSes) + anahtar("a_diyi", "En kaliteli ses", "Yanıt biraz daha geç başlayabilir", K.dogalIyi) + anahtar("a_dkis", "Kişisel yanıtlar da bu sesle", "Harcama, kişi, hatırlatma ve notların okunan yazısı da Google'a gider. Kapalıyken bunları telefonun sesi okur", K.dogalKisisel) : ""}</div>` : `<p class="not">Asistan şu an telefonun kendi sesiyle konuşuyor. İnsan gibi konuşması için ücretsiz bir Google anahtarı gerekiyor. Bir kez yapıştırman yeter.</p><button class="ana genis" data-a="anahtar">Doğal sesi aç</button>`}
  ${l.length > 1 ? `<h2 class="bs">${var_ && d ? "İnternet yokken" : "Telefonun sesi"}</h2><div class="grp">${secim("a_tses", "Ses", "", [["", "En iyisi"], ...l.map((x, i) => [x, "Ses " + (i + 1)])], K.sesAd || "")}</div>` : ""}
  <button class="iki genis" data-a="sesdene">Dinle</button><p class="not" id="t_sesd" role="status"></p>${d ? '<p class="not">Ücretsiz kullanımda Google, okunan yazıyı ürünlerini geliştirmek için kullanabilir. Günlük sınır dolarsa telefonun sesi okur.</p>' : ""}`);
}
const SES_TIK = { sesac: () => { sesPen(); yerel("sesler"); }, sesdene: () => sesDene() };
const sesKay = f => x => { f(x); kay(); ciz(); sesPen(); };
const SES_DEGIS = { a_dogal: sesKay(x => { K.dogal = x.checked; }), a_dses: x => { K.dogalSes = x.value; kaydet(); ciz(); sesDene(); }, a_diyi: sesKay(x => { K.dogalIyi = x.checked; }), a_dkis: sesKay(x => { K.dogalKisisel = x.checked; }),
  a_tses: x => { K.sesAd = x.value; kay(); yerel("sus"); yerel("soyle", "Merhaba, ben Tatlı Asistan. Böyle konuşuyorum."); } };
