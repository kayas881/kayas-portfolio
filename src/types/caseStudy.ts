/** A run of text inside a case study, as produced by scripts/compile-projects.mjs. */
export type InlineNode =
  | { type: 'text' | 'strong' | 'em' | 'code'; text: string }
  | { type: 'link'; text: string; href: string }
  /** A link to another entry on this site, by slug or id. */
  | { type: 'project'; text: string; project: string };

export type CaseStudyBlock =
  | { type: 'heading'; level: 2 | 3; text: string; id: string }
  | { type: 'paragraph'; content: InlineNode[] }
  | { type: 'list'; ordered: boolean; items: InlineNode[][] }
  /** One of the project's own images, with its pixel size so the page does not jump. */
  | { type: 'figure'; src: string; alt: string; caption: string; width: number; height: number }
  /** Where a claim can be checked: a commit, a file or a published figure. */
  | { type: 'evidence'; blocks: CaseStudyBlock[] }
  /** The project's listening demo, where the study places it. */
  | { type: 'demo' };

/** One case study, written as case-study.md in its project's folder. */
export interface CaseStudy {
  slug: string;
  projectId: string;
  title: string;
  summary: string;
  words: number;
  minutes: number;
  blocks: CaseStudyBlock[];
}
