"""List each game's copy of the shared helpers and whether it matches the master in site/brand/.

Games copy brand/input.js, brand/save.js and brand/share.js into their own folders (never loading them from /brand/ at
run time), so a copy can fall behind. Run from the site folder:

    python tools/check_copies.py
"""
import pathlib
import re

SITE = pathlib.Path(__file__).resolve().parent.parent
STUDIO = SITE.parent
HELPERS = ["input.js", "save.js", "share.js"]
SKIP = {".git", "node_modules", "old", "prototype", "mockups"}


def version(text):
    m = re.search(r"version (\d+)", text[:400])
    return int(m.group(1)) if m else None


def main():
    for name in HELPERS:
        master = SITE / "brand" / name
        if not master.exists():
            continue
        mtext = master.read_text(encoding="utf-8")
        print(f"{name}: master version {version(mtext)}")
        found = False
        for game in sorted(p for p in STUDIO.iterdir() if p.is_dir() and p != SITE and not p.name.startswith(".")):
            for copy in game.rglob(name):
                if SKIP & set(copy.relative_to(game).parts):
                    continue
                found = True
                text = copy.read_text(encoding="utf-8")
                state = "same as master" if text == mtext else f"version {version(text)}, differs from master"
                print(f"  {copy.relative_to(STUDIO)}: {state}")
        if not found:
            print("  no game has a copy yet")


if __name__ == "__main__":
    main()
