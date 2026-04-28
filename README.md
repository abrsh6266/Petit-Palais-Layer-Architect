# Petit Palais: The Interactive Mille-Feuille Layer Architect

Petit Palais Layer Architect is a production-ready luxury frontend experience for composing custom mille-feuille desserts in real time. Guests can stack premium pastry and cream layers, reorder them, inspect live nutrition and height metrics, export a recipe code, and save their creation locally.

## Features

- Interactive visual stack renderer with 10 unique textured layer styles
- Real-time layer count, height, calories, and balance calculations
- Reordering and deletion controls with motion-driven feedback
- Layer limits enforced between 3 and 10 tiers
- Shareable recipe code generation and clipboard copy
- Preset signatures and a random chef suggestion generator
- Dark mode toggle and optional sound cues
- Undo support, localStorage persistence, JSON download, and print recipe card
- Mobile bottom-drawer control experience for narrow screens

## Screenshots

- `docs/screenshot-desktop.png` placeholder
- `docs/screenshot-mobile.png` placeholder

## How To Run

Because this project is built with plain HTML, CSS, and ES modules, you can open it directly in a modern browser.

1. Open [index.html](./index.html)
2. Start designing your mille-feuille

If you prefer a local server, any static server works. Example with Node:

```bash
npx serve .
```

## Deployment Guide

This app can be deployed to any static hosting platform:

- GitHub Pages
- Netlify
- Vercel static deployment
- Cloudflare Pages

Deploy the repository root as a static site with no build step required.

## Folder Structure

```text
Petit-Palais-Layer-Architect/
|-- index.html
|-- styles.css
|-- app.js
|-- data.js
|-- utils.js
`-- README.md
```

## Technical Notes

- `data.js` stores the layer catalog, presets, and naming fragments
- `utils.js` contains reusable helpers for encoding, totals, toast UI, download, and persistence-friendly ids
- `app.js` manages state, rendering, motion, export, sound, theme, and mobile drawer behavior
- `styles.css` holds the design system, premium textures, responsive layout, and print styles

## Future Improvements

- Drag and drop sorting in addition to button-based reordering
- Multi-dessert comparison mode
- Ingredient allergen and dietary filters
- Recipe import from encoded share links
- Optional audio theme packs and richer haptic feedback on mobile
