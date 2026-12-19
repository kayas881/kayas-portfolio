import type { PresentationMode, Project } from '../types/project';
import demos from '../data/demos.generated.json';

/**
 * One vocabulary for the whole site, so a badge in the sidebar, the search
 * list and the stack map always says the same thing.
 */
export const MEDIA_LABEL: Record<PresentationMode, string> = {
  LIVE_EMBED: 'Live',
  VIDEO_DEMO: 'Video',
  SCREENSHOT_GALLERY: 'Screenshots',
};

/** Colour roles: green means a live site and nothing else; other badges are neutral. */
export const NEUTRAL_BADGE = 'bg-white/5 text-slate-300 border-white/10';
export const LIVE_BADGE = 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20';

export const mediaBadgeClass = (mode: PresentationMode) =>
  mode === 'LIVE_EMBED' ? LIVE_BADGE : NEUTRAL_BADGE;

/** A project with a listening demo has something to try, which says more than its gallery. */
const hasDemo = (id: string) => Object.prototype.hasOwnProperty.call(demos, id);

/**
 * The badge shown beside an entry in lists. Projects are labelled by how they
 * are shown; a contribution has no media, so it is labelled by what it is.
 */
export const entryBadge = (entry: Pick<Project, 'id' | 'kind' | 'presentationMode'>) =>
  hasDemo(entry.id)
    ? { label: 'Interactive demo', className: NEUTRAL_BADGE }
    : entry.presentationMode
      ? { label: MEDIA_LABEL[entry.presentationMode], className: mediaBadgeClass(entry.presentationMode) }
      : { label: entry.kind === 'contribution' ? 'Pull request' : 'Write-up', className: NEUTRAL_BADGE };

/** How a project's status reads on its page. */
export const STATUS_LABEL: Record<Project['status'], string> = {
  production: 'In production',
  'active-development': 'In development',
  completed: 'Completed',
  prototype: 'Prototype',
  archived: 'Archived',
  'in-review': 'In review',
};

/** 2026-12-16 -> 16 Dec 2026 */
export const formatAsOf = (isoDate: string) =>
  new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

type StackKey = keyof Pick<Project['techStack'], 'frontend' | 'backend' | 'aiData' | 'infrastructure'>;

/** The four groups a project's stack is listed under, in display order. */
export const STACK_GROUPS: { key: StackKey; label: string }[] = [
  { key: 'frontend', label: 'Frontend' },
  { key: 'backend', label: 'Backend' },
  { key: 'aiData', label: 'Data & models' },
  { key: 'infrastructure', label: 'Tooling & infrastructure' },
];
