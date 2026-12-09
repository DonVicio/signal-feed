import { Bookmark, Search, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type SpecialFilter = "all" | "must-read" | "saved";

interface FeedControlsProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  topics: string[];
  savedCount: number;
}

export function FeedControls({
  searchQuery,
  onSearchChange,
  activeFilter,
  onFilterChange,
  topics,
  savedCount,
}: FeedControlsProps) {
  return (
    <section
      aria-label="Filter curated content"
      className="space-y-3"
    >
      <div className="relative">
        <label htmlFor="search-input" className="sr-only">
          Search titles, authors, tags, or takeaways
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          id="search-input"
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search topics, authors, tags, or quotes..."
          className="h-10 bg-background pl-9 pr-9"
        />
        {searchQuery && (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute top-1/2 right-2 -translate-y-1/2"
          >
            <X className="size-3.5" aria-hidden="true" />
          </Button>
        )}
      </div>

      <div
        role="group"
        aria-label="Filter by topic"
        className="flex flex-wrap items-center gap-1.5"
      >
        <Button
          type="button"
          size="sm"
          variant={activeFilter === "all" ? "default" : "outline"}
          aria-pressed={activeFilter === "all"}
          onClick={() => onFilterChange("all")}
          className="rounded-full"
        >
          All Topics
        </Button>

        <Button
          type="button"
          size="sm"
          variant={activeFilter === "must-read" ? "default" : "outline"}
          aria-pressed={activeFilter === "must-read"}
          onClick={() => onFilterChange("must-read")}
          className="rounded-full"
        >
          <Star className="size-3.5" aria-hidden="true" />
          Must-Reads
        </Button>

        <Button
          type="button"
          size="sm"
          variant={activeFilter === "saved" ? "default" : "outline"}
          aria-pressed={activeFilter === "saved"}
          onClick={() => onFilterChange("saved")}
          className="rounded-full"
        >
          <Bookmark className="size-3.5" aria-hidden="true" />
          Saved ({savedCount})
        </Button>

        {topics.map((topic) => (
          <Button
            key={topic}
            type="button"
            size="sm"
            variant={activeFilter === topic ? "default" : "outline"}
            aria-pressed={activeFilter === topic}
            onClick={() => onFilterChange(topic)}
            className="rounded-full"
          >
            {topic}
          </Button>
        ))}
      </div>
    </section>
  );
}
