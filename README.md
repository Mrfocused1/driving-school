# Clearway Driving School

A modern, animated marketing site for a fictional London driving school — static HTML/CSS/JS, no build step.

## Stack
- **GSAP 3.13** (ScrollTrigger, DrawSVG, SplitText, InertiaPlugin) — scroll-drawn road line, sticky char-by-char headline, squiggle-underline hover, momentum icon hover, count-up stats
- **Lenis** smooth scroll · **Barba.js** SPA page transitions (curtain) · **Matter.js** falling/draggable road-signs physics
- Themeable inline SVG logo, framed-photo cards, road-styled mobile menu
- Responsive, `prefers-reduced-motion` aware, LocalBusiness JSON-LD + Open Graph

## Run locally
```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Pages
Home · About · Courses (+ 4 course detail pages) · Contact
