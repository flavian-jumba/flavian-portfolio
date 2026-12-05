# Jumba Flavian — Portfolio

The personal portfolio of **Jumba Flavian**, a self-taught full stack developer in Nairobi, Kenya.
It shows the projects I've built, the story behind my skills, and live activity from my GitHub.

Built with **React + Vite** and hosted on **Firebase** (Hosting, Cloud Functions, Firestore). Content, the AI
assistant and visit analytics are managed from the Portfolio Admin app (`../flavian-portfolio-admin`).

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

Edit content from your phone with the **Portfolio Admin** app (`../flavian-portfolio-admin`). It saves to
Firestore, and [`src/lib/remoteContent.js`](src/lib/remoteContent.js) applies those edits over the defaults when a
visitor opens the site — no redeploy needed. Run `npm run seed` once to copy `content.js` into Firestore.

The defaults — text, projects, experience, badges — live in one file:
[`src/data/content.js`](src/data/content.js). Search it for `TODO` to find values still to fill in. The site falls
back to it for anything not in Firestore, or if Firestore can't be reached.

| What | Where |
| --- | --- |
| Projects, covers and screenshots | `projects` in `content.js`, images in `public/images/projects/` |
| Certificate / school badges | `badges` in `content.js`, logos in `public/images/badges/` |
| Photo | `public/images/flavian.jpg` |
| Brand colour | `--accent` at the top of `src/index.css` |

## "Ask my AI" assistant

Visitors can ask questions about my work, or paste a job description and get an honest,
evidence-based fit report (gaps included). Answers stream in and link back to project pages.

How it's built:

- [`functions/src/handlers/ask.js`](functions/src/handlers/ask.js) — the `askAi` Cloud Function. It holds the
  OpenRouter key (Secret Manager), validates input, rate-limits visitors, stops for the day at the budget set in
  the admin app, streams the reply and logs each conversation with its cost.
- [`functions/src/lib/askPrompt.js`](functions/src/lib/askPrompt.js) — builds the system prompt from the live
  content in Firestore (falling back to `src/data/content.js`), so the assistant only knows what's on the site.
- [`src/sections/AskAI.jsx`](src/sections/AskAI.jsx) — the chat and job-fit UI; answers are rendered by a
  small markdown renderer that never injects raw HTML.

Model, limits, budget, extra instructions and the welcome text are set in the admin app's **AI** tab.

### Setup

1. Create a key at [openrouter.ai](https://openrouter.ai/keys) and **set a monthly credit limit on it**.
2. **Production:** `firebase functions:secrets:set OPENROUTER_API_KEY`, then `firebase deploy --only functions`.
3. **Local:** copy `.env.example` to `.env.local` and fill in `OPENROUTER_API_KEY`. `npm run dev` runs the
   function handlers inside the Vite dev server.

## Visit tracking

[`src/lib/track.js`](src/lib/track.js) records page views, time on page, contact clicks and Ask-AI questions
(no cookies or IP addresses; Do Not Track respected) and posts them straight to the `trackVisitV1` Cloud
Function ([`functions/src/handlers/track.js`](functions/src/handlers/track.js)). It's a 1st-gen function on
purpose: Google adds the visitor's country and city to those requests (Hosting rewrites and 2nd-gen functions
don't). Open the site once with `?notrack=1` in your own browsers so your visits aren't counted.

## How the GitHub section works

`src/lib/github.js` fetches my profile, repos and latest commits from the public GitHub API in the
visitor's browser, plus the contribution calendar from
[github-contributions-api](https://github-contributions-api.jogruber.de). Results are cached in
`localStorage` for 10 minutes so visitors stay well under GitHub's unauthenticated rate limit.

## Deploying

```bash
firebase deploy                    # site + functions + rules
firebase deploy --only hosting     # just the site
```

`firebase.json` builds the site, copies `content.js` into the functions (the AI's fallback knowledge), sends
`/api/*` to the Cloud Functions and every other path to `index.html`, so links like `/projects/stravifx` work
when opened directly. The site is live at https://flavianportfolio.web.app; connect `jumbaflavian.com` in the
Firebase console → Hosting → Add custom domain.

## Credits

Certificate and school logos belong to their organisations and are shown only to indicate
credentials I hold. App screenshots come from the projects' own Google Play listings and websites.
