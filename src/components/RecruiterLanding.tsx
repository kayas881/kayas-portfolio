import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Briefcase, Check, Copy, Download, ExternalLink } from 'lucide-react';
import { Project } from '../types/project';
import type { CaseStudy } from '../types/caseStudy';
import { profile } from '../data/profile';
import { overviewSections, workGroups, WorkEntry, WorkGroup } from '../data/overview';
import { listedDatasets, PublishedDataset } from '../data/datasets';
import { approvedJourney } from '../data/journey';
import { entryBadge, formatAsOf } from '../lib/labels';

interface RecruiterLandingProps {
  projects: Project[];
  caseStudies: CaseStudy[];
  onSelectProject: (project: Project) => void;
  onOpenCaseStudy: (slug: string) => void;
}

const textLink = 'text-cyan-300 underline decoration-cyan-400/30 underline-offset-4 transition hover:text-cyan-100';
const section = 'overview-section border-hairline-t';
const sectionInner = 'mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20';
/** Text sections: heading and introduction on the left, content on the right. */
const splitInner = `${sectionInner} grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]`;
const sectionHeading = 'text-3xl font-semibold tracking-tight text-white';
const sectionIntro = 'mt-3 text-sm leading-6 text-slate-400';

const projectHref = (project: Project) => `/?project=${encodeURIComponent(project.slug || project.id)}`;

const coverOf = (project: Project) =>
  project.media.coverImage ?? project.media.screenshots?.find((shot) => shot.isHero) ?? project.media.screenshots?.[0];

/**
 * The section whose heading has most recently passed under the sticky bars.
 * Empty while the visitor is still in the introduction.
 */
function useCurrentSection(navRef: React.RefObject<HTMLElement>) {
  const [current, setCurrent] = useState('');

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const nav = navRef.current;
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 56;
      const navIsSticky = nav !== null && getComputedStyle(nav).position === 'sticky';
      const line = header + (navIsSticky && nav ? nav.offsetHeight : 0) + 32;

      let active = '';
      for (const { id } of overviewSections) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= line) active = id;
      }
      // The last section can be too short to reach the line; the end of the page is always it.
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atEnd && window.scrollY > 0) active = overviewSections[overviewSections.length - 1].id;
      setCurrent(active);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // Sections also move when the page above them changes height, without any scrolling.
    const page = navRef.current?.parentElement;
    const observer = page && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    if (page && observer) observer.observe(page);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer?.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [navRef]);

  return current;
}

/** Older route to the clipboard, for browsers or pages where the modern one is refused. */
function copyWithSelection(text: string): boolean {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  field.remove();
  return copied;
}

function CopyEmailButton() {
  const [result, setResult] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (result === 'idle') return;
    const timer = window.setTimeout(() => setResult('idle'), 2500);
    return () => window.clearTimeout(timer);
  }, [result]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setResult('copied');
    } catch {
      setResult(copyWithSelection(profile.email) ? 'copied' : 'failed');
    }
  };

  return (
    <button type="button" onClick={copy} className="landing-secondary-action min-w-[9.5rem]">
      {result === 'copied' ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
      <span aria-live="polite">
        {result === 'copied' ? 'Copied' : result === 'failed' ? 'Couldn’t copy' : 'Copy address'}
      </span>
    </button>
  );
}

