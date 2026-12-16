import { useEffect, useRef, useState } from 'react';
import { Terminal, Network, Search, FileText, List, Info, Home, Download, Mail } from 'lucide-react';
import type { PortfolioView } from '../App';
import { isResumeAvailable, profile } from '../data/profile';

interface TopTelemetryBarProps {
  currentView: PortfolioView;
  onViewChange: (view: PortfolioView) => void;
  onOpenCommandPalette: () => void;
  onOpenMobileSidebar?: () => void;
  onOpenMobileInspector?: () => void;
}

const VIEWS: { id: PortfolioView; label: string; icon: React.ElementType }[] = [
  { id: 'home', label: 'Overview', icon: Home },
  { id: 'workbench', label: 'Workbench', icon: Terminal },
  { id: 'topology', label: 'Stack map', icon: Network },
];

const drawerButton =
  'flex items-center gap-1 px-1.5 min-[420px]:px-2.5 py-1.5 rounded-md bg-obsidian border border-white/10 text-[11px] font-medium text-slate-300 hover:text-white hover:border-white/25 transition-all';

export const TopTelemetryBar: React.FC<TopTelemetryBarProps> = ({
  currentView,
  onViewChange,
  onOpenCommandPalette,
  onOpenMobileSidebar,
  onOpenMobileInspector,
}) => {
  const isMac = typeof window !== 'undefined' && navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  const shortcutKey = isMac ? '⌘K' : 'Ctrl+K';
  const [resumeAvailable, setResumeAvailable] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  // The header wraps to two rows on narrow screens. Publish its real height so
  // bars that stick beneath it (the project media tabs) are never covered.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const publish = () => {
      document.documentElement.style.setProperty('--header-h', `${header.offsetHeight}px`);
    };
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    isResumeAvailable().then((available) => {
      if (!cancelled) setResumeAvailable(available);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <header ref={headerRef} className="min-h-14 bg-workbench-panel/90 glass-panel border-hairline-b sticky top-0 z-50 px-2 sm:px-4 flex flex-wrap items-center justify-between gap-1 py-1 sm:gap-3 select-none">
      {/* Left: who this is */}
      <button onClick={() => onViewChange('home')} aria-label="Ayan Salmani, back to overview" className="flex items-center space-x-2.5 text-left">
        <div className="w-8 h-8 rounded bg-gradient-to-br from-slate-800 to-obsidian border border-white/10 flex items-center justify-center font-mono font-bold text-white text-sm shadow-inner">
          K
        </div>
        <div className="hidden md:block">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-sm text-white tracking-tight">{profile.name}</span>
            <span className="text-xs text-slate-500 font-mono">/</span>
            <span className="text-xs font-mono font-medium text-slate-300">kayas881</span>
          </div>
          <div className="text-[11px] text-slate-400 font-mono tracking-wide">
            Software Engineer · Full-Stack &amp; Applied AI
          </div>
        </div>
      </button>

      {/* Center: the three views. On phones this takes its own row under the header. */}
      <nav aria-label="Views" className="order-last flex w-full items-center justify-center bg-obsidian/80 border border-white/10 p-0.5 rounded-lg sm:order-none sm:w-auto">
        {VIEWS.map(({ id, label, icon: Icon }) => {
          const isCurrent = currentView === id;
          return (
            <button
              key={id}
              onClick={() => onViewChange(id)}
              aria-current={isCurrent ? 'page' : undefined}
              className={`flex flex-auto items-center justify-center gap-1.5 whitespace-nowrap px-2 py-1.5 rounded-md text-xs font-medium transition-all sm:flex-none sm:px-3 ${
                isCurrent
                  ? 'bg-workbench-card text-white shadow-sm border border-white/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right: panel toggles on small screens, résumé, search, GitHub */}
      <div className="flex items-center space-x-1 sm:space-x-2">
        {currentView === 'workbench' && (
          <div className="flex lg:hidden items-center space-x-1">
            {onOpenMobileSidebar && (
              <button onClick={onOpenMobileSidebar} className={drawerButton}>
                <List className="hidden min-[420px]:block w-3.5 h-3.5" aria-hidden="true" />
                <span>Projects</span>
              </button>
            )}
            {onOpenMobileInspector && (
              <button onClick={onOpenMobileInspector} className={drawerButton}>
                <Info className="hidden min-[420px]:block w-3.5 h-3.5" aria-hidden="true" />
                <span>Details</span>
              </button>
            )}
          </div>
        )}

        {resumeAvailable ? (
          <div className="flex items-center rounded-md bg-cyan-400/10 border border-cyan-400/30 overflow-hidden">
            <a
              href={profile.resume.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-2 sm:px-3 py-1.5 text-cyan-100 hover:bg-cyan-400/20 transition-all text-xs font-medium"
              title="Open résumé PDF in a new tab"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden xl:inline">Résumé</span>
              <span className="sr-only xl:hidden">Résumé</span>
            </a>
            <a
              href={profile.resume.href}
              download={profile.resume.filename}
              className="px-2 py-1.5 border-l border-cyan-400/30 text-cyan-100 hover:bg-cyan-400/20 transition-all"
              title="Download résumé PDF"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="sr-only">Download résumé PDF</span>
            </a>
          </div>
        ) : (
          <a
            href={profile.contactHref}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-cyan-400/10 border border-cyan-400/30 text-cyan-100 hover:bg-cyan-400/20 transition-all text-xs font-medium"
          >
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden xl:inline">Email</span>
            <span className="sr-only xl:hidden">Email</span>
          </a>
        )}

        <button
          aria-label="Search projects and tech"
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2.5 px-2 sm:px-3 py-1.5 rounded-md bg-obsidian border border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/20 transition-all text-xs"
        >
          <Search className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden xl:inline">Search</span>
          <kbd className="hidden min-[1450px]:inline px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-slate-400 font-semibold">
            {shortcutKey}
          </kbd>
        </button>

        <a
          href="https://github.com/kayas881"
          target="_blank"
          rel="noopener noreferrer"
          className="p-1.5 rounded-md bg-obsidian border border-white/10 text-slate-400 hover:text-white hover:border-white/20 transition-all"
          title="GitHub profile (kayas881)"
          aria-label="GitHub profile (kayas881)"
        >
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
          </svg>
        </a>
      </div>
    </header>
  );
};
