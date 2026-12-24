# Under the Starlight Tree

A Christmas wishing tree site featuring a richly decorated SVG tree at the center, drifting winter snowfall, twinkling fairy lights, and 20 interactive ornaments that each unwrap into a loving keepsake message.

## Project Structure

- `index.html` — Page shell, ambient controls, SVG stage, and keepsake modal markup
- `css/styles.css` — Winter midnight palette, typography, ornament animations, and card styling
- `js/data/ornaments.js` — Coordinates, styles, and loving messages for all 20 tree decorations
- `js/components/treeRenderer.js` — Layered SVG pine tiers, garlands, fairy lights, and ornament artwork
- `js/components/snowCanvas.js` — Twinkling background stars and canvas snowfall + golden embers
- `js/components/wishModal.js` — Sparkle burst effect and loving message card modal with keyboard navigation
- `js/utils/audioChime.js` — Synthesized Web Audio celesta chimes (no external audio files)
- `js/main.js` — App initialization, unwrapped progress tracking (`localStorage`), and toolbar controls

## Local Preview

Because the site uses ES modules (`<script type="module">`), serve it over a local HTTP server rather than opening `index.html` directly via `file://`:

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Then visit `http://127.0.0.1:4173/`.
