# Srijan Gajurel — portfolio

Plain HTML, CSS and JavaScript. No build step, no framework, no npm install.

```
index.html
assets/css/styles.css
assets/js/main.js          interactions
assets/js/orbit.js         orbit hero: globe + revolving labels
assets/js/globe-data.js    1509 land points (Natural Earth, generated)
assets/img/tech/           official technology logos (SVG, 17 KB total)
assets/img/projects/       project screenshots  <- you add these
assets/img/srijan.webp     profile photo (About panel)
Srijan_Gajurel_cv.pdf      linked from "Download CV"
```

## Run it

```bash
npx serve -l 5173 .     # http://localhost:5173
```


---

## Images

Added from the photos you sent:

| Path | Source | Size |
|---|---|---|
| `assets/img/srijan.webp` | your conference photo, face-centred crop (About panel) | 24 KB |
| `assets/img/projects/blood-axis.webp` | your Blood Bank Nepal screenshot | 39 KB |
| `assets/img/projects/ai-career-guidance.webp` | your Hugging Face Space screenshot | 29 KB |


## Accessibility

`prefers-reduced-motion` is honoured — particles, grain, cursor glow, marquee and
all entrance animations switch off and content renders immediately. Every image
has descriptive alt text. Worth preserving if you edit.
