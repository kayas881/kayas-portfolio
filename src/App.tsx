import React, { useState, useEffect, useRef } from 'react';
import rawProjectsData from './data/projects.generated.json';
import rawCaseStudies from './data/caseStudies.generated.json';
import { Project } from './types/project';
import type { CaseStudy } from './types/caseStudy';
import { TopTelemetryBar } from './components/TopTelemetryBar';
import { DomainTreeSidebar } from './components/DomainTreeSidebar';
import { ProjectPage } from './components/ProjectPage';
import { CaseStudyPage } from './components/CaseStudyPage';
import { StackMap } from './components/StackMap';
import { CommandPalette } from './components/CommandPalette';
import { RecruiterLanding } from './components/RecruiterLanding';
import { projectsInListOrder } from './lib/projectOrder';

export type PortfolioView = 'home' | 'workbench' | 'stack' | 'case';

const caseStudies = rawCaseStudies as CaseStudy[];

export interface ParsedUrlState {
  view: PortfolioView;
  project: Project;
  /** Set when the URL names a case study (?case=<slug>). */
  caseSlug: string | null;
}

/**
 * Parse URL query parameters (?project=<val>, ?view=<val>, ?case=<val>) on load or popstate.
 * Matches project case-insensitively against both slug and id across all projects.
 * Falls back safely to projects[0] and 'workbench'.
 */
export function parseUrlState(projects: Project[]): ParsedUrlState {
  if (typeof window === 'undefined') {
    return {
      view: 'home',
      project: projects[0] || ({} as Project),
      caseSlug: null,
    };
  }

  const params = new URLSearchParams(window.location.search);
  const viewParam = params.get('view')?.toLowerCase().trim();
  const projectParam = params.get('project')?.toLowerCase().trim();

  // 1. Resolve View. ?view=stack is the Stack map; ?view=topology is its old address and still works.
  const caseParam = params.get('case')?.toLowerCase().trim();
  const caseSlug = caseStudies.find((study) => study.slug === caseParam)?.slug ?? null;

  const view: PortfolioView = viewParam === 'stack' || viewParam === 'topology'
    ? 'stack'
    : caseSlug
      ? 'case'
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

  return { view, project, caseSlug };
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
  const [caseSlug, setCaseSlug] = useState<string | null>(() => parseUrlState(projects).caseSlug);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Below 1024px the project list is a slide-over drawer.
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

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
    } else if (currentView === 'stack') {
      params.set('view', 'stack');
    } else if (currentView === 'case') {
      if (caseSlug) params.set('case', caseSlug);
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
  }, [currentView, selectedProject.id, selectedProject.slug, caseSlug]);

  useEffect(() => {
    if (currentView === 'home') {
      document.title = 'Ayan Salmani (Kayas) · Software Engineer · Full-stack & Applied AI';
    } else if (currentView === 'stack') {
      document.title = 'Stack map · Ayan Salmani';
    } else if (currentView === 'case') {
      const study = caseStudies.find((item) => item.slug === caseSlug);
      document.title = `${study?.title ?? 'Case study'} · Ayan Salmani`;
    } else {
      document.title = `${selectedProject.title} · Ayan Salmani`;
    }
  }, [currentView, selectedProject.title, caseSlug]);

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
  }, [currentView, selectedProject.id, caseSlug]);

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
      if (parsed.view === 'case') setCaseSlug(parsed.caseSlug);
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

  const handleOpenCaseStudy = (slug: string) => {
    beginNavigation();
    setCaseSlug(slug);
    setCurrentView('case');
  };

  const openProjectByKey = (projectKey: string) => {
    const linked = projects.find((item) => item.id === projectKey || item.slug === projectKey);
    if (linked) handleSelectProject(linked);
  };

  const openStudy = caseStudies.find((study) => study.slug === caseSlug);
  const listOrder = projectsInListOrder(projects);
  const selectedIndex = listOrder.findIndex((item) => item.id === selectedProject.id);

  return (
    <div className="min-h-screen bg-obsidian text-slate-100 flex flex-col font-sans">
      {/* First stop for keyboard users: jumps past the header and the project list. */}
      <a
        href="#main"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault();
          const target = document.querySelector<HTMLElement>('main article') ?? document.querySelector<HTMLElement>('main');
          if (!target) return;
          target.tabIndex = -1;
          target.style.outline = 'none';
          target.focus({ preventScroll: true });
          target.scrollIntoView({ block: 'start', behavior: 'instant' });
        }}
      >
        Skip to content
      </a>
      {/* Header: identity, view switcher, résumé, search */}
      <TopTelemetryBar
        currentView={currentView}
        onViewChange={changeView}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
      />

      {/* Backdrop behind the project list drawer (< 1024px) */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Main View Area */}
      <main id="main" className="flex-1 min-w-0 flex relative overflow-x-clip">
        {currentView === 'home' ? (
          <RecruiterLanding
            projects={projects}
            caseStudies={caseStudies}
            onSelectProject={handleSelectProject}
            onOpenCaseStudy={handleOpenCaseStudy}
          />
        ) : currentView === 'case' && openStudy ? (
          <CaseStudyPage
            study={openStudy}
            project={projects.find((item) => item.id === openStudy.projectId)}
            nextStudy={caseStudies.length > 1 ? caseStudies[(caseStudies.indexOf(openStudy) + 1) % caseStudies.length] : undefined}
            onOpenProject={openProjectByKey}
            onOpenCaseStudy={handleOpenCaseStudy}
            onBackToOverview={() => changeView('home')}
          />
        ) : currentView === 'workbench' ? (
          <>
            {/* Project list (inline on desktop, slide-over drawer on small screens) */}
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

            {/* The open project */}
            <div className="flex-1 w-full min-w-0 flex flex-col relative">
              <ProjectPage
                project={selectedProject}
                previous={listOrder[selectedIndex - 1]}
                next={selectedIndex >= 0 ? listOrder[selectedIndex + 1] : undefined}
                caseStudy={caseStudies.find((study) => study.projectId === selectedProject.id)}
                onSelectProject={handleSelectProject}
                onSelectLinkedProject={openProjectByKey}
                onOpenCaseStudy={handleOpenCaseStudy}
              />
            </div>
          </>
        ) : (
          /* Stack map */
          <StackMap
            projects={projects}
            onSelectProject={handleSelectProject}
          />
        )}
      </main>

      {/* Search (Ctrl+K / ⌘K) */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        projects={projects}
        caseStudies={caseStudies}
        onSelectProject={handleSelectProject}
        onOpenCaseStudy={handleOpenCaseStudy}
        onSwitchView={changeView}
      />
    </div>
  );
}

export default App;
