/* The tip jar's one setting: the Stripe Payment Link. It is public, so it is fine in this repo.
 * Live links look like https://buy.stripe.com/abc123; test links have "test_" after the slash.
 * Everything marked data-tip stays hidden until the link works for the site it is on:
 * empty = hidden everywhere, test link = shows on localhost only, live link = shows everywhere.
 */
(function () {
  "use strict";
  var TIP_LINK = "https://buy.stripe.com/test_7sY8wQ3Dk6OP226bMYfrW00";

  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var valid = /^https:\/\/buy\.stripe\.com\/\w+$/.test(TIP_LINK);
  var test = TIP_LINK.indexOf("/test_") !== -1;
  var open = valid && (!test || local);

  document.querySelectorAll("[data-tip]").forEach(function (el) {
    el.hidden = (el.dataset.tip === "closed") === open;
  });
  document.querySelectorAll("a[data-tip-link]").forEach(function (a) {
    if (open) a.href = TIP_LINK;
  });
})();
