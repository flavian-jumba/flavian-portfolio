# Jumba Flavian — Portfolio

The personal portfolio of **Jumba Flavian**, a self-taught full stack developer in Nairobi, Kenya.
It shows the projects I've built, the story behind my skills, and live activity from my GitHub.

Built with **React + Vite** — no backend.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

```bash
npm run build   # production build in dist/
npm run lint
```

## Editing content

Almost everything on the site — text, projects, experience, badges — lives in one file:
[`src/data/content.js`](src/data/content.js). Search it for `TODO` to find values still to fill in.

| What | Where |
| --- | --- |
| Projects, covers and screenshots | `projects` in `content.js`, images in `public/images/projects/` |
| Certificate / school badges | `badges` in `content.js`, logos in `public/images/badges/` |
| Photo | `public/images/flavian.jpg` |
| Brand colour | `--accent` at the top of `src/index.css` |

## How the GitHub section works

`src/lib/github.js` fetches my profile, repos and latest commits from the public GitHub API in the
visitor's browser, plus the contribution calendar from
[github-contributions-api](https://github-contributions-api.jogruber.de). Results are cached in
`localStorage` for 10 minutes so visitors stay well under GitHub's unauthenticated rate limit.

## Deploying

It's a static single-page app. `vercel.json` (Vercel) and `public/_redirects` (Netlify) send every
path to `index.html` so links like `/projects/stravifx` work when opened directly.

## Credits

Certificate and school logos belong to their organisations and are shown only to indicate
credentials I hold. App screenshots come from the projects' own Google Play listings and websites.
