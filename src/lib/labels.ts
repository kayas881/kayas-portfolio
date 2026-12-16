import type { PresentationMode, Project } from '../types/project';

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

type StackKey = keyof Pick<Project['techStack'], 'frontend' | 'backend' | 'aiData' | 'infrastructure'>;

/** The four groups a project's stack is listed under, in display order. */
export const STACK_GROUPS: { key: StackKey; label: string }[] = [
  { key: 'frontend', label: 'Frontend' },
  { key: 'backend', label: 'Backend' },
  { key: 'aiData', label: 'Data & models' },
  { key: 'infrastructure', label: 'Tooling & infrastructure' },
];
