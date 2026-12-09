# Signal Feed

**Signal Feed** is a static web application for human-curated, AI-triaged insights on Design Systems, Accessibility, and Agentic Information Architecture.

Built with **Vite**, **React**, **TypeScript**, **Tailwind CSS v4**, and **shadcn/ui (Zinc)**, and deployed automatically to **GitHub Pages** via GitHub Actions.

---

## Project Structure

```text
.
├── .github/workflows/
│   └── deploy.yml               # GitHub Actions workflow to build & deploy to GitHub Pages
├── .gitignore
├── README.md
├── components.json              # shadcn/ui CLI configuration (Radix + Zinc)
├── index.html                   # Vite entry HTML
├── package.json
├── vite.config.ts
├── data/
│   ├── articles.json            # Curated content database (schema v1.0)
│   └── schema.template.json     # Copy-paste entry template for new Pull Requests
└── src/
    ├── index.css                # Tailwind CSS v4 + shadcn/ui Zinc OKLCH theme tokens
    ├── main.tsx                 # React entry point
    ├── App.tsx                  # Header, Deep Dive & Theme controls, state & filtering
    ├── types/
    │   └── article.ts           # TypeScript interfaces for articles.json
    ├── lib/
    │   └── utils.ts             # cn() class merging helper
    └── components/
        ├── ArticleCard.tsx      # Curated article card built on shadcn Card & Collapsible
        ├── FeedControls.tsx     # Search input & accessible topic filter pills
        └── ui/                  # Official shadcn/ui primitives (Button, Card, Badge, etc.)
```

---

## Local Development

```bash
npm install
npm run dev
```

Open the local Vite URL (default [http://localhost:5173](http://localhost:5173)).

### Adding More shadcn/ui Components

```bash
npx shadcn@latest add <component-name>
```

For example: `npx shadcn@latest add dialog tabs tooltip`.

### Production Build Check

```bash
npm run build
npm run preview
```

---

## Deploying to GitHub Pages

This repository includes `.github/workflows/deploy.yml`, which builds the Vite bundle and deploys `dist/` whenever changes are pushed or merged to `main`.

To enable it in your GitHub repository:

1. Go to **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions** (instead of *Deploy from a branch*).
3. Merge this branch into `main`—GitHub Actions will automatically build and publish to `https://donvicio.github.io/signal-feed/`.

---

## How to Add a New Entry via Pull Request

Team members contribute new curated items by adding an entry to the `entries` array in `data/articles.json` via a Pull Request.

### 1. Sync `main` and create a new branch

```bash
git switch main
git pull origin main
git switch -c content/add-<short-article-slug>
```

### 2. Copy the entry template

Open `data/schema.template.json` and copy the object structure (omitting the `_comment` key):

```json
{
  "id": "art-2026-004",
  "url": "https://example.com/article-url",
  "title": "Concise, descriptive title of the article",
  "author": {
    "name": "Author Full Name",
    "handle": "@author_handle",
    "platform": "Blog",
    "is_featured_author": false
  },
  "dates": {
    "published": "2026-12-09",
    "curated": "2026-12-09"
  },
  "taxonomy": {
    "primary_topic": "Agentic Design",
    "tags": ["Design Systems", "IA"],
    "content_type": "Article",
    "estimated_read_mins": 5
  },
  "triage": {
    "signal_score": 4,
    "must_read": false,
    "shelf_life": "Evergreen",
    "verdict_one_liner": "One-sentence verdict explaining the core value of this piece."
  },
  "ai_synthesis": {
    "summary": "2-3 sentence synthesis of the core argument and approach.",
    "key_extracts": [
      "Memorable quote or key takeaway from the source."
    ],
    "why_it_matters": "Why this matters for our team and practice."
  },
  "curation_meta": {
    "curated_by": "Your Name",
    "curator_note": "Optional personal note or reading pointer for teammates."
  }
}
```

### 3. Add your entry to `data/articles.json`

1. Paste the object at the **top** of the `entries` array in `data/articles.json` (newest first).
2. Pick a **single** value for `platform`, `primary_topic`, `content_type`, and `shelf_life`.
3. Update the top-level `last_updated` ISO-8601 timestamp.

### 4. Validate JSON & build locally

```bash
node -e 'JSON.parse(require("fs").readFileSync("data/articles.json", "utf8")); console.log("Valid JSON");'
npm run build
```

### 5. Commit, push, and open a Pull Request

```bash
git add data/articles.json
git commit -m "content: add <short title>"
git push -u origin content/add-<short-article-slug>
```

Open a Pull Request targeting `main` and confirm:

- [ ] `data/articles.json` is valid JSON and `last_updated` is updated.
- [ ] The `id` is unique and the URL is not a duplicate.
- [ ] `primary_topic`, `platform`, `content_type`, and `shelf_life` each use a single value.
- [ ] `npm run build` succeeds and the card renders cleanly in `npm run dev`.
