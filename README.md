# rniro.github.io

Personal portfolio for **rniro** — infrastructure, networks, Minecraft, and AI agents.
Live site: https://rniro.github.io/

Static HTML and CSS with a small vanilla JS file for scroll progress, nav state and reveal animations. No build step.

Fonts are self-hosted: Latin uses Monocraft (SIL OFL 1.1, `assets/fonts/OFL.txt`), Japanese display uses a DotGothic16 subset (SIL OFL 1.1, `assets/fonts/OFL-DotGothic16.txt`), and body text uses system Japanese fonts.

## Structure

- `index.html` / `styles.css` — main page
- `loilonote-plus/` — LoiloNote+AI Analyzer share page
- `assets/main.js` — scroll progress, nav scrollspy, reveal animations (disabled under `prefers-reduced-motion`)
- `404.html` — not-found page
- `sitemap.xml` / `robots.txt`
- `LICENSE` — MIT (fonts keep their own OFL licenses)

## Local preview

```sh
python3 -m http.server 8899
# open http://localhost:8899
```

## Deploy

Push to `main`. GitHub Pages builds automatically from the repository root.
