# Under the Starlight Tree — 3D Cozy Winter Cabin

A full-screen interactive **Three.js 3D Winter Cabin** experience featuring procedural timber/fabric/stone textures, real-time dynamic fireplace shadows, snowfall outside a frosty recessed cabin window, a plush 3D cabin couch, a multi-bough 3D decorated Christmas tree, **12 unwrappable 3D gifts underneath the tree** (each revealing a sculpted 3D keepsake object), and a continuous polyphonic **Jingle Bells** background tune.

## Project Structure

- `index.html` — Full-viewport WebGL canvas, Three.js import map, floating HUD, and gift reveal bar
- `css/styles.css` — Edge-to-edge full-screen layout and floating glass HUD styling
- `js/vendor/` — Local Three.js (`three.module.min.js`), `OrbitControls.js`, and `RoundedBoxGeometry.js`
- `js/three/textures.js` — Procedural PBR `CanvasTexture` generators (cedar logs, oak floorboards, bouclé sofa weave, tartan plaid, braided rug, river stone, festive wrapping papers, glow sprites)
- `js/three/cabinBuilder.js` — Enclosing 3D timber cabin, recessed window with outdoor snowy landscape & 3D snowfall, plush couch with throw pillows & cocoa side table, and crackling river-stone fireplace
- `js/three/treeBuilder.js` — 11-tier multi-bough 3D Christmas tree with velvet skirt, gold bead garlands, twinkling lights, 3D ornaments, and Bethlehem Star topper
- `js/three/giftsBuilder.js` — 12 interactive 3D wrapped gift boxes under the tree (with animated opening lids & 3D particle bursts) and all 12 sculpted 3D gift objects
- `js/three/charactersBuilder.js` — Cute 3D couple on the couch under a shared warm blanket sipping hot cocoa with a lap cat, 6 additional cats scattered around the cabin, and a sleeping golden retriever on a quilted mat beside the hearth
- `js/data/gifts.js` — Metadata, gift types, wrapping styles, and dedications for all 12 presents
- `js/utils/jingleBellsBgm.js` — Continuous looping polyphonic Web Audio "Jingle Bells" Verse + Chorus synthesizer & unwrap chimes
- `js/main.js` — Three.js renderer/camera/controls, raycasting, 3D gift inspection camera glide, and `localStorage` tracking

## Local Preview

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Then visit `http://127.0.0.1:4173/`.
