# Under the Starlight Tree

A cozy winter wood cabin Christmas site featuring a frost-rimmed window with drifting night snowfall, a plush cabin couch, a crackling river-stone fireplace, a wonderfully decorated Christmas tree in the center, and **12 wrapped gifts underneath the tree** that each open into an illustrated keepsake gift.

## Project Structure

- `index.html` — Page shell, window snow backdrop, cabin SVG stage, and gift reveal modal
- `css/styles.css` — Cozy cabin walnut/hearth palette, fireplace flicker, gift unwrap animations, and modal styling
- `js/data/ornaments.js` — Coordinates and artwork definitions for the 20 decorative ornaments on the tree
- `js/data/gifts.js` — Coordinates, wrapping paper styles, revealed gift types, and messages for the 12 gifts under the tree
- `js/components/cabinRenderer.js` — Wood cabin walls, transparent snow window mask, couch, side table, stone fireplace, and interactive gifts
- `js/components/treeRenderer.js` — Layered SVG pine tiers, garlands, fairy lights, and decorative ornaments
- `js/components/giftArt.js` — Custom SVG artwork for wrapped gift boxes and all 12 revealed gift treasures
- `js/components/snowCanvas.js` — Twinkling stars and canvas snowfall framed outside the cabin window
- `js/components/giftModal.js` — Opening gift box modal reveal, sparkle bursts, and keyboard navigation
- `js/utils/audioChime.js` — Synthesized Web Audio celesta chimes
- `js/main.js` — App initialization, unwrapped gift tracking (`localStorage`), and ambient controls

## Local Preview

Serve over a local HTTP server:

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Then open `http://127.0.0.1:4173/`.
