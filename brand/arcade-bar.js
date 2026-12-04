/* MemoryLeak Games "back to the arcade" bar.
 *
 * Add one line to a game's index.html, just before </body>:
 *   <script src="https://memoryleakgames.com/brand/arcade-bar.js" defer></script>
 *
 * Options (attributes on that script tag):
 *   data-mode="bar"     a 36px strip at the top of the page (default)
 *   data-mode="corner"  a small floating button in a corner, for full-screen canvas games
 *   data-corner="top-left" | "top-right" | "bottom-left" | "bottom-right"   (corner mode, default top-left)
 *
 * It needs nothing else: it brings its own styles and icon, works from any host,
 * and does nothing if it is loaded twice.
 */
(function () {
  "use strict";
  if (document.querySelector(".ml-arcade")) return;
  var script = document.currentScript;
  var base = script && script.src ? new URL(".", script.src) : new URL("/brand/", location.origin);
  var home = new URL("/", base).href;
  var icon = new URL("icons/icon-16.png", base).href;
  var mode = (script && script.dataset.mode) || "bar";
  var corner = (script && script.dataset.corner) || "top-left";

  var css =
    ".ml-arcade{box-sizing:border-box;font:500 14px/1 Rubik,system-ui,-apple-system,'Segoe UI',sans-serif;z-index:2147483000}" +
    ".ml-arcade *{box-sizing:border-box}" +
    ".ml-arcade a{display:inline-flex;align-items:center;gap:8px;color:#1E2328;text-decoration:none}" +
    ".ml-arcade img{width:16px;height:16px;image-rendering:pixelated;flex:none}" +
    ".ml-arcade b{font-weight:800}" +
    ".ml-arcade a:focus-visible{outline:3px solid #3DA5F4;outline-offset:2px}" +
    ".ml-arcade.bar{display:flex;align-items:center;height:36px;padding:0 max(12px,env(safe-area-inset-left));background:#EFE7D3;border-bottom:3px solid #000}" +
    ".ml-arcade.bar a{height:100%}" +
    ".ml-arcade.bar a:hover b{text-decoration:underline}" +
    ".ml-arcade.corner{position:fixed;margin:10px}" +
    ".ml-arcade.corner a{min-height:36px;padding:6px 10px;background:#EFE7D3;border:3px solid #000;box-shadow:3px 3px 0 #000;opacity:.85}" +
    ".ml-arcade.corner a:hover,.ml-arcade.corner a:focus-visible{opacity:1}" +
    ".ml-arcade.top-left{top:env(safe-area-inset-top,0);left:env(safe-area-inset-left,0)}" +
    ".ml-arcade.top-right{top:env(safe-area-inset-top,0);right:env(safe-area-inset-right,0)}" +
    ".ml-arcade.bottom-left{bottom:env(safe-area-inset-bottom,0);left:env(safe-area-inset-left,0)}" +
    ".ml-arcade.bottom-right{bottom:env(safe-area-inset-bottom,0);right:env(safe-area-inset-right,0)}" +
    ".ml-arcade.corner .ml-long{display:none}" +
    "@media (hover:hover){.ml-arcade.corner a:hover .ml-long{display:inline}}" +
    "@media print{.ml-arcade{display:none}}";

  function mount() {
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    var nav = document.createElement("nav");
    nav.className = "ml-arcade " + (mode === "corner" ? "corner " + corner : "bar");
    nav.setAttribute("aria-label", "MemoryLeak Games");
    var a = document.createElement("a");
    a.href = home;
    var img = document.createElement("img");
    img.src = icon;
    img.alt = "";
    a.appendChild(img);
    var text = document.createElement("span");
    if (mode === "corner") {
      text.innerHTML = "&#9664; <span class=\"ml-long\">More games at </span><b>MemoryLeak</b>";
    } else {
      text.innerHTML = "&#9664; Back to the arcade &middot; <b>MemoryLeak Games</b>";
    }
    a.appendChild(text);
    nav.appendChild(a);
    document.body.insertBefore(nav, document.body.firstChild);
  }

  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
