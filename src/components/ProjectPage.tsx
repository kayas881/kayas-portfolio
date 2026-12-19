import React from 'react';
import { Project } from '../types/project';
import type { CaseStudy } from '../types/caseStudy';
import { formatAsOf, STACK_GROUPS, STATUS_LABEL } from '../lib/labels';
import { ProjectMedia } from './ProjectMedia';
import { demoFor, ListeningDemo } from './ListeningDemo';
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, FileCode, GitBranch } from 'lucide-react';

interface ProjectPageProps {
  project: Project;
  /** The neighbours in the project list, for the links at the end of the page. */
  previous?: Project;
  next?: Project;
  /** The case study about this project, where one exists. */
  caseStudy?: CaseStudy;
  onSelectProject: (project: Project) => void;
  onSelectLinkedProject: (projectKey: string) => void;
  onOpenCaseStudy: (slug: string) => void;
}

const PROJECT_LINK_PATTERN = /\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g;

const textLink = 'text-cyan-300 underline decoration-cyan-400/40 underline-offset-4 hover:text-cyan-100';
const sectionHeading = 'text-xl font-semibold tracking-tight text-white';
const body = 'text-base leading-7 text-slate-300';
const railHeading = 'text-xs font-semibold uppercase tracking-wider text-slate-400';

/** Turns [[slug|label]] in project text into a link to that project. */
function renderLinkedCopy(text: string, onSelectLinkedProject: (projectKey: string) => void) {
  const nodes: React.ReactNode[] = [];
  const pattern = new RegExp(PROJECT_LINK_PATTERN.source, 'g');
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));
    const [, projectKey, label] = match;
    nodes.push(
      <a
        key={`${projectKey}-${match.index}`}
        href={`/?project=${projectKey}`}
        className={textLink}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
          event.preventDefault();
          onSelectLinkedProject(projectKey);
        }}
      >
        {label}
      </a>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

