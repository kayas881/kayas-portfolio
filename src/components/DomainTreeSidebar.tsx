import React, { useState } from 'react';
import { Project, ProjectCategory } from '../types/project';
import { 
  Folder, 
  FolderOpen, 
  Globe, 
  Video, 
  Image as ImageIcon, 
  ChevronRight, 
  ChevronDown, 
  SlidersHorizontal,
  ChevronLeft,
  Layers,
  Cpu,
  Smartphone,
  Activity,
  Database,
  X
} from 'lucide-react';

interface DomainTreeSidebarProps {
  projects: Project[];
  selectedProject: Project;
  onSelectProject: (project: Project) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onCloseMobile?: () => void;
}

const DOMAIN_ICONS: Record<ProjectCategory, React.ElementType> = {
  'Full-Stack Platforms': Layers,
  'Mobile Systems & Tools': Smartphone,
  'Autonomous & AI Systems': Cpu,
  'OS & Monitoring Interfaces': Activity,
  'Data Science & ML Infrastructure': Database,
};

const DOMAIN_ORDER: ProjectCategory[] = [
  'Full-Stack Platforms',
  'Mobile Systems & Tools',
  'Autonomous & AI Systems',
  'OS & Monitoring Interfaces',
  'Data Science & ML Infrastructure',
];

