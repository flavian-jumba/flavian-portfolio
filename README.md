# Jumba Flavian — Portfolio

The personal portfolio of **Jumba Flavian**, a self-taught full stack developer in Nairobi, Kenya.
It shows the projects I've built, the story behind my skills, and live activity from my GitHub.

Built with **React + Vite**, plus one small serverless function for the AI assistant.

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

## "Ask my AI" assistant

Visitors can ask questions about my work, or paste a job description and get an honest,
evidence-based fit report (gaps included). Answers stream in and link back to project pages.

How it's built:

- [`api/ask.js`](api/ask.js) — a Vercel serverless function. It holds the OpenRouter key, validates
  input, rate-limits each visitor (20 requests/hour), caps answer length and streams the reply.
- [`lib/askPrompt.js`](lib/askPrompt.js) — builds the system prompt from `src/data/content.js`, so the
  assistant only knows what's on the site and can't invent skills or jobs.
- [`src/sections/AskAI.jsx`](src/sections/AskAI.jsx) — the chat and job-fit UI; answers are rendered by a
  small markdown renderer that never injects raw HTML.

### Setup

1. Create a key at [openrouter.ai](https://openrouter.ai/keys) and **set a monthly credit limit on it**.
2. **Local:** copy `.env.example` to `.env.local` and fill in `OPENROUTER_API_KEY`. `npm run dev`
   runs the function inside the Vite dev server — no Vercel CLI needed.
3. **Vercel:** add `OPENROUTER_API_KEY` (and optionally `ALLOWED_ORIGINS` with your site URL) under
   Project → Settings → Environment Variables, then redeploy.

The default model is `anthropic/claude-haiku-5.5` (about $0.0005 per question); change it with
`OPENROUTER_MODEL`. Without a key the section still renders and shows "not configured yet".
The assistant needs Vercel — on Netlify or other static hosts the rest of the site works, but the
AI section won't.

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
