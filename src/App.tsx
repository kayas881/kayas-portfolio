import React, { useState, useEffect, useRef } from 'react';
import rawProjectsData from './data/projects.generated.json';
import { Project } from './types/project';
import { TopTelemetryBar } from './components/TopTelemetryBar';
import { DomainTreeSidebar } from './components/DomainTreeSidebar';
import { ProjectStage } from './components/ProjectStage';
import { ArchitectureInspector } from './components/ArchitectureInspector';
import { SystemTopology } from './components/SystemTopology';
import { CommandPalette } from './components/CommandPalette';
import { EngineerDossierModal } from './components/EngineerDossierModal';
import { RecruiterLanding } from './components/RecruiterLanding';

export type PortfolioView = 'home' | 'workbench' | 'topology';

export interface ParsedUrlState {
  view: PortfolioView;
  project: Project;
}

/**
 * Parse URL query parameters (?project=<val>, ?view=<val>) on load or popstate.
 * Matches project case-insensitively against both slug and id across all projects.
 * Falls back safely to projects[0] and 'workbench'.
 */
export function parseUrlState(projects: Project[]): ParsedUrlState {
  if (typeof window === 'undefined') {
    return {
      view: 'home',
      project: projects[0] || ({} as Project),
    };
  }

  const params = new URLSearchParams(window.location.search);
  const viewParam = params.get('view')?.toLowerCase().trim();
  const projectParam = params.get('project')?.toLowerCase().trim();

  // 1. Resolve View (?view=topology -> 'topology', fallback -> 'workbench')
  const view: PortfolioView = viewParam === 'topology'
    ? 'topology'
    : viewParam === 'workbench' || Boolean(projectParam)
      ? 'workbench'
      : 'home';

  // 2. Resolve Project: match against slug OR id (case-insensitively)
  let matchedProject: Project | undefined;
  if (projectParam) {
    matchedProject = projects.find(
      (p) =>
        p.slug?.toLowerCase() === projectParam ||
        p.id?.toLowerCase() === projectParam ||
        p.title?.toLowerCase() === projectParam
    );
  }

  const project = matchedProject || projects[0] || ({} as Project);

  return { view, project };
}

/** Jump without animation, even though in-page links scroll smoothly. */
function jumpTo(top: number) {
  window.scrollTo({ top, left: 0, behavior: 'instant' });
}

/**
 * Restore a saved scroll position. Lazy images can leave the page too short
 * for a moment, so keep trying until the document is tall enough.
 */
function restoreScroll(top: number) {
  let attempts = 0;
  const step = () => {
    jumpTo(top);
    const reachable = document.documentElement.scrollHeight - window.innerHeight;
    if (reachable < top && attempts++ < 40) requestAnimationFrame(step);
  };
  step();
}

/** Scroll to the element named by the URL hash, again once images have loaded. */
function scrollToHash() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!document.getElementById(id)) return;
  // The section did not exist when the browser first read the URL, so it never
  // became the `:target`. Re-apply the same hash (no new history entry) so the
  // arrival outline in index.css applies on a direct visit too.
  window.location.replace(window.location.hash);
  const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
  scroll();
  if (document.readyState !== 'complete') {
    window.addEventListener('load', scroll, { once: true });
  }
}

