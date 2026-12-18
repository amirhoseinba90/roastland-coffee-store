# Roastland Coffee Store

A modern, fully responsive single-page storefront for a specialty coffee roastery. Built with plain HTML, CSS and vanilla JavaScript, no build step and no dependencies.

**Live demo:** https://amirhoseinba90.github.io/roastland-coffee-store/

![Roastland homepage screenshot](docs/screenshot.webp)


## Preview

![Roastland Coffee Store](assets/images/hero.webp)

## Features

- **Six-product catalogue** with roast level, origin, tasting notes and price
- **Live search** across the catalogue, with a `/` keyboard shortcut to focus the field
- **Shopping cart** that persists between visits via `localStorage`, with quantity controls and a running total
- **Brew calculator** that scales coffee and water by cup count and brew ratio
- **Light and dark theme** with the choice remembered on the next visit
- **Scroll-driven UI**: progress bar, collapsing header, active nav link tracking, back-to-top button
- **Motion with restraint**: 3D card tilt with a cursor-following highlight, ripple buttons, magnetic hero buttons, shimmer on the accent word, animated hero background, and a marquee feature strip. Every animation is disabled under `prefers-reduced-motion`
- **Accessible by default**: semantic landmarks, visible focus states, ARIA labels on icon buttons, keyboard-operable controls

## Run locally

No tooling required. Any static server works:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

Opening `index.html` directly from the filesystem also works, though a local server is recommended so that relative asset paths and `localStorage` behave exactly as in production.

## Project structure

```
.
├── index.html          # Markup for the whole page
├── css/
│   └── style.css       # Design tokens, layout, components, animations
├── js/
│   ├── app.js          # Cart, search, theme, brew calculator, scroll effects
│   └── products.js     # Product data
├── assets/
│   └── images/         # Product and hero photography (WebP)
│       └── CREDITS.md  # Image sources and licences
└── README.md
```

## Customising

- **Products**: edit the array in `js/products.js`. Each entry takes an id, name, origin, roast, notes, price and image path.
- **Colours and type**: the design tokens live at the top of `css/style.css` as CSS custom properties. Changing the accent and surface values re-themes the whole page, including the dark variant.
- **Copy**: all text is in `index.html`, grouped by section.

## Browser support

Current versions of Chrome, Firefox, Safari and Edge. The layout uses CSS Grid and Flexbox with `clamp()` for fluid type; no polyfills are needed.

## Images

Photography in `assets/images/` is documented in `assets/images/CREDITS.md`, including source and licence for each file.

## Licence

Code is released under the MIT Licence. Images remain the property of their respective owners as noted in `CREDITS.md`.

---

## Credits

Made by **AmirHossein** — [amivo.ir](https://amivo.ir)
