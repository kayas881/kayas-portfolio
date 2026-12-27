export type PresentationMode = 'LIVE_EMBED' | 'VIDEO_DEMO' | 'SCREENSHOT_GALLERY';

/**
 * What an entry is. A project is something I built. A contribution is a change
 * to someone else's codebase: it has no media of its own and is judged by the
 * bug, the fix and its review status.
 */
export type EntryKind = 'project' | 'contribution';

export type ProjectCategory =
  | 'AI and research'
  | 'Web apps'
  | 'Monitoring'
  | 'ML tooling'
  | 'Mobile apps'
  | 'Open source';

export interface TechStack {
  primaryLanguage: string;
  frontend: string[];
  backend: string[];
  aiData: string[];
  infrastructure: string[];
}

export interface ArchitectureHighlight {
  title: string;
  mechanism: string;
  impact: string;
  codeReference?: string;
}

export interface Screenshot {
  path: string;
  filename: string;
  caption: string;
  width?: number;
  height?: number;
  aspectRatio?: string;
  isHero?: boolean;
  webPath?: string;
  sourcePath?: string;
}

export interface ProjectCoverImage {
  path: string;
  alt: string;
  width?: number;
  height?: number;
  webPath?: string;
  sourcePath?: string;
}

/** Optional details for the video in `videoWalkthroughUrl`. */
export interface ProjectVideoDetails {
  /** The shape of the video, so its frame fits. 16:9 when left out. */
  aspectRatio?: '16:9' | '1:1';
  /** A still of the same shape, shown until the video starts. */
  poster?: string;
  posterWebPath?: string;
  caption?: string;
}

export interface ProjectMedia {
  youtubeUrl?: string | null;
  videoWalkthroughUrl?: string | null;
  videoDetails?: ProjectVideoDetails;
  demoGifUrl?: string | null;
  primaryEmbedUrl?: string | null;
  /** Optional reliable local preview used by project cards before falling back to a hero screenshot. */
  coverImage?: ProjectCoverImage;
  screenshots: Screenshot[];
}

export interface ProjectResult {
  label: string;
  value: string;
  method: string;
  conditions?: string;
  source?: string;
}

/** Evidence that people other than me use the work. Every figure carries its date and source. */
export interface TractionItem {
  label: string;
  value: string;
  /** ISO date the figure was read, e.g. 2026-12-16. */
  asOf: string;
  sourceUrl: string;
}

/** A link to work that belongs with this entry but is not its own entry. */
export interface RelatedLink {
  label: string;
  url: string;
  note?: string;
}

export interface Project {
  id: string;
  /** Defaults to 'project'. */
  kind?: EntryKind;
  localDirectory: string;
  title: string;
  slug: string;
  /** The group this project is listed under in the Workbench. */
  category: ProjectCategory;
  tagline: string;
  description: string;
  problem?: string;
  contribution?: string;
  limitations?: string[];
  evidenceNote?: string;
  featuredPriority: number;
  /** Required for projects. A contribution may omit it, since it has no media. */
  presentationMode?: PresentationMode;
  liveUrl?: string | null;
  repoUrl: string;
  secondaryRepoUrl?: string | null;
  secondaryRepoLabel?: string | null;
  status: 'production' | 'active-development' | 'completed' | 'prototype' | 'archived' | 'in-review';
  year: number | string;
  techStack: TechStack;
  architectureHighlights: ArchitectureHighlight[];
  media: ProjectMedia;
  artifacts?: { label: string; url: string }[];
  results?: ProjectResult[];
  traction?: TractionItem[];
  related?: RelatedLink[];
}
