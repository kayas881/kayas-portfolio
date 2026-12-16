import React from 'react';
import { Project } from '../types/project';
import { formatAsOf, STACK_GROUPS } from '../lib/labels';
import { GitBranch, ExternalLink, ChevronRight, ChevronLeft, X } from 'lucide-react';

interface ArchitectureInspectorProps {
  project: Project;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onCloseMobile?: () => void;
}

const sectionHeading = 'text-[11px] font-semibold uppercase tracking-wider text-slate-400';
const repoLink =
  'flex items-center justify-between p-2 rounded bg-obsidian border border-white/10 hover:border-cyan-400/40 hover:bg-white/5 text-slate-200 transition-all font-mono text-xs group';

/** Right-hand panel of the workbench: repositories, results and stack for the open project. */
export const ArchitectureInspector: React.FC<ArchitectureInspectorProps> = ({
  project,
  isCollapsed,
  onToggleCollapse,
  onCloseMobile,
}) => {
  if (isCollapsed) {
    return (
      <aside className="w-12 bg-workbench-panel border-hairline-l flex flex-col items-center py-3 select-none z-20 flex-shrink-0 h-full lg:h-[calc(100vh-3.5rem)] overflow-y-auto">
        <button
          onClick={onToggleCollapse}
          className="p-2 rounded-md hover:bg-white/5 text-slate-400 hover:text-white transition-all mb-4"
          title="Show project details"
          aria-label="Show project details"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="writing-vertical text-[11px] tracking-widest text-slate-500 uppercase rotate-180 py-4">
          Details
        </div>
      </aside>
    );
  }

  const repos = [
    { url: project.repoUrl, label: project.repoUrl.replace('https://github.com/', '') },
    ...(project.secondaryRepoUrl
      ? [{
          url: project.secondaryRepoUrl,
          label: project.secondaryRepoLabel || project.secondaryRepoUrl.replace('https://github.com/', ''),
        }]
      : []),
  ];
  const stackGroups = STACK_GROUPS
    .map(({ key, label }) => ({ label, items: project.techStack[key] }))
    .filter(({ items }) => items.length > 0);

  return (
    <aside className="w-80 sm:w-96 max-w-[85vw] lg:w-96 bg-workbench-panel border-hairline-l flex flex-col h-full lg:h-[calc(100vh-3.5rem)] select-none z-20 flex-shrink-0 shadow-2xl lg:shadow-none">
      <div className="h-12 border-hairline-b px-4 flex items-center justify-between bg-workbench-panel/95 z-10 flex-shrink-0">
        <h2 className="text-xs font-semibold text-slate-200">Project details</h2>
        <div className="flex items-center gap-1">
          <button
            onClick={onToggleCollapse}
            className="hidden lg:block p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-all"
            title="Hide project details"
            aria-label="Hide project details"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-all"
              title="Close project details"
              aria-label="Close project details"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs font-sans">
        {/* What the project is, and where the code lives */}
        <div className="space-y-2.5 pb-4 border-b border-white/10">
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
            <span>{project.category}</span>
            <span>{project.year}</span>
          </div>

          <h3 className="text-sm font-semibold text-white tracking-tight">{project.title}</h3>
          <p className="text-xs text-slate-300 leading-relaxed">{project.tagline}</p>

          <div className="space-y-1.5 pt-1">
            {repos.map(({ url, label }) => (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer" className={repoLink}>
                <span className="flex items-center gap-2 truncate pr-2">
                  <GitBranch className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </span>
                <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-cyan-300 transition-colors flex-shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        {/* Results appear only when the project data states how each was measured. */}
        {project.results && project.results.length > 0 && (
          <div className="space-y-2">
            <h3 className={sectionHeading}>Results</h3>
            <div className="grid grid-cols-2 gap-2">
              {project.results.map((result) => (
                <div key={`${result.label}-${result.value}`} className="p-2.5 rounded bg-obsidian border border-white/5 flex flex-col justify-between">
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold leading-tight">{result.label}</div>
                  <div className="text-[12px] text-slate-200 font-medium leading-snug break-words mt-1">{result.value}</div>
                  <div className="mt-1 text-[10px] leading-snug text-slate-500">{result.method}{result.conditions ? ` · ${result.conditions}` : ''}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Use by other people. Each figure links to where it was read. */}
        {project.traction && project.traction.length > 0 && (
          <div className="space-y-2">
            <h3 className={sectionHeading}>Outside use</h3>
            <ul className="space-y-1.5">
              {project.traction.map(({ label, value, asOf, sourceUrl }) => (
                <li key={`${label}-${sourceUrl}`} className="p-2.5 rounded bg-obsidian border border-white/5">
                  <div className="flex items-baseline justify-between gap-3">
                    <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="min-w-0 truncate text-cyan-300 underline decoration-cyan-400/30 underline-offset-2 hover:text-cyan-100">
                      {label}
                    </a>
                    <span className="flex-shrink-0 font-medium text-slate-200">{value}</span>
                  </div>
                  <div className="mt-1 text-[10px] text-slate-500">Read {formatAsOf(asOf)}</div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {project.related && project.related.length > 0 && (
          <div className="space-y-2">
            <h3 className={sectionHeading}>Related work</h3>
            <ul className="space-y-1.5">
              {project.related.map(({ label, url, note }) => (
                <li key={url} className="p-2.5 rounded bg-obsidian border border-white/5">
                  <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-cyan-300 underline decoration-cyan-400/30 underline-offset-2 hover:text-cyan-100">
                    {label} <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                  {note && <p className="mt-1 leading-relaxed text-slate-400">{note}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}

        {stackGroups.length > 0 && (
          <div className="space-y-3">
            <h3 className={sectionHeading}>Stack</h3>
            <div className="space-y-2.5">
              {stackGroups.map(({ label, items }) => (
                <div key={label} className="p-2.5 rounded-lg bg-obsidian border border-white/5 space-y-1.5">
                  <div className="text-[11px] font-medium text-slate-400">{label}</div>
                  <div className="flex flex-wrap gap-1">
                    {items.map((item) => (
                      <span key={item} className="px-2 py-0.5 rounded bg-white/5 border border-white/10 font-mono text-[11px] text-slate-300">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
