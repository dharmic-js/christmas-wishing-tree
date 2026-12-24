# Under the Starlight Tree — 3D Cozy Winter Cabin

A full-screen interactive **Three.js 3D Winter Cabin** experience featuring procedural timber/fabric/stone textures, real-time dynamic fireplace shadows, snowfall outside a frosty recessed cabin window, a cuddling couple on the couch under a half-open over-the-back blanket sipping hot cocoa with a lap cat, 6 more cats across the cabin, a sleeping golden retriever, a multi-bough 3D decorated Christmas tree, **7 sequential unwrappable 3D gifts underneath the tree** (whichever gift you click opens Gifts 1–7 in order, with a Black Cat delivery sequence for the 7th gift), and a **3D vinyl record player beside the couch** with rising animated musical note symbols playing **"Always" by Daniel Caesar**.

## Project Structure

- `index.html` — Full-viewport WebGL canvas, Three.js import map, floating HUD, and gift reveal bar
- `css/styles.css` — Edge-to-edge full-screen layout and floating glass HUD styling
- `js/vendor/` — Local Three.js (`three.module.min.js`), `OrbitControls.js`, and `RoundedBoxGeometry.js`
- `js/three/textures.js` — Procedural PBR `CanvasTexture` generators (cedar logs, oak floorboards, bouclé sofa weave, tartan plaid, braided rug, river stone, festive wrapping papers, glow sprites)
- `js/three/cabinBuilder.js` — Enclosing 3D timber cabin, recessed window with outdoor snowy landscape & 3D snowfall, plush couch with throw pillows & cocoa side table, and crackling river-stone fireplace
- `js/three/treeBuilder.js` — 11-tier multi-bough 3D Christmas tree with velvet skirt, gold bead garlands, twinkling lights, 3D ornaments, and Bethlehem Star topper
- `js/three/giftsBuilder.js` — 7 interactive 3D wrapped gift boxes under the tree (with animated opening lids & 3D particle bursts) and 7 sculpted 3D keepsake symbols including the glossy Black Heart
- `js/three/vinylPlayerBuilder.js` — Walnut record console stand placed beside the couch, turntable platter spinning at 33⅓ RPM, articulated chrome tonearm, acrylic dust cover, and floating animated musical tune symbols (`♪`, `♫`, `♩`, `♬`)
- `js/three/charactersBuilder.js` — Cuddling 3D couple on the couch under a half-open over-the-back blanket sipping hot cocoa with a lap cat, Black Cat delivery & return choreography from the window, 5 more cabin cats, and a sleeping golden retriever on a quilted mat
- `js/data/gifts.js` — All 7 gift letters, symbolic items, and Gift 7 verbatim letter for Arathi Vinod
- `js/utils/alwaysVinylBgm.js` — Streams "Always" by Daniel Caesar via YouTube's official embed (`DanielCaesarVEVO`), with Apple Music official preview and offline WAV fallbacks plus unwrap sparkle chimes
- `js/main.js` — Three.js renderer/camera/controls, raycasting, sequential gift opening order, vinyl toggle, and 3D gift inspection camera glide

## Local Preview

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Then visit `http://127.0.0.1:4173/`.
