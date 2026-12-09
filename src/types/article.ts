export interface ArticleAuthor {
  name: string;
  handle: string;
  platform: string;
  is_featured_author: boolean;
}

export interface ArticleDates {
  published: string;
  curated: string;
}

export interface ArticleTaxonomy {
  primary_topic: string;
  tags: string[];
  content_type: string;
  estimated_read_mins: number;
}

export interface ArticleTriage {
  signal_score: number;
  must_read: boolean;
  shelf_life: string;
  verdict_one_liner: string;
}

export interface ArticleSynthesis {
  summary: string;
  key_extracts: string[];
  why_it_matters: string;
}

export interface ArticleCurationMeta {
  curated_by: string;
  curator_note?: string;
}

export interface ArticleEntry {
  id: string;
  url: string;
  title: string;
  author: ArticleAuthor;
  dates: ArticleDates;
  taxonomy: ArticleTaxonomy;
  triage: ArticleTriage;
  ai_synthesis: ArticleSynthesis;
  curation_meta: ArticleCurationMeta;
}

export interface ArticlesDatabase {
  schema_version: string;
  last_updated: string;
  entries: ArticleEntry[];
}