export const DomainTreeSidebar: React.FC<DomainTreeSidebarProps> = ({
  projects,
  selectedProject,
  onSelectProject,
  isCollapsed,
  onToggleCollapse,
  onCloseMobile,
}) => {
  const [collapsedDomains, setCollapsedDomains] = useState<Record<string, boolean>>({});
  const [filterQuery, setFilterQuery] = useState('');

  const toggleDomain = (domain: string) => {
    setCollapsedDomains((prev) => ({
      ...prev,
      [domain]: !prev[domain],
    }));
  };

  // The filter searches everything a visitor might type: the project's name,
  // its domain, and every technology listed in its stack.
  const query = filterQuery.trim().toLowerCase();
  const matchesFilter = (p: Project) =>
    query === '' ||
    [
      p.title,
      p.category,
      p.techStack.primaryLanguage,
      ...p.techStack.frontend,
      ...p.techStack.backend,
      ...p.techStack.aiData,
      ...p.techStack.infrastructure,
    ].some((value) => value.toLowerCase().includes(query));

  // Group projects by category
  const groupedProjects = DOMAIN_ORDER.reduce<Record<ProjectCategory, Project[]>>(
    (acc, domain) => {
      acc[domain] = projects
        .filter((p) => p.category === domain && matchesFilter(p))
        .sort((a, b) => {
          if (a.id === 'dental-system-management' && b.id === 'raceos') return -1;
          if (a.id === 'raceos' && b.id === 'dental-system-management') return 1;
          return 0;
        });
      return acc;
    },
    {} as Record<ProjectCategory, Project[]>
  );

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case 'LIVE_EMBED':
        return <Globe className="w-3 h-3 text-accent-emerald" />;
      case 'VIDEO_DEMO':
        return <Video className="w-3 h-3 text-accent-indigo" />;
      case 'SCREENSHOT_GALLERY':
        return <ImageIcon className="w-3 h-3 text-accent-cyan" />;
      default:
        return null;
    }
  };

  const getModeBadgeClass = (mode: string) => {
    switch (mode) {
      case 'LIVE_EMBED':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'VIDEO_DEMO':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'SCREENSHOT_GALLERY':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      default:
        return 'bg-white/5 text-slate-400 border-white/10';
    }
  };

  if (isCollapsed) {
    return (
      <aside className="w-14 bg-workbench-panel border-hairline-r flex flex-col items-center py-3 select-none z-20 h-full lg:h-[calc(100vh-3.5rem)] overflow-y-auto">
        <button
          onClick={onToggleCollapse}
          className="p-2 rounded-md hover:bg-white/5 text-slate-400 hover:text-white transition-all mb-4"
          title="Expand Project Tree Sidebar"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <div className="flex flex-col space-y-3 w-full px-2">
          {projects.map((p) => {
            const isSelected = p.id === selectedProject.id;
            return (
              <button
                key={p.id}
                onClick={() => onSelectProject(p)}
                className={`w-10 h-10 rounded-md flex items-center justify-center font-mono text-xs font-semibold border transition-all ${
                  isSelected
                    ? 'bg-workbench-card border-accent-emerald/40 text-emerald-400 shadow-glow-emerald'
                    : 'bg-obsidian/60 border-white/5 text-slate-400 hover:text-white hover:border-white/10'
                }`}
                title={`${p.title} (${p.category})`}
              >
                {p.title.charAt(0)}
              </button>
            );
          })}
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-80 sm:w-96 max-w-[85vw] lg:w-80 bg-workbench-panel border-hairline-r flex flex-col h-full lg:h-[calc(100vh-3.5rem)] select-none z-20 flex-shrink-0 shadow-2xl lg:shadow-none">
      {/* Sidebar Header & Quick Filter */}
      <div className="p-3 border-hairline-b">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-xs font-mono font-medium text-slate-300 uppercase tracking-wider">
            <SlidersHorizontal className="w-3.5 h-3.5 text-accent-cyan" />
            <span>Architecture Tree</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={onToggleCollapse}
              className="hidden lg:block p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-all"
              title="Collapse Sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {onCloseMobile && (
              <button
                onClick={onCloseMobile}
                className="lg:hidden p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-all"
                title="Close Projects Drawer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <input
          type="text"
          value={filterQuery}
          onChange={(e) => setFilterQuery(e.target.value)}
          placeholder="Filter tree (e.g. React, Python)..."
          className="w-full px-2.5 py-1.5 rounded bg-obsidian border border-white/10 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-accent-cyan/50 font-mono"
        />
      </div>

      {/* Domain Groups & Projects List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-3">
        {DOMAIN_ORDER.map((domain) => {
          const domainProjects = groupedProjects[domain] || [];
          if (domainProjects.length === 0 && query !== '') return null;

          const isDomainCollapsed = collapsedDomains[domain];
          const Icon = DOMAIN_ICONS[domain] || Folder;

          return (
            <div key={domain} className="space-y-1">
              <button
                onClick={() => toggleDomain(domain)}
                className="w-full flex items-center justify-between px-2 py-1.5 rounded hover:bg-white/5 text-xs text-slate-300 font-medium transition-all group"
              >
                <div className="flex items-center gap-2 flex-1 min-w-0 pr-2">
                  <span className="text-slate-500 group-hover:text-slate-300 transition-colors flex-shrink-0">
                    {isDomainCollapsed ? (
                      <ChevronRight className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </span>
                  <Icon className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span className="tracking-tight font-sans text-xs text-left leading-tight">{domain}</span>
                </div>
                <span className="font-mono text-[10px] text-slate-500 px-1.5 py-0.5 rounded bg-white/5 flex-shrink-0">
                  {domainProjects.length}
                </span>
              </button>

              {!isDomainCollapsed && (
                <div className="pl-3.5 space-y-1 border-l border-white/5 ml-3">
                  {domainProjects.map((project) => {
                    const isSelected = project.id === selectedProject.id;
                    return (
                      <button
                        key={project.id}
                        onClick={() => onSelectProject(project)}
                        className={`w-full flex items-start justify-between px-2.5 py-2 rounded-md text-left transition-all ${
                          isSelected
                            ? 'bg-workbench-card border border-white/15 text-white shadow-sm'
                            : 'hover:bg-white/5 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <div className="flex-1 min-w-0 pr-2">
                          <div className="text-xs font-medium tracking-tight leading-snug break-words text-slate-200">
                            {project.title}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 flex items-center gap-1.5 mt-0.5">
                            <span>{project.techStack.primaryLanguage}</span>
                            <span>•</span>
                            <span>{project.year}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono border ${getModeBadgeClass(
                              project.presentationMode
                            )}`}
                            title={`Presentation Mode: ${project.presentationMode}`}
                          >
                            {getModeIcon(project.presentationMode)}
                            <span className="hidden sm:inline">
                              {project.presentationMode === 'LIVE_EMBED'
                                ? 'LIVE'
                                : project.presentationMode === 'VIDEO_DEMO'
                                ? 'DEMO'
                                : 'SHOTS'}
                            </span>
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Status Footnote */}
      <div className="p-3 border-hairline-t bg-obsidian/40 text-[11px] font-mono text-slate-500 flex items-center justify-between">
        <span>{projects.length} projects indexed</span>
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-slate-400">
          Data-driven
        </span>
      </div>
    </aside>
  );
};