/** Where a highlight's "in the code" link points. */
function codeReferenceUrl(repoUrl: string, codeRef: string, secondaryRepoUrl?: string | null) {
  const reference = codeRef.trim().replace(/^\/+/, '');
  if (/^https?:\/\//.test(reference)) return reference;

  const clean = (url: string) => url.trim().replace(/\.git$/, '').replace(/\/+$/, '');
  let repo = clean(repoUrl);
  // A landing-page repository holds no application code; use the second one.
  if (secondaryRepoUrl && repo.toLowerCase().includes('landing-page')) repo = clean(secondaryRepoUrl);

  const lastSegment = reference.split('/').pop() || '';
  const isDirectory = reference.endsWith('/') || !lastSegment.includes('.');
  // GitHub renders notebooks slowly or not at all, so open the repository instead.
  if (isDirectory || reference.toLowerCase().endsWith('.ipynb')) return repo;
  return `${repo}/blob/main/${reference}`;
}

const codeReferenceLabel = (codeRef: string) =>
  /^https?:\/\//.test(codeRef) ? codeRef.replace(/^https?:\/\/(www\.)?github\.com\//, '') : codeRef;

/** How a result was measured, and under what conditions, as one sentence or two. */
const resultNote = ({ method, conditions }: { method: string; conditions?: string }) =>
  !conditions ? method : /[.!?]$/.test(method) ? `${method} ${conditions}` : `${method}, ${conditions}`;

const repoLabel = (url: string) => url.replace(/^https?:\/\/(www\.)?github\.com\//, '');

export const ProjectPage: React.FC<ProjectPageProps> = ({
  project,
  previous,
  next,
  caseStudy,
  onSelectProject,
  onSelectLinkedProject,
  onOpenCaseStudy,
}) => {
  const isContribution = project.kind === 'contribution';
  const artifacts = project.artifacts ?? [];
  const isResearch = !isContribution && artifacts.length > 0;

  // One primary action: the live site, else the first listed document (the pull
  // request or the report), else the repository. The rest move to the side rail.
  const leadArtifact = !project.liveUrl ? artifacts[0] : undefined;
  const otherArtifacts = leadArtifact ? artifacts.slice(1) : artifacts;
  const repositoryIsPrimary = !project.liveUrl && !leadArtifact;

  const repositories = [
    { url: project.repoUrl, label: repoLabel(project.repoUrl) },
    ...(project.secondaryRepoUrl
      ? [{ url: project.secondaryRepoUrl, label: project.secondaryRepoLabel || repoLabel(project.secondaryRepoUrl) }]
      : []),
  ];
  const stackGroups = STACK_GROUPS
    .map(({ key, label }) => ({ label, items: project.techStack[key] }))
    .filter(({ items }) => items.length > 0);

  const results = project.results ?? [];
  const traction = project.traction ?? [];
  const related = project.related ?? [];
  const limitations = project.limitations ?? [];
  const highlights = project.architectureHighlights;
  const listeningDemo = demoFor(project.id);

  const headings = isContribution
    ? { background: 'The problem', work: 'What I did', detail: 'In detail', limits: 'Review status and limits' }
    : {
        background: 'Background',
        work: 'What I did',
        detail: isResearch ? 'Methods and findings' : 'How it works',
        limits: 'Scope and limits',
      };

  const projectHref = (target: Project) => `/?project=${target.slug || target.id}`;
  const openInPlace = (target: Project) => (event: React.MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    onSelectProject(target);
  };

  return (
    <article className="w-full min-w-0 bg-obsidian">
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:px-10 lg:pt-10">
        {/* Title and summary */}
        <header>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {project.category} <span aria-hidden="true">·</span> {STATUS_LABEL[project.status]} <span aria-hidden="true">·</span> {project.year}
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{project.title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">{project.description}</p>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-4 text-sm font-semibold text-emerald-100 transition hover:border-emerald-300/60 hover:bg-emerald-400/15"
              >
                Open live site <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {leadArtifact && (
              <a href={leadArtifact.url} target="_blank" rel="noreferrer" className="landing-primary-action">
                {leadArtifact.label} <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className={repositoryIsPrimary ? 'landing-primary-action' : 'landing-secondary-action'}
            >
              <GitBranch className="h-4 w-4" aria-hidden="true" />
              {isContribution ? 'Upstream repository' : 'Source repository'}
            </a>
            {caseStudy && (
              <a
                href={`/?case=${encodeURIComponent(caseStudy.slug)}`}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
                  event.preventDefault();
                  onOpenCaseStudy(caseStudy.slug);
                }}
                className="landing-secondary-action"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Read the case study
                <span className="font-normal text-slate-400">{caseStudy.minutes} min</span>
              </a>
            )}
          </div>
        </header>

        {/* Recordings a visitor can play, where the project has them */}
        {listeningDemo && (
          <div className="mt-8">
            <ListeningDemo demo={listeningDemo} wide />
          </div>
        )}

        {/* Media */}
        <div className="mt-8">
          <ProjectMedia key={project.id} project={project} />
        </div>

        {/* Results */}
        {results.length > 0 && (
          <section aria-labelledby="results-heading" className="mt-12">
            <h2 id="results-heading" className={sectionHeading}>Results</h2>
            <dl className="mt-5 grid gap-4 md:grid-cols-3">
              {results.map((result) => (
                <div key={`${result.label}-${result.value}`} className="flex flex-col rounded-xl border border-white/10 bg-workbench-panel p-5">
                  <dt className="text-sm font-medium text-slate-300">{result.label}</dt>
                  <dd className="mt-2 text-2xl font-semibold tracking-tight text-white">{result.value}</dd>
                  <dd className="mt-3 text-sm leading-6 text-slate-400">
                    {resultNote(result)}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {/* Use by other people. Each figure links to where it was read. */}
        {traction.length > 0 && (
          <section aria-labelledby="traction-heading" className="mt-12">
            <h2 id="traction-heading" className={sectionHeading}>Outside use</h2>
            <dl className="mt-5 grid gap-4 md:grid-cols-3">
              {traction.map(({ label, value, asOf, sourceUrl }) => (
                <div key={sourceUrl} className="flex flex-col rounded-xl border border-white/10 bg-workbench-panel p-5">
                  <dt className="text-sm font-medium">
                    <a href={sourceUrl} target="_blank" rel="noreferrer" className={textLink}>{label}</a>
                  </dt>
                  <dd className="mt-2 text-2xl font-semibold tracking-tight text-white">{value}</dd>
                  <dd className="mt-3 text-sm text-slate-400">Read {formatAsOf(asOf)}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <div className="mt-12 grid gap-12 xl:grid-cols-[minmax(0,1fr)_17rem] xl:gap-14">
          {/* Reading column */}
          <div className="min-w-0 max-w-3xl space-y-12">
            {project.problem && (
              <section aria-labelledby="background-heading">
                <h2 id="background-heading" className={sectionHeading}>{headings.background}</h2>
                <p className={`mt-4 ${body}`}>{renderLinkedCopy(project.problem, onSelectLinkedProject)}</p>
              </section>
            )}

            {project.contribution && (
              <section aria-labelledby="work-heading">
                <h2 id="work-heading" className={sectionHeading}>{headings.work}</h2>
                <p className={`mt-4 ${body}`}>{renderLinkedCopy(project.contribution, onSelectLinkedProject)}</p>
              </section>
            )}

            {highlights.length > 0 && (
              <section aria-labelledby="detail-heading">
                <h2 id="detail-heading" className={sectionHeading}>{headings.detail}</h2>
                <div className="mt-6 space-y-8">
                  {highlights.map((highlight) => (
                    <div key={highlight.title}>
                      <h3 className="text-base font-semibold text-white">{highlight.title}</h3>
                      <p className={`mt-2 ${body}`}>{highlight.mechanism}</p>
                      <p className={`mt-3 border-l-2 border-white/15 pl-4 ${body} text-slate-200`}>{highlight.impact}</p>
                      {highlight.codeReference && (
                        <p className="mt-3 text-sm text-slate-400">
                          <a
                            href={codeReferenceUrl(project.repoUrl, highlight.codeReference, project.secondaryRepoUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className={`inline-flex max-w-full items-start gap-2 ${textLink}`}
                          >
                            <FileCode className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                            <span className="break-all font-mono text-[13px]">{codeReferenceLabel(highlight.codeReference)}</span>
                          </a>
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {(project.evidenceNote || limitations.length > 0) && (
              <section aria-labelledby="limits-heading">
                <h2 id="limits-heading" className={sectionHeading}>{headings.limits}</h2>
                {project.evidenceNote && <p className={`mt-4 whitespace-pre-line ${body}`}>{project.evidenceNote}</p>}
                {limitations.length > 0 && (
                  <ul className={`mt-4 list-disc space-y-2 pl-5 marker:text-slate-500 ${body}`}>
                    {limitations.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                )}
              </section>
            )}
          </div>

          {/* Side rail: where the code is, other links, and the stack */}
          <aside aria-label="Links and stack" className="min-w-0 xl:sticky xl:top-[calc(var(--header-h,3.5rem)+2rem)] xl:self-start">
            <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-1">
              <div className="space-y-8">
                <div>
                  <h2 className={railHeading}>{repositories.length > 1 ? 'Repositories' : 'Repository'}</h2>
                  <ul className="mt-3 space-y-2">
                    {repositories.map(({ url, label }) => (
                      <li key={url}>
                        <a href={url} target="_blank" rel="noreferrer" className={`inline-flex max-w-full items-start gap-2 text-sm ${textLink}`}>
                          <GitBranch className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                          <span className="break-words">{label}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                {otherArtifacts.length > 0 && (
                  <div>
                    <h2 className={railHeading}>Links</h2>
                    <ul className="mt-3 space-y-2">
                      {otherArtifacts.map(({ label, url }) => (
                        <li key={url}>
                          <a href={url} target="_blank" rel="noreferrer" className={`inline-flex items-start gap-2 text-sm ${textLink}`}>
                            <ExternalLink className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                            <span>{label}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {related.length > 0 && (
                  <div>
                    <h2 className={railHeading}>Related work</h2>
                    <ul className="mt-3 space-y-3">
                      {related.map(({ label, url, note }) => (
                        <li key={url}>
                          <a href={url} target="_blank" rel="noreferrer" className={`inline-flex items-start gap-2 text-sm ${textLink}`}>
                            <ExternalLink className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                            <span>{label}</span>
                          </a>
                          {note && <p className="mt-1.5 text-sm leading-6 text-slate-400">{note}</p>}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {stackGroups.length > 0 && (
                <div>
                  <h2 className={railHeading}>Stack</h2>
                  <dl className="mt-3 space-y-4">
                    {stackGroups.map(({ label, items }) => (
                      <div key={label}>
                        <dt className="text-sm font-medium text-slate-300">{label}</dt>
                        <dd className="mt-1.5 flex flex-wrap gap-1.5">
                          {items.map((item) => (
                            <span key={item} className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-slate-300">
                              {item}
                            </span>
                          ))}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* Previous and next project */}
        {(previous || next) && (
          <nav aria-label="More projects" className="mt-16 grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-2">
            {previous ? (
              <a
                href={projectHref(previous)}
                onClick={openInPlace(previous)}
                className="group rounded-xl border border-white/10 bg-workbench-panel p-5 transition hover:border-cyan-300/40"
              >
                <span className="flex items-center gap-2 text-sm text-slate-400">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Previous
                </span>
                <span className="mt-2 block text-lg font-semibold text-white group-hover:text-cyan-100">{previous.title}</span>
              </a>
            ) : (
              <span className="hidden sm:block" />
            )}
            {next && (
              <a
                href={projectHref(next)}
                onClick={openInPlace(next)}
                className="group rounded-xl border border-white/10 bg-workbench-panel p-5 transition hover:border-cyan-300/40 sm:text-right"
              >
                <span className="flex items-center gap-2 text-sm text-slate-400 sm:justify-end">
                  Next <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="mt-2 block text-lg font-semibold text-white group-hover:text-cyan-100">{next.title}</span>
              </a>
            )}
          </nav>
        )}
      </div>
    </article>
  );
};
