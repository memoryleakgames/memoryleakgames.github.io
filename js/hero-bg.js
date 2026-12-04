/* Home page hero: the client's comment, and pieces from the studio's games drifting slowly upward behind the text,
 * plus a little snake wandering about. Pixel art at whole-number scales, faint, cheap:
 * it stops when the hero is off screen or the tab is hidden, and draws one still frame for reduced motion.
 * Sprites are 10x10 grids; letters map to PAL, "." is transparent.
 */
(function () {
  "use strict";

  // The client's comment on the "selected" logo says something new each time it pops up.
  var pin = document.querySelector(".hero .pin"), pinText = document.getElementById("pin-text");
  if (pin && pinText) {
    var notes = [
      "Can the logo be bigger?", "Love it! Small tweak: make it pop.", "Can we try it in blue?",
      "Per my last comment…", "Is the slime on brand?", "What if the monitor was a phone?",
      "Can it go viral?", "Quick one: can we make it more fun?",
    ];
    var n = 0;
    pin.addEventListener("animationiteration", function () { n = (n + 1) % notes.length; pinText.textContent = notes[n]; });
  }

  var canvas = document.getElementById("hero-bg");
  if (!canvas || !canvas.getContext) return;
  var hero = canvas.parentElement;
  var ctx = canvas.getContext("2d");

  var PAL = {
    k: "#000000", w: "#FFFFFF", y: "#FFC845", u: "#3DA5F4", c: "#FF6B57", p: "#7A5CFF", l: "#80FF84",
    g: "#5DB04A", n: "#8B5A2B", m: "#6B4220", s: "#9AA3AD", t: "#6E7781", o: "#FF8A2B", e: "#A8C66C", d: "#2B3A1E",
  };
  var SPRITES = [
    // Click-o-Mania '98 tiles: folder, floppy, envelope.
    ["kkkkkkkkkk", "kyyyyyyyyk", "kykkkyyyyk", "kykwwkkkyk", "kykwwwwkyk", "kykwwwwkyk", "kykwwwwkyk", "kykkkkkkyk", "kyyyyyyyyk", "kkkkkkkkkk"],
    ["kkkkkkkkkk", "kuuuuuuuuk", "kukkkkkkuk", "kukwwkwkuk", "kukkkkkkuk", "kukwwwwkuk", "kukwwwwkuk", "kukkkkkkuk", "kuuuuuuuuk", "kkkkkkkkkk"],
    ["kkkkkkkkkk", "kcccccccck", "kcccccccck", "kckkkkkkck", "kckkwwkkck", "kckwkkwkck", "kckwwwwkck", "kckkkkkkck", "kcccccccck", "kkkkkkkkkk"],
    // Block Lobbers: grass block, stone block, bomb.
    ["kkkkkkkkkk", "kggggggggk", "kgngggnggk", "knnnnnnnnk", "knnmnnnnnk", "knnnnnmnnk", "knmnnnnnnk", "knnnnmnnnk", "knnnnnnnnk", "kkkkkkkkkk"],
    ["kkkkkkkkkk", "ksssssstsk", "kstssssssk", "kssssstssk", "kssssssssk", "ktsssssstk", "kssstssssk", "kssssssstk", "kstssssssk", "kkkkkkkkkk"],
    [".......oy.", "......k...", "...kkkk...", "..kkkkkk..", ".kkwkkkkk.", ".kwkkkkkk.", ".kkkkkkkk.", ".kkkkkkkk.", "..kkkkkk..", "...kkkk..."],
    // Subscription Snake: subscription segments and a paycheque.
    ["kkkkkkkkkk", "kppppppppk", "kpkppkppkk", "kpkkpkkpkk", "kpwkwwkwpk", "kpwwwwwwpk", "kpwwwwwwpk", "kpkkkkkkpk", "kppppppppk", "kkkkkkkkkk"],
    ["kkkkkkkkkk", "kllllllllk", "klllkkkllk", "kllkwwwklk", "klkwwwwklk", "klkwwwwklk", "kllkkkkllk", "kllllllllk", "kllllllllk", "kkkkkkkkkk"],
    ["kkkkkkkkkk", "keeeeeeeek", "keeekeeeek", "keekkkkeek", "keeekeeeek", "keeekkkeek", "keeeeekeek", "keekkkkeek", "keeekeeeek", "kkkkkkkkkk"],
  ];
  var SNAKE_COLS = ["y", "u", "c", "p", "l"];

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, dpr = 1, S = 3, cell = 30;
  var pieces = [], snake = null, cache = {}, quiet = null;
  var running = false, visible = true, last = 0, stepT = 0;

  function sprite(i) {
    var key = i + "@" + S * dpr;
    if (cache[key]) return cache[key];
    var g = SPRITES[i], s = S * dpr;
    var c = document.createElement("canvas");
    c.width = c.height = 10 * s;
    var x = c.getContext("2d");
    for (var r = 0; r < 10; r++) for (var q = 0; q < 10; q++) {
      var col = PAL[g[r][q]];
      if (col) { x.fillStyle = col; x.fillRect(q * s, r * s, s, s); }
    }
    return (cache[key] = c);
  }

  function rand(a, b) { return a + Math.random() * (b - a); }

  function setup() {
    var r = hero.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    dpr = Math.min(2, Math.max(1, Math.round(window.devicePixelRatio || 1)));
    S = W < 700 ? 2 : 3;
    cell = 10 * S;
    // Pieces fade out over the text so it stays easy to read.
    var tx = hero.querySelector(".hero-text");
    if (tx) {
      var q = tx.getBoundingClientRect();
      quiet = { l: q.left - r.left, t: q.top - r.top, r: q.right - r.left, b: q.bottom - r.top };
    }
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    var n = Math.min(36, Math.max(10, Math.round((W * H) / 26000)));
    pieces = [];
    for (var i = 0; i < n; i++) {
      pieces.push({
        i: i % SPRITES.length,
        x: rand(0, W), y: rand(0, H),
        vy: rand(6, 16), sway: rand(4, 14), ph: rand(0, 6.28), sp: rand(0.2, 0.5),
        big: Math.random() < 0.25 ? 2 : 1,
      });
    }
    var cols = Math.floor(W / cell), rows = Math.floor(H / cell);
    var hx = Math.floor(cols * 0.2), hy = Math.floor(rows * 0.75), body = [];
    for (var k = 0; k < 6; k++) body.push({ x: hx - k, y: hy });
    snake = { body: body, dir: { x: 1, y: 0 }, cols: Math.max(4, cols), rows: Math.max(4, rows) };
  }

  function stepSnake() {
    var s = snake, d = s.dir;
    if (Math.random() < 0.18) {
      var turns = d.x ? [{ x: 0, y: 1 }, { x: 0, y: -1 }] : [{ x: 1, y: 0 }, { x: -1, y: 0 }];
      d = s.dir = turns[Math.random() < 0.5 ? 0 : 1];
    }
    var h = s.body[0];
    s.body.unshift({ x: (h.x + d.x + s.cols) % s.cols, y: (h.y + d.y + s.rows) % s.rows });
    s.body.pop();
  }

  // 1 well away from the text, down to 0.25 over it (a 60px fade at the edges).
  function fade(cx, cy) {
    if (!quiet) return 1;
    var dx = Math.max(quiet.l - cx, 0, cx - quiet.r), dy = Math.max(quiet.t - cy, 0, cy - quiet.b);
    return 0.25 + 0.75 * Math.min(1, Math.sqrt(dx * dx + dy * dy) / 60);
  }

  function draw(t) {
    var x = ctx;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, canvas.width, canvas.height);
    x.imageSmoothingEnabled = false;
    for (var i = 0; i < pieces.length; i++) {
      var p = pieces[i], img = sprite(p.i), size = img.width * p.big;
      var fx = p.x + Math.sin(t * p.sp + p.ph) * p.sway;
      x.globalAlpha = 0.2 * fade(fx + size / dpr / 2, p.y + size / dpr / 2);
      x.drawImage(img, Math.round(fx * dpr), Math.round(p.y * dpr), size, size);
    }
    // The snake.
    var c = cell * dpr, o = Math.round(c * 0.1), bd = snake.body;
    for (var k = bd.length - 1; k >= 0; k--) {
      var b = bd[k], bx = b.x * c, by = b.y * c;
      x.globalAlpha = 0.3 * fade((b.x + 0.5) * cell, (b.y + 0.5) * cell);
      x.fillStyle = "#000";
      x.fillRect(bx + o, by + o, c - 2 * o, c - 2 * o);
      x.fillStyle = k === 0 ? PAL.e : PAL[SNAKE_COLS[(k - 1) % SNAKE_COLS.length]];
      x.fillRect(bx + 2 * o, by + 2 * o, c - 4 * o, c - 4 * o);
    }
    var h = bd[0], d = snake.dir, e = Math.max(2, Math.round(c / 7));
    var cx = h.x * c + c / 2 + d.x * c * 0.15, cy = h.y * c + c / 2 + d.y * c * 0.15;
    x.fillStyle = PAL.d;
    x.fillRect(Math.round(cx - d.y * c * 0.18 - e / 2), Math.round(cy + d.x * c * 0.18 - e / 2), e, e);
    x.fillRect(Math.round(cx + d.y * c * 0.18 - e / 2), Math.round(cy - d.x * c * 0.18 - e / 2), e, e);
    x.globalAlpha = 1;
  }

  function frame(now) {
    if (!running) return;
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    for (var i = 0; i < pieces.length; i++) {
      var p = pieces[i];
      p.y -= p.vy * dt;
      if (p.y < -cell * 2) { p.y = H + rand(0, 40); p.x = rand(0, W); }
    }
    stepT += dt;
    if (stepT > 0.32) { stepT = 0; stepSnake(); }
    draw(now / 1000);
    requestAnimationFrame(frame);
  }

  function update() {
    var should = visible && !document.hidden && !reduce;
    if (should && !running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    } else if (!should) running = false;
  }

  setup();
  draw(0);
  // The web font changes the text's size, so measure again once it's in.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setup(); draw(0); });
  if (reduce) return;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; update(); }).observe(hero);
  }
  document.addEventListener("visibilitychange", update);
  var rt;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () { setup(); draw(performance.now() / 1000); }, 150);
  });
  update();
})();
