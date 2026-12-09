import { useEffect, useState } from "react";
import {
  Bookmark,
  ChevronDown,
  Clock,
  ExternalLink,
  Quote,
  Sparkles,
  Star,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import type { ArticleEntry } from "@/types/article";

interface ArticleCardProps {
  entry: ArticleEntry;
  isSaved: boolean;
  deepDiveMode: boolean;
  onToggleSave: (id: string) => void;
  onTagClick: (tag: string) => void;
}

function getSafeHttpUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.href
      : null;
  } catch {
    return null;
  }
}

export function ArticleCard({
  entry,
  isSaved,
  deepDiveMode,
  onToggleSave,
  onTagClick,
}: ArticleCardProps) {
  const [isOpen, setIsOpen] = useState(deepDiveMode);

  useEffect(() => {
    setIsOpen(deepDiveMode);
  }, [deepDiveMode]);

  const safeUrl = getSafeHttpUrl(entry.url);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} asChild>
      <Card
        aria-labelledby={`title-${entry.id}`}
        className="transition-shadow hover:shadow-sm"
      >
        <CardHeader className="gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {entry.triage.must_read && (
              <Badge className="bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                <Star className="fill-current" aria-hidden="true" />
                Must-Read
              </Badge>
            )}
            <Badge variant="secondary">
              Signal {entry.triage.signal_score}/5
            </Badge>
            <Badge variant="outline">{entry.triage.shelf_life}</Badge>
            <Badge variant="outline" className="text-muted-foreground">
              <Clock aria-hidden="true" />
              {entry.taxonomy.content_type} · {entry.taxonomy.estimated_read_mins}m
            </Badge>
          </div>

          <CardAction>
            <Button
              type="button"
              variant={isSaved ? "default" : "outline"}
              size="sm"
              aria-pressed={isSaved}
              aria-label={`${isSaved ? "Remove from saved" : "Save"} ${entry.title}`}
              onClick={() => onToggleSave(entry.id)}
            >
              <Bookmark
                className={isSaved ? "fill-current" : undefined}
                aria-hidden="true"
              />
              {isSaved ? "Saved" : "Save"}
            </Button>
          </CardAction>

          <CardTitle
            id={`title-${entry.id}`}
            className="pt-1 text-lg font-semibold tracking-tight sm:text-xl"
          >
            {safeUrl ? (
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-baseline gap-1.5 text-foreground underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>{entry.title}</span>
                <ExternalLink
                  className="size-3.5 shrink-0 translate-y-0.5 text-muted-foreground"
                  aria-hidden="true"
                />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              entry.title
            )}
          </CardTitle>

          <CardDescription>
            By <span className="font-medium text-foreground">{entry.author.name}</span>{" "}
            ({entry.author.platform}) · Published {entry.dates.published}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="rounded-lg border border-border/80 bg-muted/50 px-3.5 py-2.5 text-sm leading-relaxed">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <Sparkles className="size-3.5 text-muted-foreground" aria-hidden="true" />
              AI Verdict:
            </span>{" "}
            <span className="text-foreground/90">
              {entry.triage.verdict_one_liner}
            </span>
          </div>

          <CollapsibleContent className="space-y-4 pt-1">
            <Separator />

            <div className="space-y-3 text-sm leading-relaxed">
              <p className="text-foreground/90">
                <span className="font-semibold text-foreground">Synthesis: </span>
                {entry.ai_synthesis.summary}
              </p>

              {entry.ai_synthesis.key_extracts.length > 0 && (
                <div className="space-y-2">
                  {entry.ai_synthesis.key_extracts.map((quote, idx) => (
                    <blockquote
                      key={idx}
                      className="flex gap-2.5 border-l-2 border-border pl-3.5 text-muted-foreground italic"
                    >
                      <Quote
                        className="mt-0.5 size-3.5 shrink-0 opacity-60"
                        aria-hidden="true"
                      />
                      <span>“{quote}”</span>
                    </blockquote>
                  ))}
                </div>
              )}

              <p className="text-foreground/90">
                <span className="font-semibold text-foreground">
                  Why it matters:{" "}
                </span>
                {entry.ai_synthesis.why_it_matters}
              </p>

              {entry.curation_meta.curator_note && (
                <aside
                  aria-label="Human curator note"
                  className="rounded-lg border border-border bg-secondary/60 px-3.5 py-2.5 text-sm text-secondary-foreground"
                >
                  <span className="font-semibold">
                    Curator Note ({entry.curation_meta.curated_by}):{" "}
                  </span>
                  {entry.curation_meta.curator_note}
                </aside>
              )}
            </div>
          </CollapsibleContent>
        </CardContent>

        <CardFooter className="flex flex-wrap items-center justify-between gap-3">
          <ul
            aria-label="Topics and tags"
            className="flex flex-wrap items-center gap-1.5"
          >
            {entry.taxonomy.tags.map((tag) => (
              <li key={tag}>
                <button
                  type="button"
                  onClick={() => onTagClick(tag)}
                  className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={`Filter by tag ${tag}`}
                >
                  <Badge
                    variant="secondary"
                    className="hover:bg-accent hover:text-accent-foreground"
                  >
                    #{tag}
                  </Badge>
                </button>
              </li>
            ))}
          </ul>

          <CollapsibleTrigger asChild>
            <Button type="button" variant="ghost" size="sm">
              <span>{isOpen ? "Hide Details" : "Expand Synthesis"}</span>
              <ChevronDown
                className={`size-4 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </Button>
          </CollapsibleTrigger>
        </CardFooter>
      </Card>
    </Collapsible>
  );
}
