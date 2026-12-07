/* Home page: the MemoryLeak Daily strip under the hero. Reads the score the Daily saves in this browser.
 * LAUNCH must match Daily.LAUNCH in the daily repo (shared/daily.js). No streaks or reminders here, on purpose.
 * ?date=YYYY-MM-DD in the address pretends it's another day (for testing), as in the Daily itself.
 */
(function () {
  "use strict";
  var LAUNCH = Date.UTC(2026, 11, 14), DAY = 86400000;
  var text = document.getElementById("daily-text"), go = document.getElementById("daily-go");
  if (!text || !go) return;

  function result(n) {
    try {
      var r = JSON.parse(localStorage.getItem("mld.then-vs-now")).days[n];
      return r && r.on ? r : null; // a preview play doesn't count as today's
    } catch (e) { return null; }
  }

  function update() {
    var d = new Date(), q = /[?&]date=(\d{4})-(\d{2})-(\d{2})/.exec(location.search);
    var today = q ? Date.UTC(q[1], q[2] - 1, q[3]) : Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    var n = Math.round((today - LAUNCH) / DAY) + 1;
    if (n < 1) {
      text.textContent = "First puzzle: Monday, December 14";
      go.textContent = "Try the preview \u25B6";
      return;
    }
    var r = result(n);
    text.textContent = r ? "Puzzle #" + n + ": you got " + r.s + "/5" : "Puzzle #" + n + " \u00B7 about a minute";
    go.textContent = !r ? "Play today's puzzle \u25B6" : n > 1 ? "Past puzzles \u25B6" : "See your result \u25B6";
  }

  update();
  // Coming back from the game, or to a tab left open overnight.
  window.addEventListener("pageshow", update);
  document.addEventListener("visibilitychange", update);
})();
