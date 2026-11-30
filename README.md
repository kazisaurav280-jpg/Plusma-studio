# Plasma Studio — website prototype

A clickable HTML/CSS/JS prototype of the Plasma Studio photography website, built from the
Figma file "Claude design" (desktop 1440px + mobile 390px frames). No build step, no
dependencies: plain files you can open in any browser.

## Viewing it

Double-click `index.html` to open it in your browser. Everything works straight from the
folder. (Fonts load from Google Fonts, so an internet connection makes the type look right.)

Optional local server (no Node or Python needed): run
`powershell -ExecutionPolicy Bypass -File .claude/serve.ps1` and open http://localhost:5600 if you pass
`-Port 5600` (the default is 5500). In Claude Code it's the "site" entry in `.claude/launch.json`.

## Pages

| Page | File | Notes |
| --- | --- | --- |
| Home | `index.html` | Rotating photo ring, flip card, service rows, works slider, pricing, testimonials |
| About | `about.html` | Story, process, team (grey → colour on hover) |
| Modeling Photography | `service-modeling.html` | Built from the Figma design |
| Product / Couples / Family / Event | `service-product.html`, `service-couples.html`, `service-family.html`, `service-event.html` | Same layout as Modeling, with placeholder copy and photos |
| Portfolio | `portfolio.html` | Masonry gallery, photo viewer, "Load more work" |
| Book a session | `book.html` | Working 4-step booking form with live summary |

Each service in the menus opens its own page; the footer's **Services** link goes to the
"What We Offer" list on the homepage (`index.html#services`). The Product, Couples, Family and
Event pages use **placeholder copy and photos** (several reused from elsewhere on the site),
to be replaced with final content. Couples already has its real hero and "What to expect"
photos (`couples-waterfront.webp`, `couples-meadow.webp`); Family and Event have their
real heroes (`family-beach.jpg`, `event-birthday.jpg`).

## Folders

```
index.html, about.html, service-modeling.html, portfolio.html, book.html
css/styles.css        all styles (one section per page, phone rules at the end of each)
js/main.js            all interactions (one commented section per feature)
assets/images/        photos used by the pages
assets/icons/         SVG icons
(Full-size originals of the compressed photos are kept outside the project, in
`../_originals-backup`, so they don't go up to GitHub.)
```

Screen sizes: phone layout at 767px and below, tablet adjustments up to 1199px, desktop above.

## Common edits

| To change… | Edit |
| --- | --- |
| Photos in the homepage ring | `PHOTOS` and `SEQUENCE` in `js/main.js` ("Hero photo ring") |
| "See Our Works" slider | the `work-card` links in `index.html`; extra works are the `work-extra` cards |
| Testimonials | `TESTIMONIALS` in `js/main.js` |
| Flip-card quote (About section on Home) | the `flip-back` block in `index.html` |
| Portfolio photos | `pf-card` figures in `portfolio.html`; `data-more` cards appear on "Load more work" and fold away again with "Show less" |
| Portfolio filter tabs | categories come from each card's `data-cat`; set `PF_FILTERING = false` in `js/main.js` to make the tabs highlight-only |
| Booking times / closed days | `SLOTS` and the Sunday rule in the "Booking form" section of `js/main.js` |
| Footer credit | the `footer-credit` line near the bottom of each HTML page |

## Things to know

- **Nothing is sent.** The booking form validates and shows a thank-you screen, but there is
  no backend yet; the "Load more work" button only reveals photos already in the page.
- **Placeholder content** written for the prototype: the second testimonial (Arjun Mehta,
  Northline Labs) and the titles/categories of the 18 "Load more work" photos.
- **Portfolio column balance:** the `data-h` / `data-hm` heights on the portfolio cards are
  tuned so all columns end level after "Load more work". If you add or remove cards, adjust
  those heights so the columns stay even.
- **Reduced motion:** visitors who turn on "reduce motion" in their system settings get
  calm, instant versions of every animation.
