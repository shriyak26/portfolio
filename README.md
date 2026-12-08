# Portfolio

My personal portfolio site, written in plain HTML, CSS, and JavaScript. There is no build step.

- `index.html`: the content (intro, about, skills, projects, contact)
- `style.css`: the look, including dark mode and the phone layout (`@media (max-width: 600px)`)
- `script.js`: the dark-mode toggle, fade-in on scroll, and the interactive dot grid

## Run locally

Open `index.html` in a browser, or run `python -m http.server` and go to http://localhost:8000.

## Before submitting

Search for leftover placeholders. This should print nothing:

```
git grep -n TODO -- index.html
```

## Deploy

Import this repo on vercel.com (Add New → Project). It needs no settings. Every push to `main` redeploys the site.
