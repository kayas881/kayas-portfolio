import React from 'react';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import type { CaseStudy, CaseStudyBlock, InlineNode } from '../types/caseStudy';
import type { Project } from '../types/project';
import { demoFor, ListeningDemo } from './ListeningDemo';

interface CaseStudyPageProps {
  study: CaseStudy;
  /** The project this study is about. */
  project?: Project;
  /** The study after this one, offered at the end. After the last comes the first. */
  nextStudy?: CaseStudy;
  onOpenProject: (projectKey: string) => void;
  onOpenCaseStudy: (slug: string) => void;
  onBackToOverview: () => void;
}

const textLink = 'text-cyan-300 underline decoration-cyan-400/40 underline-offset-4 hover:text-cyan-100';

export const caseStudyHref = (slug: string) => `/?case=${encodeURIComponent(slug)}`;

/** A normal click switches view in place; modified clicks keep their browser meaning. */
const inPlace = (action: () => void) => (event: React.MouseEvent) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
  event.preventDefault();
  action();
};

export const CaseStudyPage: React.FC<CaseStudyPageProps> = ({
  study,
  project,
  nextStudy,
  onOpenProject,
  onOpenCaseStudy,
  onBackToOverview,
}) => {
  const renderInline = (nodes: InlineNode[]) =>
    nodes.map((node, index) => {
      switch (node.type) {
        case 'strong':
          return <strong key={index} className="font-semibold text-white">{node.text}</strong>;
        case 'em':
          return <em key={index}>{node.text}</em>;
        case 'code':
          return (
            <code key={index} className="break-words rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-[0.86em] text-slate-200">
              {node.text}
            </code>
          );
        case 'link': {
          // The icon stays on the same line as the link's last word.
          const cut = node.text.lastIndexOf(' ') + 1;
          return (
            <a key={index} href={node.href} target="_blank" rel="noreferrer" className={textLink}>
              {node.text.slice(0, cut)}
              <span className="whitespace-nowrap">
                {node.text.slice(cut)}
                <ExternalLink className="ml-1 inline h-3.5 w-3.5 align-[-0.125em]" aria-hidden="true" />
              </span>
            </a>
          );
        }
        case 'project':
          return (
            <a
              key={index}
              href={`/?project=${encodeURIComponent(node.project)}`}
              onClick={inPlace(() => onOpenProject(node.project))}
              className={textLink}
            >
              {node.text}
            </a>
          );
        default:
          return <React.Fragment key={index}>{node.text}</React.Fragment>;
      }
    });

  const renderBlocks = (blocks: CaseStudyBlock[], compact = false): React.ReactNode =>
    blocks.map((block, index) => {
      const gap = index === 0 ? '' : compact ? 'mt-3' : 'mt-5';
      switch (block.type) {
        case 'heading':
          return block.level === 2 ? (
            <h2 key={index} id={block.id} className="case-heading mt-14 text-2xl font-semibold tracking-tight text-white">
              {block.text}
            </h2>
          ) : (
            <h3 key={index} id={block.id} className="case-heading mt-8 text-lg font-semibold text-white">
              {block.text}
            </h3>
          );
        case 'paragraph':
          return <p key={index} className={gap}>{renderInline(block.content)}</p>;
        case 'list': {
          const List = block.ordered ? 'ol' : 'ul';
          return (
            <List key={index} className={`${gap} space-y-2 pl-6 marker:text-slate-500 ${block.ordered ? 'list-decimal' : 'list-disc'}`}>
              {block.items.map((item, itemIndex) => <li key={itemIndex} className="pl-1">{renderInline(item)}</li>)}
            </List>
          );
        }
        case 'figure':
          // Wider than the text on large screens, so chart labels stay readable.
          return (
            <figure key={index} className="mt-8 lg:-mx-36">
              <a href={block.src} target="_blank" rel="noreferrer" className="block rounded-lg outline-offset-4">
                <img
                  src={block.src}
                  alt={block.alt}
                  width={block.width}
                  height={block.height}
                  loading="lazy"
                  className="h-auto w-full rounded-lg border border-white/10"
                />
                <span className="sr-only">Open the figure at full size in a new tab</span>
              </a>
              {block.caption && (
                <figcaption className="mx-auto mt-3 max-w-[33rem] text-sm leading-6 text-slate-400">
                  {block.caption} <span className="lg:hidden">Tap the figure to open it at full size.</span>
                </figcaption>
              )}
            </figure>
          );
        case 'demo': {
          const demo = demoFor(study.projectId);
          // A little wider than the text, like the figures.
          return demo ? (
            <div key={index} className="mt-8 text-base lg:-mx-16">
              <ListeningDemo demo={demo} headingLevel={3} />
            </div>
          ) : null;
        }
        case 'evidence':
          return (
            <aside key={index} className="mt-6 rounded-lg border border-white/10 bg-workbench-panel px-4 py-3 text-[15px] leading-7 text-slate-300 sm:px-5">
              {renderBlocks(block.blocks, true)}
            </aside>
          );
      }
    });

  return (
    <article className="w-full min-w-0 bg-obsidian">
      {/* One reading column: about 70 characters to a line at 17px. */}
      <div className="mx-auto max-w-[36rem] px-5 pb-20 pt-10 sm:px-6 lg:pt-14">
        <header>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Case study <span aria-hidden="true">·</span> {study.minutes} minute read
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl sm:leading-tight">
            {study.title}
          </h1>
          <p className="mt-5 text-lg leading-8 text-slate-300">{study.summary}</p>
          {project && (
            <p className="mt-5 text-[15px] text-slate-400">
              About{' '}
              <a
                href={`/?project=${encodeURIComponent(project.slug || project.id)}`}
                onClick={inPlace(() => onOpenProject(project.id))}
                className={textLink}
              >
                {project.title}
              </a>
            </p>
          )}
        </header>

        <div className="case-body mt-2 text-[17px] leading-8 text-slate-300">{renderBlocks(study.blocks)}</div>

        <nav aria-label="Where to go next" className="mt-16 grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-2">
          {project ? (
            <a
              href={`/?project=${encodeURIComponent(project.slug || project.id)}`}
              onClick={inPlace(() => onOpenProject(project.id))}
              className="group rounded-xl border border-white/10 bg-workbench-panel p-5 transition hover:border-cyan-300/40"
            >
              <span className="flex items-center gap-2 text-sm text-slate-400">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> The project
              </span>
              <span className="mt-2 block text-lg font-semibold text-white group-hover:text-cyan-100">{project.title}</span>
            </a>
          ) : (
            <a
              href="/"
              onClick={inPlace(onBackToOverview)}
              className="group rounded-xl border border-white/10 bg-workbench-panel p-5 transition hover:border-cyan-300/40"
            >
              <span className="flex items-center gap-2 text-sm text-slate-400">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
              </span>
              <span className="mt-2 block text-lg font-semibold text-white group-hover:text-cyan-100">Overview</span>
            </a>
          )}
          {nextStudy && (
            <a
              href={caseStudyHref(nextStudy.slug)}
              onClick={inPlace(() => onOpenCaseStudy(nextStudy.slug))}
              className="group rounded-xl border border-white/10 bg-workbench-panel p-5 transition hover:border-cyan-300/40 sm:text-right"
            >
              <span className="flex items-center gap-2 text-sm text-slate-400 sm:justify-end">
                Next case study <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="mt-2 block text-lg font-semibold text-white group-hover:text-cyan-100">{nextStudy.title}</span>
            </a>
          )}
        </nav>
      </div>
    </article>
  );
};
