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

Use a server rather than opening the file directly — `hero3d.js` is an ES module,
and browsers block module loading over `file://`.

---

## Images

Added from the photos you sent:

| Path | Source | Size |
|---|---|---|
| `assets/img/srijan.webp` | your conference photo, face-centred crop (About panel) | 24 KB |
| `assets/img/projects/blood-axis.webp` | your Blood Bank Nepal screenshot | 39 KB |
| `assets/img/projects/ai-career-guidance.webp` | your Hugging Face Space screenshot | 29 KB |

### A note on the portrait

I cannot generate images — there is no image generation tool in this session. The
About panel uses your real conference photo. To replace it, drop any square image at
`assets/img/srijan.webp` and it appears automatically; no code change needed.

A generated face would also be the wrong call on a professional portfolio — a real
headshot, even a phone one against a plain wall, will serve you better.

**Still missing: `assets/img/projects/dropee.webp`** — you didn't send a Dropee
screenshot, so that card still shows the dashed slot. Grab one from
https://dropee-frontend.onrender.com/ and convert it:

```bash
python -c "from PIL import Image; im=Image.open('shot.png').convert('RGB'); im.thumbnail((1280,1280)); im.save('assets/img/projects/dropee.webp','WEBP',quality=82,method=6)"
```

Pillow is already installed (user site-packages). Target ~1280px wide — the cards
never render larger.

---

## Links wired in (all tested, 2026-12-20)

**Projects** — Blood Axis, Dropee and AI Career Guidance link to their live sites.
Blood Axis and Dropee also link to their repositories:

- https://github.com/cjffcnx/Blood-Axis-MERN
- https://github.com/cjffcnx/Dropee

Both verified public via the GitHub API. AI Career Guidance has no repo link
(none supplied).

**Organisations** — Kectil, NetMission Academy, APyIGF, APrIGF, APrIGF 2026,
Aspire Leaders, OMLAS, World Food Forum, Dlytica, Pathao, Nepal Engineering
College, Nepal Engineering Council.

**Certificate issuers** — Coursera, Oracle, Forage, ILMx, Dlytica. These link to
the *issuer*, not to proof of completion — see below.

Every external link opens in a new tab with `rel="noopener"`.

### Deliberately not linked

Nothing here was invented. These had no URL you supplied and none I could verify:

| Item | Why |
|---|---|
| DB Nexio, Nobel Learning PBC, ITIntern | No official URL supplied |
| NCEAC-HEC | Could not find a verifiable official site |
| Clouds Web Nepal | `cloudswebnepal.com` failed to connect — certificate links to LinkedIn instead |
| UN Online Volunteering | `onlinevolunteering.org` fails its TLS handshake — linked to the official UNV page `unv.org/become-online-volunteer` instead, which does respond |

### Certificate verification

All nine certificates link to their real credential URLs, each tested:

| # | Certificate | Status |
|---|---|---|
| 01 | Dlytica Academy scholarship | 200 |
| 02 | NCEAC–HEC Generative AI (ideagist) | 200 |
| 03 | Google AI Essentials (Coursera) | 200 |
| 04 | Oracle OCI AI Foundations (CertView) | 200 |
| 05 | Google Data Analytics (Coursera) | 200 |
| 06 | Technical Support Fundamentals (Coursera) | 200 |
| 07 | Deloitte Job Simulation (Forage) | 200 |
| 08 | ILMx Business Communication and AI | 200 |
| 09 | Full Stack Web Development | **sign-in gated** |

Issuer-homepage links were removed from these rows once the real credential links
landed — one unambiguous link per row is clearer than two that mean different things.

**On #09:** that is a LinkedIn media-viewer deep link into your own profile. It
returns HTTP 999 to anything that is not a signed-in browser, so a recruiter who is
logged out will hit a wall rather than your certificate. It is labelled
**"LinkedIn"** rather than "Verify", with a dashed border, so the button states what
it actually does.

To make it verify like the others, host the certificate yourself: drop the PDF at
`assets/certs/full-stack-clouds-web-nepal.pdf` and point that row's `href` at it.