export function RecruiterLanding({ projects, caseStudies, onSelectProject, onOpenCaseStudy }: RecruiterLandingProps) {
  const navRef = useRef<HTMLElement>(null);
  const currentSection = useCurrentSection(navRef);
  const byId = new Map(projects.map((project) => [project.id, project]));

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const placed = new Set(workGroups.flatMap((group) => group.entries.map((entry) => entry.id)));
    const missing = projects.filter((project) => !placed.has(project.id)).map((project) => project.id);
    if (missing.length > 0) {
      console.warn(`[overview] Not in any "Selected work" group (src/data/overview.ts): ${missing.join(', ')}`);
    }
  }, [projects]);

  // Project links keep a real href (new tab, copy link) but an ordinary click
  // switches view in place instead of reloading the site.
  const openInPlace = (project: Project) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onSelectProject(project);
  };

  const projectLink = (id: string | undefined, label: string | undefined) => {
    const project = id ? byId.get(id) : undefined;
    if (!project || !label) return null;
    return (
      <a href={projectHref(project)} onClick={openInPlace(project)} className={`inline-flex items-center gap-1.5 ${textLink}`}>
        {label} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    );
  };

  const cardFrame = 'group relative rounded-2xl border border-white/10 bg-workbench-panel transition hover:border-cyan-400/30 [&:has(:focus-visible)]:outline [&:has(:focus-visible)]:outline-2 [&:has(:focus-visible)]:outline-offset-2 [&:has(:focus-visible)]:outline-cyan-300';
  const cardLabel = 'text-xs uppercase leading-5 tracking-wider text-slate-400';
  const cardBadge = 'flex-shrink-0 rounded border px-1.5 py-0.5 text-xs';
  const cardAction = 'mt-auto inline-flex items-center gap-2 text-sm font-medium text-cyan-300';

  // The link is stretched over the whole card, so its accessible name is the title alone.
  const cardTitleLink = (project: Project, entry: WorkEntry) => (
    <a href={projectHref(project)} onClick={openInPlace(project)} className="after:absolute after:inset-0 focus-visible:outline-none">
      {entry.headline ?? project.title}
    </a>
  );

  const cardImage = (project: Project, className: string) => {
    const cover = coverOf(project);
    // The image's own size is passed on so the page keeps its place while a lazy image loads.
    return cover?.webPath ? (
      <img
        src={cover.webPath}
        alt=""
        width={'width' in cover ? cover.width : undefined}
        height={'height' in cover ? cover.height : undefined}
        className={className}
        loading="lazy"
      />
    ) : (
      <div className="landing-grid flex h-full items-center justify-center"><Briefcase className="h-6 w-6 text-slate-400" aria-hidden="true" /></div>
    );
  };

  /** One wide card: image beside the text from tablet width up. */
  const featureCard = (entry: WorkEntry) => {
    const project = byId.get(entry.id);
    if (!project) return null;
    const badge = entryBadge(project);
    return (
      <article key={entry.id} className={`${cardFrame} flex flex-col overflow-hidden md:flex-row md:items-center`}>
        <div className="w-full bg-obsidian md:w-[56%]">{cardImage(project, 'h-auto w-full')}</div>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <span className={cardLabel}>{entry.label} · {project.year}</span>
            <span className={`${cardBadge} ${badge.className}`}>{badge.label}</span>
          </div>
          <h4 className="mt-2 text-2xl font-semibold tracking-tight text-white">{cardTitleLink(project, entry)}</h4>
          {entry.headline && <p className="mt-1 text-sm text-slate-300">{project.title}</p>}
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">{entry.summary}</p>
          <span className={`${cardAction} pt-5`} aria-hidden="true">
            {entry.action} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </span>
        </div>
      </article>
    );
  };

  /** One of two cards side by side: the whole image above the text, so a chart is never cropped. */
  const pairCard = (entry: WorkEntry) => {
    const project = byId.get(entry.id);
    if (!project) return null;
    const badge = entryBadge(project);
    return (
      <article key={entry.id} className={`${cardFrame} flex flex-col overflow-hidden`}>
        <div className="w-full border-b border-white/10 bg-obsidian">{cardImage(project, 'h-auto w-full')}</div>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <span className={cardLabel}>{entry.label} · {project.year}</span>
            <span className={`${cardBadge} ${badge.className}`}>{badge.label}</span>
          </div>
          <h4 className="mt-2 text-xl font-semibold tracking-tight text-white sm:text-2xl">{cardTitleLink(project, entry)}</h4>
          {entry.headline && <p className="mt-1 text-sm text-slate-300">{project.title}</p>}
          <p className="mt-2 text-sm leading-6 text-slate-400">{entry.summary}</p>
          <span className={`${cardAction} pt-5`} aria-hidden="true">
            {entry.action} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </span>
        </div>
      </article>
    );
  };

  /**
   * A card in a row of cards. On a phone it is compact: a thumbnail beside the
   * title, with the summary underneath at full width. From tablet width up the
   * image runs across the top and the badge sits on it, so titles line up.
   */
  const smallCard = (entry: WorkEntry) => {
    const project = byId.get(entry.id);
    if (!project) return null;
    const badge = entryBadge(project);
    return (
      <article key={entry.id} className={`${cardFrame} grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 p-4 sm:flex sm:flex-col sm:overflow-hidden sm:p-0`}>
        <div className="relative aspect-[16/9] self-start overflow-hidden rounded-md border border-white/10 bg-obsidian-subtle sm:w-full sm:self-auto sm:rounded-none sm:border-0">
          <span className="absolute left-3 top-3 z-10 hidden rounded bg-obsidian-deep/90 sm:block">
            <span className={`block ${cardBadge} ${badge.className}`}>{badge.label}</span>
          </span>
          {cardImage(project, 'h-full w-full object-cover object-left-top opacity-85 transition duration-300 group-hover:opacity-100')}
        </div>
        <div className="min-w-0 sm:px-5 sm:pt-5">
          <div className="flex items-start justify-between gap-3">
            <span className={cardLabel}>{entry.label} · {project.year}</span>
            <span className={`${cardBadge} ${badge.className} sm:hidden`}>{badge.label}</span>
          </div>
          <h4 className="mt-0.5 text-lg font-semibold text-white sm:mt-2">{cardTitleLink(project, entry)}</h4>
        </div>
        <div className="col-span-2 mt-3 flex flex-1 flex-col sm:mt-2 sm:px-5 sm:pb-5">
          <p className="text-sm leading-6 text-slate-400">{entry.summary}</p>
          <span className={`${cardAction} pt-3 sm:pt-5`} aria-hidden="true">
            {entry.action} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </span>
        </div>
      </article>
    );
  };

  const workGroup = (group: WorkGroup) => (
    <section key={group.id} aria-labelledby={`work-${group.id}`} className="min-w-0">
      <h3 id={`work-${group.id}`} className="text-lg font-semibold text-white">{group.title}</h3>
      <p className="mt-1 text-sm leading-6 text-slate-400">{group.proof}</p>
      <div className={`mt-4 grid gap-5 ${GROUP_GRID[group.layout]}`}>
        {group.layout === 'lead'
          ? group.entries.map((entry, index) =>
              index === 0 ? <div key={entry.id} className="min-w-0 lg:col-span-2">{featureCard(entry)}</div> : pairCard(entry)
            )
          : group.entries.map(group.layout === 'feature' ? featureCard : group.layout === 'pair' ? pairCard : smallCard)}
      </div>
    </section>
  );

  const GROUP_GRID: Record<WorkGroup['layout'], string> = {
    feature: '',
    pair: 'lg:grid-cols-2',
    lead: 'lg:grid-cols-2',
    row: 'sm:grid-cols-2 xl:grid-cols-4',
    trio: 'md:grid-cols-3',
    half: 'sm:grid-cols-2',
  };

  const fullGroups = workGroups.filter((group) => group.layout !== 'half');
  const halfGroups = workGroups.filter((group) => group.layout === 'half');

  // Datasets grouped by the project they belong to; those with no parent come last.
  const datasetGroups = new Map<string, PublishedDataset[]>();
  for (const dataset of listedDatasets) {
    const key = dataset.parent && byId.has(dataset.parent) ? dataset.parent : '';
    datasetGroups.set(key, [...(datasetGroups.get(key) ?? []), dataset]);
  }
  const orderedDatasetGroups = [...datasetGroups.entries()].sort(([a], [b]) => Number(a === '') - Number(b === ''));
  // A count of zero is not shown, so its date is not cited either.
  const datasetDates = [...new Set(listedDatasets.filter((dataset) => dataset.downloads > 0).map((dataset) => dataset.asOf))].sort();

  const latestProject = byId.get(profile.facts.latest.projectId);

  return (
    <div className="landing-shell min-w-0 flex-1 bg-obsidian-deep">
      <section className="relative overflow-hidden">
        <div className="landing-grid absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl gap-8 px-5 py-9 sm:gap-12 sm:px-8 sm:py-20 lg:grid-cols-[1.15fr_.85fr] lg:px-12 lg:py-16">
          <div className="max-w-3xl">
            <div className="mb-4 font-mono text-xs text-slate-400 sm:mb-6">
              {profile.name} · {profile.alias}
            </div>
            <h1 className="text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-white sm:text-6xl lg:text-[4rem]">
              I build full-stack software and test voice AI.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300 sm:mt-6 sm:text-lg">
              I’m a software engineer working across web and mobile apps, backend services and applied AI. I’ve built a dental lab’s order system and worked on website monitoring. I’ve also run three small studies of voice AI, with AI-assisted implementation, design and drafting. The first started with a question about timing. Can a voice assistant catch a mistake before I correct myself? That led to a second. Does the speech recognizer write the mistake down at all? The third came back to timing, with a voice tutor that interrupts when a step in spoken maths is wrong. Claude did most of that work.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
              <a href="#featured-work" className="landing-primary-action">
                See selected work <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a href={profile.resume.href} download={profile.resume.filename} className="landing-secondary-action">
                <Download className="h-4 w-4" aria-hidden="true" /> Download résumé
              </a>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <a href={profile.github} target="_blank" rel="noreferrer" className={textLink}>GitHub</a>
              <a href={profile.huggingFace} target="_blank" rel="noreferrer" className={textLink}>Hugging Face</a>
              <a href={profile.linkedIn} target="_blank" rel="noreferrer" className={textLink}>LinkedIn</a>
            </div>
          </div>

          <div className="relative self-end">
            {profile.portrait && (
              <div className="pointer-events-none relative z-0 mx-auto flex min-h-[16rem] max-w-lg items-end justify-center sm:min-h-[18rem] lg:min-h-[22rem]">
                <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/[0.08] blur-3xl sm:h-80 sm:w-80" aria-hidden="true" />
                <div className="absolute inset-x-[12%] bottom-10 h-px bg-gradient-to-r from-transparent via-cyan-300/25 to-transparent" aria-hidden="true" />
                <img
                  src={profile.portrait.src}
                  alt={profile.portrait.alt}
                  width={640}
                  height={800}
                  className="relative h-auto max-h-[18rem] w-auto max-w-full object-contain object-bottom drop-shadow-[0_22px_36px_rgba(0,0,0,0.55)] [mask-image:linear-gradient(to_bottom,black_0%,black_78%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_0%,black_78%,transparent_100%)] sm:max-h-[21rem] lg:max-h-[25rem]"
                  loading="eager"
                />
              </div>
            )}
            <dl className={`relative z-10 space-y-4 rounded-2xl border border-white/10 bg-workbench-panel/90 p-5 text-sm shadow-panel backdrop-blur sm:p-6 ${profile.portrait ? '-mt-12 lg:-mt-16' : ''}`}>
              <div>
                <dt className="text-xs uppercase tracking-wider text-slate-400">Now</dt>
                <dd className="mt-1 leading-6 text-slate-200">{profile.facts.now}</dd>
              </div>
              <div className="border-t border-white/5 pt-4">
                <dt className="text-xs uppercase tracking-wider text-slate-400">Studying</dt>
                <dd className="mt-1 leading-6 text-slate-200">{profile.facts.studying}</dd>
              </div>
              <div className="border-t border-white/5 pt-4">
                <dt className="text-xs uppercase tracking-wider text-slate-400">Most recent work</dt>
                <dd className="mt-1 leading-6 text-slate-200">
                  {profile.facts.latest.text}
                  {latestProject && <span className="mt-1 block">{projectLink(latestProject.id, profile.facts.latest.linkLabel)}</span>}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Sticks under the header from tablet width up. On a phone the header is already two rows, so it stays in the page. */}
      <nav
        ref={navRef}
        aria-label="Sections of this page"
        className="glass-panel z-30 border-y border-white/[0.08] md:sticky md:top-[var(--header-h,3.5rem)]"
      >
        <ul className="mx-auto flex max-w-7xl flex-wrap gap-x-1 gap-y-1 px-3 py-1.5 text-sm sm:px-6 lg:px-10">
          {overviewSections.map(({ id, label }) => {
            const isCurrent = currentSection === id;
            return (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={isCurrent ? 'location' : undefined}
                  className={`block rounded-md px-2 py-1.5 transition sm:px-3 ${isCurrent ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <section id="featured-work" className="overview-section" aria-labelledby="featured-heading">
        <div className={sectionInner}>
          <h2 id="featured-heading" className={sectionHeading}>Selected work</h2>
          <p className={`${sectionIntro} max-w-2xl`}>Grouped by the kind of proof each one offers. Every entry opens on its own page, with its code and its limits.</p>
          <div className="mt-10 space-y-12">
            {fullGroups.map(workGroup)}
            {halfGroups.length > 0 && (
              <div className="grid gap-x-5 gap-y-12 xl:grid-cols-2">{halfGroups.map(workGroup)}</div>
            )}
          </div>
        </div>
      </section>

      {caseStudies.length > 0 && (
        <section id="case-studies" className={section} aria-labelledby="case-studies-heading">
          <div className={splitInner}>
            <div>
              <h2 id="case-studies-heading" className={sectionHeading}>Case studies</h2>
              <p className={sectionIntro}>Four longer accounts of a project: what worked, what went wrong and what I did about it.</p>
            </div>
            {/* With an odd number of studies the first, the newest, takes the full row. */}
            <ul className="grid min-w-0 gap-5 md:grid-cols-2 md:[&>li:first-child:nth-last-child(odd)]:col-span-2">
              {caseStudies.map((study) => {
                const about = byId.get(study.projectId);
                return (
                  <li key={study.slug} className={`${cardFrame} flex flex-col p-5 sm:p-6`}>
                    <p className="flex items-center gap-2 text-xs text-slate-400">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      {study.minutes} minute read{about ? ` · ${about.title}` : ''}
                    </p>
                    <h3 className="mt-3 text-xl font-semibold leading-snug text-white">
                      <a
                        href={`/?case=${encodeURIComponent(study.slug)}`}
                        onClick={(event) => {
                          if (event.defaultPrevented || event.button !== 0) return;
                          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                          event.preventDefault();
                          onOpenCaseStudy(study.slug);
                        }}
                        className="outline-none after:absolute after:inset-0 after:rounded-2xl group-hover:text-cyan-100"
                      >
                        {study.title}
                      </a>
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-slate-300">{study.summary}</p>
                    <p className="mt-auto flex items-center gap-1.5 pt-5 text-sm font-medium text-cyan-300">
                      Read the case study <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {listedDatasets.length > 0 && (
        <section id="published-data" className={section} aria-labelledby="data-heading">
          <div className={splitInner}>
            <div>
              <h2 id="data-heading" className={sectionHeading}>Published data</h2>
              <p className={sectionIntro}>Datasets I have released on Hugging Face for other people to use.</p>
            </div>
            <div className="min-w-0 space-y-8">
              {orderedDatasetGroups.map(([parentId, datasets]) => {
                const parent = byId.get(parentId);
                return (
                  <div key={parentId || 'standalone'}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h3 className="text-base font-semibold text-white">{parent ? `From ${parent.title}` : 'On its own'}</h3>
                      {parent && <span className="text-sm">{projectLink(parent.id, 'See the research')}</span>}
                    </div>
                    <ul className="mt-3 divide-y divide-white/[0.06] rounded-xl border border-white/10 bg-workbench-panel">
                      {datasets.map((dataset) => (
                        <li key={dataset.id} className="p-4 sm:p-5">
                          <a href={dataset.url} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-1.5 font-medium ${textLink}`}>
                            {dataset.name} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                          <p className="mt-1.5 text-sm leading-6 text-slate-300">{dataset.summary}</p>
                          <p className="mt-2 flex flex-wrap gap-x-2 gap-y-1 font-mono text-xs text-slate-400">
                            <span>{dataset.size}</span>
                            <span aria-hidden="true">·</span>
                            <span>{dataset.licence}</span>
                            {dataset.downloads > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{dataset.downloads.toLocaleString('en-GB')} downloads</span>
                              </>
                            )}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
              {datasetDates.length > 0 && (
                <p className="text-xs text-slate-400">
                  All-time download counts read from Hugging Face on {datasetDates.map(formatAsOf).join(' and ')}.
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      <section id="experience" className={section} aria-labelledby="experience-heading">
        {/* Source order is heading, roles, then education and résumé, which is the order on a phone. On a wide screen the last block moves under the heading. */}
        <div className={`${splitInner} lg:grid-rows-[auto_1fr]`}>
          <div className="lg:col-start-1 lg:row-start-1">
            <h2 id="experience-heading" className={sectionHeading}>Experience</h2>
            <p className={sectionIntro}>Internships and freelance work, most recent first.</p>
          </div>
          <ol className="min-w-0 space-y-8 border-l border-white/10 pl-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            {profile.experience.map((entry) => (
              <li key={entry.organization + entry.dates} className="relative">
                <span
                  aria-hidden="true"
                  className={`absolute -left-[1.85rem] top-1.5 h-2.5 w-2.5 rounded-full border ${entry.current ? 'border-white bg-white' : 'border-slate-500 bg-obsidian-deep'}`}
                />
                <p className="font-mono text-xs text-slate-400">{entry.dates}</p>
                <h3 className="mt-1 text-base font-semibold text-white">
                  {entry.organization} <span className="font-normal text-slate-300">· {entry.role}</span>
                </h3>
                {entry.summary && <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-300">{entry.summary}</p>}
                {entry.projectId && <p className="mt-2 text-sm">{projectLink(entry.projectId, entry.linkLabel)}</p>}
              </li>
            ))}
          </ol>
          <div className="border-t border-white/10 pt-6 lg:col-start-1 lg:row-start-2">
            <h3 className="text-xs uppercase tracking-wider text-slate-400">Education</h3>
            <p className="mt-2 text-sm leading-6 text-slate-200">{profile.education}</p>
            <a href={profile.resume.href} download={profile.resume.filename} className="landing-primary-action mt-6">
              <Download className="h-4 w-4" aria-hidden="true" /> Download résumé (PDF)
            </a>
          </div>
        </div>
      </section>

      {approvedJourney.length > 0 && (
        <section id="journey" className={section} aria-labelledby="journey-heading">
          <div className={splitInner}>
            <div>
              <h2 id="journey-heading" className={sectionHeading}>Journey</h2>
              <p className={sectionIntro}>Things I built along the way to learn something. They are not finished products.</p>
            </div>
            <ol className="min-w-0 space-y-8 border-l border-white/10 pl-6">
              {approvedJourney.map((entry) => (
                <li key={entry.id} className="relative">
                  <span aria-hidden="true" className="absolute -left-[1.85rem] top-1.5 h-2.5 w-2.5 rounded-full border border-slate-500 bg-obsidian-deep" />
                  <p className="font-mono text-xs text-slate-400">{entry.year}</p>
                  <h3 className="mt-1 text-base font-semibold text-white">{entry.title}</h3>
                  <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-300">{entry.text}</p>
                  <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                    {entry.links.map(({ label, url }) => (
                      <a key={url} href={url} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-1.5 ${textLink}`}>
                        {label} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ))}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Tall enough to scroll to the top of the window, so "Contact" in the section bar arrives somewhere. */}
      <section id="contact" className={`${section} flex min-h-[70svh] flex-col justify-center md:min-h-[calc(100svh-var(--header-h,3.5rem)-2.875rem)]`} aria-labelledby="contact-heading">
        <div className={`${splitInner} w-full`}>
          <div>
            <h2 id="contact-heading" className={sectionHeading}>Contact</h2>
            <p className={sectionIntro}>For roles, freelance work, or questions about anything here.</p>
          </div>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wider text-slate-400">Email</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a href={profile.contactHref} className={`break-all text-xl font-medium sm:text-2xl ${textLink}`}>{profile.email}</a>
              <CopyEmailButton />
            </div>
            <p className="mt-10 text-xs uppercase tracking-wider text-slate-400">Elsewhere</p>
            <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {[
                { label: 'LinkedIn', url: profile.linkedIn },
                { label: 'GitHub', url: profile.github },
                { label: 'Hugging Face', url: profile.huggingFace },
              ].map(({ label, url }) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-1.5 ${textLink}`}>
                    {label} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
