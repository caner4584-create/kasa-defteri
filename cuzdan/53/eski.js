"use strict";
/* Eski WebView (Chrome 84 öncesi) flex aralığını (gap) bilmez: öğeler birbirine yapışır.
   Yalnızca o cihazlarda eski.css'i stil.css'ten önce yükler; yeni cihazlarda hiçbir şey yapmaz. */
(function () {
  const d = document.createElement("div");
  d.style.cssText = "display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden";
  d.innerHTML = "<i></i><i></i>";
  document.body.appendChild(d);
  const var_ = d.scrollHeight === 1; d.remove();
  if (var_) return;
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "eski.css";
  document.head.insertBefore(l, document.head.querySelector("link"));
  // Simgeden sonra düz yazı geliyorsa CSS seçemez; simgeyi işaretle.
  const isaretle = k => { for (const s of k.querySelectorAll("svg,i,b,span")) { const n = s.nextSibling; if (n && n.nodeType === 3 && n.data.trim()) s.classList.add("yazidan-once"); } };
  new MutationObserver(l => { for (const m of l) if (m.addedNodes.length && m.target.querySelectorAll) isaretle(m.target); }).observe(document.body, { childList: true, subtree: true });
  isaretle(document.body);
})();