Note #07 (Forage) serves an HTML wrapper that iframes the PDF — that is Forage's
own behaviour and it works correctly.

---

## Technology logos

Official brand SVGs from [Simple Icons](https://simpleicons.org/) (CC0), served
locally from `assets/img/tech/` — no third-party CDN at runtime. All 11 scanned
clean of scripts and embedded handlers before use.

SVG is kept rather than WebP here on purpose: these are vector marks, so they are
both smaller (17 KB for the whole set) and sharp at any zoom or pixel density.

GitHub and Express ship as near-black marks, so those two were re-fetched in the
page's light ink colour to stay visible on the dark background.

**Tableau, Groq and FAISS have no official icon in Simple Icons** — they render as
plain text chips. If you want their logos, download from the vendor's own media
kit and drop them in `assets/img/tech/`, then add the `<img>` to the chip.

---

## The orbit hero

A dot-matrix globe spins at the centre, with **Kathmandu marked by a pulsing gold
ring**. Around it, three rings at different inclinations rotate in real CSS 3D, and
four labels (AI/ML, Cybersecurity, Data Analytics, Internet Governance) revolve on
their own inclined orbits, scaling and fading with depth. Each label links to its
section.

Drag to spin the whole scene. Hovering pauses the labels so a moving one stays
clickable, and a drag never triggers the link underneath. The globe keeps turning
regardless.

### How the globe is built

The continents are real. `assets/js/globe-data.js` holds 1509 land points
generated from **Natural Earth `ne_110m_land`** (public domain): the polygons were
rasterised to an equirectangular mask, then sampled with a Fibonacci sphere so the
dots stay evenly spaced instead of bunching at the poles. 29% of sampled points are
land, which matches Earth. The file is 13 KB and has no runtime dependency.

Rendering is plain canvas 2D in `orbit.js` — ocean gradient, graticule, depth-shaded
land dots, limb shading, atmosphere glow. No WebGL, no library.

Want a laptop or another object instead? Say so — the centre is isolated in
`drawGlobe()` and the orbit around it is independent.

### Still want Spline?

Export → **Viewer / Code**, copy the `.splinecode` URL, then replace the whole
`.orbit` block in `index.html` with the two lines in the `SPLINE SLOT` comment.

---

## Effects

Hand-ported to vanilla JS from the [React Bits](https://reactbits.dev/) catalog —
no React, no dependencies: Split Text · Blur/Fade Content · Decrypted Text (the
rotating role line) · Count Up · Spotlight Card · Tilted Card · Star Border ·
Glow Cursor · Click Spark · Scroll Velocity marquee · Particles · Aurora ·
Pill Nav · Noise. The hero orbit is custom.

## LinkedIn

Your profile could not be read automatically — `linkedin.com/in/srijangajurel`
returns **HTTP 999**, LinkedIn's anti-bot block, with no page body at all. Nothing
was extracted from it. To pull anything in from there, either paste the sections
you want, or use LinkedIn → Settings → **Get a copy of your data**.

## Section navigation

A dot rail sits on the right edge: one dot per section, filled when you are in it,
with the section name on hover. Click a dot to jump. `Alt + Up/Down` steps through
sections from the keyboard — plain arrows are deliberately left alone, since
hijacking them breaks normal scrolling.

It hides below 1180px, where it would collide with the content.

### Why not true page-by-page snapping

Full-page snapping (fullPage.js style) only works when every section fits in one
viewport. Three here do not — leadership carries 14 cards, projects 4 large ones,
certifications 9 rows. Snapping those would either clip the content or trap the
reader in a nested scroll area. The rail gives the same "switch pages" feel while
leaving scrolling native, so long sections still read normally.

If you ever want a gentler version, CSS `scroll-snap-type: y proximity` on `html`
plus `scroll-snap-align: start` on `.section` makes the page settle to section tops
without trapping anything. It is not enabled.

## Accessibility

`prefers-reduced-motion` is honoured — particles, grain, cursor glow, marquee and
all entrance animations switch off and content renders immediately. Every image
has descriptive alt text. Worth preserving if you edit.
