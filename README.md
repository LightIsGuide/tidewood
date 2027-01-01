# Tidewood

A 3D island game for phone and computer browsers. Chop trees, saw planks, build a seaside city district by district, and defend its roads from waves of crab raiders.

**Play: https://lightisguide.github.io/tidewood/**

- 30 levels, then endless goals
- 17 city districts to unlock, five islands to sail to
- Four kinds of towers: archer, boulder, frost and storm
- Villagers with jobs, fishing, pets, a travelling merchant and two bosses

## Play it on a computer

The game has no build step, but a browser only loads it from a web server:

```
npx http-server -p 8123 .
```

Then open http://localhost:8123.

Phone: drag to walk, pinch to zoom. Computer: WASD or arrow keys to walk, mouse wheel to zoom, E to use, B to build.

Progress is saved in the browser. Saving to an account only works in the version on claude.ai.

## Where things are

| File | What it holds |
| --- | --- |
| `index.html` | Page, styles and on-screen windows |
| `js/data.js` | Balancing: items, buildings, towers, levels, islands |
| `js/city.js` | Districts, streets, building places and raid roads |
| `js/game.js` | The game itself |
| `js/art.js` | Every 3D model, made in code |
| `js/terrain.js` | Island shape and sea |
| `js/sound.js` | Music and effects |

Uses [three.js](https://threejs.org) 0.180 (MIT licence, see `js/three-LICENSE.txt`). The font is loaded from Google Fonts.
