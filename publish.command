#!/bin/zsh
# Creates github.com/wr-max52/little-500-sim (public), pushes the game, turns on GitHub Pages.
cd "$(dirname "$0")"
if ! command -v gh >/dev/null; then echo "GitHub CLI not installed. Run: brew install gh  then: gh auth login"; read "?Press Enter to close"; exit 1; fi
gh auth status >/dev/null 2>&1 || gh auth login
[ -d .git ] || git init -b main
git add index.html README.md
git commit -m "Little 500 sim: pace lap to first exchange, drafting, wind, Bill Armstrong Stadium" || true
if ! gh repo view wr-max52/little-500-sim >/dev/null 2>&1; then
  gh repo create wr-max52/little-500-sim --public --source=. --remote=origin --description "Little 500 bike race sim in the browser"
fi
git push -u origin main
gh api -X POST repos/wr-max52/little-500-sim/pages -f "source[branch]=main" -f "source[path]=/" >/dev/null 2>&1 && echo "GitHub Pages turned on." || echo "GitHub Pages was already on (or check Settings > Pages)."
echo ""
echo "Playable in about a minute at: https://wr-max52.github.io/little-500-sim/"
read "?Press Enter to close"
