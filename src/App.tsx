import { useEffect, useMemo, useState } from "react";
import { Moon, Radio, Sun } from "lucide-react";
import articlesJson from "../data/articles.json";
import { ArticleCard } from "@/components/ArticleCard";
import { FeedControls } from "@/components/FeedControls";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { ArticlesDatabase } from "@/types/article";

const SAVED_STORAGE_KEY = "signal_saved_ids";
const THEME_STORAGE_KEY = "signal_theme";

const database = articlesJson as ArticlesDatabase;

function getInitialSavedIds(): Set<string> {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function getInitialDarkMode(): boolean {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "dark") return true;
    if (stored === "light") return false;
  } catch {
    // Ignore storage read failures
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

export default function App() {
  const entries = database.entries;

  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [deepDiveMode, setDeepDiveMode] = useState<boolean>(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(getInitialSavedIds);
  const [isDark, setIsDark] = useState<boolean>(getInitialDarkMode);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
    } catch {
      // Ignore storage write failures
    }
  }, [isDark]);

  const topics = useMemo(() => {
    const unique = new Set<string>();
    for (const entry of entries) {
      if (entry.taxonomy.primary_topic) {
        unique.add(entry.taxonomy.primary_topic);
      }
    }
    return Array.from(unique);
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return entries.filter((entry) => {
      if (activeFilter === "must-read" && !entry.triage.must_read) return false;
      if (activeFilter === "saved" && !savedIds.has(entry.id)) return false;
      if (
        !["all", "must-read", "saved"].includes(activeFilter) &&
        entry.taxonomy.primary_topic !== activeFilter
      ) {
        return false;
      }

      if (q) {
        const searchable = [
          entry.title,
          entry.author.name,
          entry.taxonomy.primary_topic,
          entry.triage.verdict_one_liner,
          entry.ai_synthesis.summary,
          ...entry.taxonomy.tags,
          ...entry.ai_synthesis.key_extracts,
        ]
          .join(" ")
          .toLowerCase();
        return searchable.includes(q);
      }

      return true;
    });
  }, [entries, activeFilter, savedIds, searchQuery]);

  function handleToggleSave(id: string) {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      try {
        localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // Ignore storage write failures
      }
      return next;
    });
  }

  function handleTagClick(tag: string) {
    setSearchQuery(tag);
    setActiveFilter("all");
  }

  function handleResetFilters() {
    setSearchQuery("");
    setActiveFilter("all");
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a
        href="#main-feed"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-md"
      >
        Skip to curated feed
      </a>

      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Radio className="size-4" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                Signal Feed
              </h1>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Human-curated, AI-triaged insights on Design Systems,
                Accessibility &amp; Agentic IA.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5">
              <Switch
                id="deep-dive-switch"
                checked={deepDiveMode}
                onCheckedChange={setDeepDiveMode}
              />
              <label
                htmlFor="deep-dive-switch"
                className="cursor-pointer text-xs font-medium select-none sm:text-sm"
              >
                Deep Dive
              </label>
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              onClick={() => setIsDark((prev) => !prev)}
            >
              {isDark ? (
                <Sun className="size-4" aria-hidden="true" />
              ) : (
                <Moon className="size-4" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
      </header>

      <main
        id="main-feed"
        className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8"
      >
        <FeedControls
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          topics={topics}
          savedCount={savedIds.size}
        />

        <p
          id="results-status"
          aria-live="polite"
          className="text-sm text-muted-foreground"
        >
          Showing {filteredEntries.length} of {entries.length} curated item
          {entries.length === 1 ? "" : "s"}.
        </p>

        <section aria-label="Curated articles" className="grid gap-4">
          {filteredEntries.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-muted/30 px-6 py-12 text-center">
              <p className="text-sm text-muted-foreground">
                No entries match your current filter. Try clearing your search
                or switching topics.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
              >
                Reset filters
              </Button>
            </div>
          ) : (
            filteredEntries.map((entry) => (
              <ArticleCard
                key={entry.id}
                entry={entry}
                isSaved={savedIds.has(entry.id)}
                deepDiveMode={deepDiveMode}
                onToggleSave={handleToggleSave}
                onTagClick={handleTagClick}
              />
            ))
          )}
        </section>
      </main>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          Signal Feed · Curated via Pull Requests to{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
            data/articles.json
          </code>
        </div>
      </footer>
    </div>
  );
}
