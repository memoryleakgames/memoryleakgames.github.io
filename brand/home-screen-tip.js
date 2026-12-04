/* MemoryLeak Games "play full screen" tip for iPhone.
 *
 * Safari on iPhone can't hide its address bar for a web page and doesn't support the
 * Fullscreen API, so sideways games lose a lot of height. Added to the home screen, a game
 * opens full screen like an app. This script tells iPhone players how, once per game.
 *
 * Add one line to a game's index.html, just before </body>:
 *   <script src="https://memoryleakgames.com/brand/home-screen-tip.js" defer></script>
 *
 * It shows only on iPhone (not iPad, which has room and real fullscreen), only in the
 * browser (not when already opened from the home screen), and never again for that game
 * after the player closes it. It brings its own styles and does nothing if loaded twice.
 *
 * Options (attributes on that script tag):
 *   data-delay="1500"   milliseconds to wait before showing (default 1500)
 * Testing: add ?ml-tip to the page address to show it on any device, ignoring "closed".
 */
(function () {
  "use strict";
  if (window.__mlHomeScreenTip) return;
  window.__mlHomeScreenTip = true;

  var script = document.currentScript;
  var force = /[?&]ml-tip\b/.test(location.search);
  var ua = navigator.userAgent || "";
  var isIPhone = /iPhone|iPod/.test(ua);
  var standalone =
    navigator.standalone === true ||
    (window.matchMedia &&
      (matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches));
  var key = "ml-home-tip-closed:" + location.pathname;

  function closedBefore() {
    try { return localStorage.getItem(key) === "1"; } catch (e) { return false; }
  }
  if (!force && (!isIPhone || standalone || closedBefore())) return;

  var delay = parseInt((script && script.dataset.delay) || "1500", 10);

  var css =
    ".ml-tip{position:fixed;z-index:2147483001;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);" +
    "box-sizing:border-box;width:min(92vw,440px);display:flex;gap:12px;align-items:center;padding:10px 12px;" +
    "background:#EFE7D3;color:#1E2328;border:3px solid #000;box-shadow:5px 5px 0 #000;" +
    "font:400 14px/1.35 Rubik,system-ui,-apple-system,'Segoe UI',sans-serif;-webkit-text-size-adjust:100%}" +
    ".ml-tip *{box-sizing:border-box}" +
    ".ml-tip p{margin:0;flex:1}" +
    ".ml-tip b{font-weight:800}" +
    ".ml-tip svg{width:15px;height:15px;vertical-align:-2px;margin:0 1px}" +
    ".ml-tip button{flex:none;min-width:44px;min-height:36px;padding:6px 12px;border:3px solid #000;background:#22AA3A;color:#000;" +
    "font:700 14px/1 Rubik,system-ui,-apple-system,sans-serif;cursor:pointer}" +
    ".ml-tip button:focus-visible{outline:3px solid #3DA5F4;outline-offset:2px}" +
    "@media (max-height:420px){.ml-tip{font-size:13px;padding:7px 10px}.ml-tip button{min-height:32px}}" +
    "@media print{.ml-tip{display:none}}";

  var shareIcon =
    '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M8 1.5v8.5M5 4.5l3-3 3 3"/><path d="M5.5 7H3.5v7.5h9V7h-2"/></svg>';

  function show() {
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    var box = document.createElement("div");
    box.className = "ml-tip";
    box.setAttribute("role", "status");
    box.innerHTML =
      "<p><b>Play full screen:</b> tap Share " + shareIcon +
      " in Safari, then <b>Add to Home Screen</b>.</p>" +
      '<button type="button">Got it</button>';
    box.querySelector("button").addEventListener("click", function () {
      try { localStorage.setItem(key, "1"); } catch (e) {}
      box.remove();
    });
    document.body.appendChild(box);
  }

  function start() { setTimeout(show, isNaN(delay) ? 1500 : delay); }
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
