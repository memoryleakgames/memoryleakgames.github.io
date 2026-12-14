# memoryleakgames.com

Home page and shared brand kit for MemoryLeak Games, served by GitHub Pages at https://memoryleakgames.com/.

- `index.html`, `css/styles.css`: the home page
- `brand/`: logo, icons, `brand.css` and `arcade-bar.js` for every game (see https://memoryleakgames.com/brand/)
- `brand/input.js`: shared controls helper (keyboard, controllers, menus, settings), copied into each game;
  `brand/controllers.html` is its test page. `brand/share.js` (the "Share score" button) is copied the same way. `python tools/check_copies.py` lists out-of-date copies in games.

Run locally: `python -m http.server 8000`, then open http://localhost:8000.

## Game pictures

Cards use 1200x675 WebP files in `images/`. To convert a game's `home-card.png` (needs Python with Pillow):

    python -c "from PIL import Image; Image.open('../throwback-attack/images/home-card.png').convert('RGB').save('images/throwback-attack.webp', quality=82, method=6)"

When a new game launches: move the old spotlight game into a tile, put the new one in the spotlight, and change the hero's "New" button and add the game to `sitemap.xml`.

## Tip jar

`tip/` is the tip page and `tip/thanks/` is where Stripe sends people after paying. The only setting is `TIP_LINK`
at the top of `js/tip.js`: a Stripe Payment Link, which is public. Never put a Stripe key in this repo.

- Empty: the home page shows no tip links, and the tip page says the jar isn't open yet.
- Test link (`https://buy.stripe.com/test_...`): works on localhost only, so it can't go live by accident.
- Live link (`https://buy.stripe.com/...`): works everywhere. Test and live links are separate, so make a new one in live mode.

After setting the live link, add `https://memoryleakgames.com/tip/` to `sitemap.xml`. To close the jar, empty `TIP_LINK` again.