export function App() {
  const projects = rawProjectsData as Project[];

  // Parse initial state from URL query parameters
  const [selectedProject, setSelectedProject] = useState<Project>(() => {
    return parseUrlState(projects).project;
  });
  const [currentView, setCurrentView] = useState<PortfolioView>(() => {
    return parseUrlState(projects).view;
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [inspectorCollapsed, setInspectorCollapsed] = useState(false);

  // Mobile/Tablet responsive slide-over drawers (< 1024px)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);

  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [dossierOpen, setDossierOpen] = useState(false);

  // History bookkeeping. A view or project change the visitor makes adds a
  // history entry, so Back returns to the previous view. The first render and
  // Back/Forward themselves must not add one.
  const viewRef = useRef<PortfolioView>(currentView);
  viewRef.current = currentView;
  const replaceNextUrlRef = useRef(true);
  const homeScrollRef = useRef(0);
  const pendingScrollRef = useRef<number | 'hash' | null>(
    typeof window !== 'undefined' && currentView === 'home' && window.location.hash ? 'hash' : null
  );

  const beginNavigation = () => {
    replaceNextUrlRef.current = false;
    if (viewRef.current === 'home') homeScrollRef.current = window.scrollY;
  };

  const changeView = (view: PortfolioView) => {
    beginNavigation();
    setCurrentView(view);
  };

  // Keep the URL in step with the current view and project without reloading.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams();

    if (currentView === 'home') {
      // The recruiter landing page is the clean canonical URL.
    } else if (currentView === 'topology') {
      params.set('view', 'topology');
    } else {
      // Determine project query value: preserve existing param if already matching id/slug
      const currentParams = new URLSearchParams(window.location.search);
      const currentParam = currentParams.get('project');
      const isCurrentMatch =
        currentParam &&
        (currentParam.toLowerCase().trim() === selectedProject.id?.toLowerCase() ||
          currentParam.toLowerCase().trim() === selectedProject.slug?.toLowerCase());

      const projectValue = isCurrentMatch
        ? currentParam
        : selectedProject.slug || selectedProject.id;

      if (projectValue) {
        params.set('project', projectValue);
      }

      // Preserve existing tab parameter if present and current project is active
      const currentTab = currentParams.get('tab');
      if (isCurrentMatch && currentTab) {
        params.set('tab', currentTab);
      }
    }

    const newQuery = params.toString() ? `?${params.toString()}` : '';
    const hash = currentView === 'home' ? window.location.hash : '';
    const newUrl = `${window.location.pathname}${newQuery}${hash}`;

    if (window.location.search !== newQuery || window.location.hash !== hash) {
      if (replaceNextUrlRef.current) {
        window.history.replaceState(null, '', newUrl);
      } else {
        window.history.pushState(null, '', newUrl);
      }
    }
    replaceNextUrlRef.current = false;
  }, [currentView, selectedProject.id, selectedProject.slug]);

  useEffect(() => {
    if (currentView === 'home') {
      document.title = 'Ayan Salmani (Kayas) · Software Engineer · Full-stack & Applied AI';
    } else if (currentView === 'topology') {
      document.title = 'System Topology · Ayan Salmani';
    } else {
      document.title = `${selectedProject.title} · Engineering Workbench`;
    }
  }, [currentView, selectedProject.title]);

  // Each primary view is a document-level destination, so a new view opens at
  // the top. Two exceptions: a section link such as /#experience opens at that
  // section, and Back to the overview returns to where the visitor left it.
  useEffect(() => {
    const pending = pendingScrollRef.current;
    // Cleared after this tick so React's development double-run sees it too.
    queueMicrotask(() => {
      pendingScrollRef.current = null;
    });

    if (pending === 'hash') {
      scrollToHash();
    } else if (typeof pending === 'number') {
      restoreScroll(pending);
    } else {
      jumpTo(0);
    }
  }, [currentView, selectedProject.id]);

  // Browser Back/Forward
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handlePopState = () => {
      const parsed = parseUrlState(projects);
      replaceNextUrlRef.current = true;
      if (parsed.view === 'home' && viewRef.current !== 'home') {
        pendingScrollRef.current = window.location.hash ? 'hash' : homeScrollRef.current;
      }
      setCurrentView(parsed.view);
      // Only a project URL names a project. Keep the last one otherwise, so
      // reopening the workbench shows what the visitor was reading.
      if (parsed.view === 'workbench') setSelectedProject(parsed.project);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [projects]);

  // Global keyboard shortcut for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelectProject = (project: Project) => {
    beginNavigation();
    setSelectedProject(project);
    setCurrentView('workbench');
    setMobileSidebarOpen(false); // auto-close mobile left drawer on selection
  };

  const handleSelectFromTopology = (project: Project) => {
    beginNavigation();
    setSelectedProject(project);
    setCurrentView('workbench');
  };

  const liveProjectsCount = projects.filter((p) => p.presentationMode === 'LIVE_EMBED' || p.liveUrl).length;

  return (
    <div className="min-h-screen bg-obsidian text-slate-100 flex flex-col font-sans">
      {/* Top Telemetry & Global Controls */}
      <TopTelemetryBar
        currentView={currentView}
        onViewChange={changeView}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        onOpenDossier={() => setDossierOpen(true)}
        projectCount={projects.length}
        liveCount={liveProjectsCount}
        onOpenMobileSidebar={() => {
          setMobileSidebarOpen(true);
          setMobileInspectorOpen(false);
        }}
        onOpenMobileInspector={() => {
          setMobileInspectorOpen(true);
          setMobileSidebarOpen(false);
        }}
      />

      {/* Mobile/Tablet Backdrop Overlays (< 1024px) */}
      {(mobileSidebarOpen || mobileInspectorOpen) && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => {
            setMobileSidebarOpen(false);
            setMobileInspectorOpen(false);
          }}
        />
      )}

      {/* Main View Area */}
      <main className="flex-1 min-w-0 flex relative overflow-x-clip">
        {currentView === 'home' ? (
          <RecruiterLanding
            projects={projects}
            onSelectProject={handleSelectProject}
            onOpenWorkbench={() => changeView('workbench')}
            onOpenTopology={() => changeView('topology')}
          />
        ) : currentView === 'workbench' ? (
          <>
            {/* Left Domain Tree Sidebar (Desktop inline, Mobile slide-over drawer) */}
            <div
              className={`
                lg:sticky lg:top-14 lg:flex lg:z-20 lg:self-start
                fixed inset-y-0 left-0 z-50 transition-transform duration-300 ease-in-out
                ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
              `}
            >
              <DomainTreeSidebar
                projects={projects}
                selectedProject={selectedProject}
                onSelectProject={handleSelectProject}
                isCollapsed={sidebarCollapsed && !mobileSidebarOpen}
                onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
                onCloseMobile={() => setMobileSidebarOpen(false)}
              />
            </div>

            {/* Central Polymorphic Project Stage (Full width on mobile/tablet) */}
            <div className="flex-1 w-full min-w-0 flex flex-col relative">
              <ProjectStage
                project={selectedProject}
                onSelectLinkedProject={(projectKey) => {
                  const linked = projects.find(
                    (item) => item.id === projectKey || item.slug === projectKey
                  );
                  if (linked) handleSelectProject(linked);
                }}
              />
            </div>

            {/* Right Under-the-Hood Inspector (Desktop inline, Mobile slide-over drawer) */}
            <div
              className={`
                lg:sticky lg:top-14 lg:flex lg:z-20 lg:self-start
                fixed inset-y-0 right-0 z-50 transition-transform duration-300 ease-in-out
                ${mobileInspectorOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
              `}
            >
              <ArchitectureInspector
                project={selectedProject}
                isCollapsed={inspectorCollapsed && !mobileInspectorOpen}
                onToggleCollapse={() => setInspectorCollapsed((prev) => !prev)}
                onCloseMobile={() => setMobileInspectorOpen(false)}
              />
            </div>
          </>
        ) : (
          /* System Topology Graph View */
          <SystemTopology
            projects={projects}
            onSelectProject={handleSelectFromTopology}
          />
        )}
      </main>

      {/* Global Cmd+K Command Palette Modal */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        projects={projects}
        onSelectProject={handleSelectProject}
        onSwitchView={changeView}
        onOpenDossier={() => setDossierOpen(true)}
      />

      {/* Recruiter & Engineer Dossier Drawer */}
      <EngineerDossierModal
        isOpen={dossierOpen}
        onClose={() => setDossierOpen(false)}
        projects={projects}
        onSelectProject={handleSelectProject}
        onSwitchView={changeView}
      />
    </div>
  );
}

export default App;
