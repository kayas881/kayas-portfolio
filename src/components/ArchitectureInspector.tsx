import React from 'react';
import { Project } from '../types/project';
import { 
  GitBranch, 
  ExternalLink, 
  Layers, 
  Server, 
  Cpu, 
  Cloud, 
  Code2, 
  ChevronRight, 
  Activity, 
  Sparkles,
  ChevronLeft,
  X
} from 'lucide-react';

interface ArchitectureInspectorProps {
  project: Project;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onCloseMobile?: () => void;
}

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
          title="Expand Architecture Inspector"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="writing-vertical text-[11px] font-mono tracking-widest text-slate-500 uppercase rotate-180 py-4">
          Telemetry Inspector
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-80 sm:w-96 max-w-[85vw] lg:w-96 bg-workbench-panel border-hairline-l flex flex-col h-full lg:h-[calc(100vh-3.5rem)] select-none z-20 flex-shrink-0 shadow-2xl lg:shadow-none">
      {/* Inspector Header */}
      <div className="h-12 border-hairline-b px-4 flex items-center justify-between bg-workbench-panel/95 z-10 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4 text-accent-indigo" />
          <span className="text-xs font-mono font-semibold text-slate-200 tracking-wide uppercase">
            Under-The-Hood Inspector
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={onToggleCollapse}
            className="hidden lg:block p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-all"
            title="Collapse Inspector"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-all"
              title="Close Specs Drawer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Inspector Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs font-sans">
        {/* Project Header Hook & Repos */}
        <div className="space-y-2.5 pb-4 border-b border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-accent-emerald font-semibold">
              {project.category}
            </span>
            <span className="text-[10px] font-mono text-slate-400 px-1.5 py-0.5 rounded bg-white/5 border border-white/10">
              Est. {project.year}
            </span>
          </div>

          <h2 className="text-sm font-semibold text-white tracking-tight">
            {project.title}
          </h2>

          <p className="text-xs text-slate-300 leading-relaxed font-mono">
            {project.tagline}
          </p>

          {/* Repositories */}
          <div className="space-y-1.5 pt-1">
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-2 rounded bg-obsidian border border-white/10 hover:border-accent-indigo/50 hover:bg-white/5 text-slate-300 transition-all font-mono text-xs group"
            >
              <div className="flex items-center gap-2 truncate pr-2">
                <GitBranch className="w-3.5 h-3.5 text-accent-indigo group-hover:text-accent-cyan transition-colors flex-shrink-0" />
                <span className="truncate text-slate-200">{project.repoUrl.replace('https://github.com/', '')}</span>
              </div>
              <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-white transition-colors flex-shrink-0" />
            </a>

            {project.secondaryRepoUrl && (
              <a
                href={project.secondaryRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2 rounded bg-obsidian border border-white/10 hover:border-accent-cyan/50 hover:bg-white/5 text-slate-300 transition-all font-mono text-xs group"
              >
                <div className="flex items-center gap-2 truncate pr-2">
                  <GitBranch className="w-3.5 h-3.5 text-accent-cyan flex-shrink-0" />
                  <span className="truncate text-slate-200">
                    {project.secondaryRepoLabel || project.secondaryRepoUrl.replace('https://github.com/', '')}
                  </span>
                </div>
                <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-white transition-colors flex-shrink-0" />
              </a>
            )}
          </div>
        </div>

        {/* Results require an explicit method in the canonical project data. */}
        {project.results && project.results.length > 0 && (
          <div className="space-y-2">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
              <Activity className="w-3 h-3 text-accent-cyan" />
              <span>Measured observations</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {project.results.map((result) => (
                <div key={`${result.label}-${result.value}`} className="p-2.5 rounded bg-obsidian border border-white/5 font-mono flex flex-col justify-between">
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold leading-tight">{result.label}</div>
                  <div className="text-[12px] text-slate-200 font-medium leading-snug break-words mt-1">{result.value}</div>
                  <div className="mt-1 text-[10px] leading-snug text-slate-500">{result.method}{result.conditions ? ` · ${result.conditions}` : ''}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Implementation stack */}
        <div className="space-y-3">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-accent-emerald" />
            <span>Implementation stack</span>
          </div>

          <div className="space-y-2.5 font-mono text-xs">
            {/* Frontend */}
            <div className="p-2.5 rounded-lg bg-obsidian border border-white/5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-medium">
                <Layers className="w-3 h-3 text-accent-cyan" />
                <span>Frontend Layer</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {project.techStack.frontend.map((item, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[11px] text-slate-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Backend */}
            <div className="p-2.5 rounded-lg bg-obsidian border border-white/5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-medium">
                <Server className="w-3 h-3 text-accent-indigo" />
                <span>Backend & APIs</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {project.techStack.backend.map((item, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[11px] text-slate-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* AI & Data */}
            <div className="p-2.5 rounded-lg bg-obsidian border border-white/5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-medium">
                <Cpu className="w-3 h-3 text-accent-emerald" />
                <span>AI, Models & Data</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {project.techStack.aiData.map((item, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Infrastructure */}
            <div className="p-2.5 rounded-lg bg-obsidian border border-white/5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-medium">
                <Cloud className="w-3 h-3 text-accent-amber" />
                <span>Infrastructure & CI/CD</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {project.techStack.infrastructure.map((item, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[11px] text-slate-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
