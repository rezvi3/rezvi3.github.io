# rezvi3.github.io

Personal portfolio of **Rezvi Islam Khan**: Physics undergraduate, After Effects motion editor, creative developer and writer of the [Inkxaro](https://substack.com/@inkxaro) newsletter.

**Live:** https://rezvi3.github.io/

## Stack

The site is hand-built with HTML, modern CSS and vanilla JavaScript. It has no framework, no build step and no runtime dependencies.

- Dark and light themes that follow the OS setting, with a circular View Transitions reveal when you toggle.
- Wave-interference canvas background: a two-source superposition pattern, with one source following your cursor.
- Bento-grid layout, cards that light up under the pointer, scroll-reveal animations, active-section navigation and a scroll progress bar.
- A lazy-loaded video reel with custom controls (play/pause, mute, seek with mouse, touch or keyboard).
- Accessibility: skip link, visible focus states, ARIA labels and a full `prefers-reduced-motion` fallback.
- SEO: Open Graph and Twitter cards, JSON-LD `Person` schema, sitemap, robots.txt, web manifest and a custom 404 page.

## Structure

```
index.html        page markup
styles.css        all styles (design tokens at the top)
script.js         interactions
404.html          custom not-found page
assets/           optimised images, video, favicon, OG image
```

## Local preview

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Pushing to `main` deploys the site through GitHub Pages.
