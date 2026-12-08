# Signal Feed

**Signal Feed** is a lightweight, dependency-free static web application for human-curated, AI-triaged insights on Design Systems, Accessibility, and Agentic Information Architecture.

Built with vanilla HTML, CSS custom properties, and native ES Modules, it requires no build step and deploys directly to **GitHub Pages**.

---

## Project Structure

```text
.
├── .gitignore
├── README.md
├── index.html                   # Main entry point
├── assets/
│   ├── css/
│   │   ├── tokens.css           # Design tokens (colors, spacing, radii, dark mode)
│   │   └── main.css             # Layout, accessibility utilities, and component styles
│   └── js/
│       └── app.js               # State management, filtering, and DOM rendering
└── data/
    ├── articles.json            # Curated content database (schema v1.0)
    └── schema.template.json     # Copy-paste entry template for new Pull Requests
```

---

## Local Development

Because the app uses ES Modules (`<script type="module">`) and `fetch()` to read `./data/articles.json`, opening `index.html` directly via `file://` will be blocked by browser CORS policies. Serve the repository using any zero-install local static server:

### Option 1: Node.js (`npx`, no install required)

```bash
npx serve .
```

### Option 2: Python (built-in on macOS/Linux)

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

### Option 3: Editor Extension

Use an extension such as **Live Server** in VS Code to serve the workspace root.

---

## Deploying to GitHub Pages

All asset and data paths are relative (`./assets/...`, `./data/...`), so the app works at both root domains and repository subpaths:

1. Push the repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.

---

## How to Add a New Entry via Pull Request

Team members contribute new curated items by appending an entry to the `entries` array in `data/articles.json` via a Pull Request.

### 1. Sync `main` and create a new branch

```bash
git checkout main
git pull origin main
git checkout -b add/<short-article-slug>
```

### 2. Copy the entry template

Open `data/schema.template.json` and copy the object structure (omitting the `_comment` key):

```json
{
  "id": "art-2026-003",
  "url": "https://example.com/article-url",
  "title": "Concise, descriptive title of the article",
  "author": {
    "name": "Author Full Name",
    "handle": "@author_handle",
    "platform": "Blog",
    "is_featured_author": false
  },
  "dates": {
    "published": "2026-12-08",
    "curated": "2026-12-08"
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
2. Update the top-level `last_updated` ISO-8601 timestamp.
3. Fill in each section:

| Section / Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Unique sequential ID (e.g. `art-2026-003`). |
| `url` | `string` | Full canonical `https://` URL to the resource. |
| `title` | `string` | Clear, concise title of the article. |
| `author` | `object` | `name`, `handle`, `platform`, and `is_featured_author` (`boolean`). |
| `dates` | `object` | `published` and `curated` dates in `YYYY-MM-DD` format. |
| `taxonomy` | `object` | `primary_topic`, `tags` (`string[]`), `content_type`, and `estimated_read_mins` (`number`). |
| `triage` | `object` | `signal_score` (`1`–`5`), `must_read` (`boolean`), `shelf_life`, and `verdict_one_liner`. |
| `ai_synthesis` | `object` | `summary`, `key_extracts` (`string[]`), and `why_it_matters`. |
| `curation_meta` | `object` | `curated_by` and optional `curator_note`. |

### 4. Validate JSON and preview locally

Verify that `data/articles.json` is valid JSON (no trailing commas or syntax errors):

```bash
node -e 'JSON.parse(require("fs").readFileSync("data/articles.json", "utf8")); console.log("Valid JSON");'
```

Start a local server (e.g. `npx serve .` or VS Code Live Server) and verify your entry renders cleanly, filters by topic, and expands in Deep Dive Mode.

### 5. Commit, push, and open a Pull Request

```bash
git add data/articles.json
git commit -m "content: add <short title>"
git push -u origin add/<short-article-slug>
```

Open a Pull Request against `main` on GitHub and confirm:

- [ ] `data/articles.json` passes JSON validation and `last_updated` is updated.
- [ ] The `id` is unique and the URL is not a duplicate.
- [ ] The entry renders properly in the local preview (including Deep Dive Mode and topic filtering).
