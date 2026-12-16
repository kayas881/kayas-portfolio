import React, { useState, useEffect, useRef } from 'react';
import { Project } from '../types/project';
import type { CaseStudy } from '../types/caseStudy';
import type { PortfolioView } from '../App';
import { profile } from '../data/profile';
import { entryBadge, NEUTRAL_BADGE, STACK_GROUPS } from '../lib/labels';
import {
  Search,
  Globe,
  Video,
  Image as ImageIcon,
  Layers,
  Network,
  ArrowRight,
  X,
  Home,
  FileText,
  Mail,
  GitPullRequest,
  BookOpen,
} from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  caseStudies: CaseStudy[];
  onSelectProject: (project: Project) => void;
  onOpenCaseStudy: (slug: string) => void;
  onSwitchView: (view: PortfolioView) => void;
}

interface ActionItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  badgeColor?: string;
  icon: React.ElementType;
  onSelect: () => void;
}

const MEDIA_ICON = { LIVE_EMBED: Globe, VIDEO_DEMO: Video, SCREENSHOT_GALLERY: ImageIcon } as const;

/** Search over pages, projects and the technologies each project uses. */
export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  projects,
  caseStudies,
  onSelectProject,
  onOpenCaseStudy,
  onSwitchView,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const selectedItemRef = useRef<HTMLButtonElement>(null);
  // Set by the arrow keys only. Scrolling on hover would drag the list under the pointer.
  const movedByKeyboardRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const run = (action: () => void) => () => {
    action();
    onClose();
  };

  // 1. Pages and contact
  const pageItems: ActionItem[] = [
    {
      id: 'page-overview',
      title: 'Overview',
      subtitle: 'Introduction, selected work, experience and contact',
      badge: 'Page',
      icon: Home,
      onSelect: run(() => onSwitchView('home')),
    },
    {
      id: 'page-stack-map',
      title: 'Stack map',
      subtitle: `Which technologies the ${projects.length} projects share`,
      badge: 'Page',
      icon: Network,
      onSelect: run(() => onSwitchView('topology')),
    },
    {
      id: 'page-resume',
      title: 'Résumé',
      subtitle: 'Opens the PDF in a new tab',
      badge: 'PDF',
      icon: FileText,
      onSelect: run(() => window.open(profile.resume.href, '_blank', 'noopener')),
    },
    {
      id: 'page-email',
      title: 'Email Ayan',
      subtitle: profile.email,
      badge: 'Email',
      icon: Mail,
      onSelect: run(() => {
        window.location.href = profile.contactHref;
      }),
    },
  ];

  // 2. Projects
  const projectItems: ActionItem[] = projects.map((p) => {
    const badge = entryBadge(p);
    return {
      id: `proj-${p.id}`,
      title: p.title,
      subtitle: `${p.category} · ${p.tagline}`,
      badge: badge.label,
      badgeColor: badge.className,
      icon: p.presentationMode ? MEDIA_ICON[p.presentationMode] : GitPullRequest,
      onSelect: run(() => onSelectProject(p)),
    };
  });

  // Case studies, listed after the projects
  const caseItems: ActionItem[] = caseStudies.map((study) => ({
    id: `case-${study.slug}`,
    title: study.title,
    subtitle: `Case study · ${study.minutes} minute read`,
    badge: 'Case study',
    icon: BookOpen,
    onSelect: run(() => onOpenCaseStudy(study.slug)),
  }));

  // 3. Technologies, one entry per project that uses each (shown only while searching)
  const techItems: ActionItem[] = projects.flatMap((p) =>
    STACK_GROUPS.flatMap(({ key, label }) =>
      p.techStack[key].map((tech) => ({
        id: `tech-${p.id}-${key}-${tech}`,
        title: tech,
        subtitle: `${label} in ${p.title}`,
        badge: 'Stack',
        icon: Layers,
        onSelect: run(() => onSelectProject(p)),
      }))
    )
  );

  const q = query.toLowerCase().trim();
  const matches = (item: ActionItem) =>
    item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q);
  const filteredItems = q
    ? [...pageItems, ...projectItems, ...caseItems, ...techItems].filter(matches)
    : [...pageItems, ...projectItems, ...caseItems];

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        movedByKeyboardRef.current = true;
        setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        movedByKeyboardRef.current = true;
        setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        filteredItems[selectedIndex]?.onSelect();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredItems, selectedIndex, onClose]);

  // Keep the keyboard selection visible when arrowing past the edge of the list.
  useEffect(() => {
    if (!isOpen || !movedByKeyboardRef.current) return;
    movedByKeyboardRef.current = false;
    selectedItemRef.current?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, selectedIndex]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center pt-20 px-4 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-workbench-panel border border-white/15 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Search projects and tech"
      >
        <div className="h-14 border-hairline-b px-4 flex items-center gap-3 bg-obsidian">
          <Search className="w-5 h-5 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search projects or tech, e.g. Supabase, Python"
            aria-label="Search projects or tech"
            className="flex-1 bg-transparent border-0 text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => {
                setQuery('');
                setSelectedIndex(0);
              }}
              className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-slate-400">
            Esc
          </kbd>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 space-y-2">
              <div>Nothing matches “{query.trim()}”.</div>
              <div className="text-[11px] text-slate-500">Try a project name or a technology such as React, Supabase or Python.</div>
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const isSelected = selectedIndex === index;
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  ref={isSelected ? selectedItemRef : undefined}
                  onClick={() => item.onSelect()}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-lg border text-left transition-all ${
                    isSelected
                      ? 'bg-workbench-card border-white/15 text-white shadow-sm'
                      : 'border-transparent hover:bg-white/5 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate pr-4">
                    <div className={`p-1.5 rounded-md ${isSelected ? 'bg-white/10 text-white' : 'bg-white/5 text-slate-400'}`}>
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-semibold text-slate-200 truncate">{item.title}</div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">{item.subtitle}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`text-[10px] px-2 py-0.5 rounded border ${item.badgeColor || NEUTRAL_BADGE}`}>
                      {item.badge}
                    </span>
                    {isSelected && <ArrowRight className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="h-9 border-hairline-t px-4 bg-obsidian flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center space-x-3">
            <span>↑↓ to move</span>
            <span>↵ to open</span>
            <span>Esc to close</span>
          </div>
          <span>{filteredItems.length} {filteredItems.length === 1 ? 'result' : 'results'}</span>
        </div>
      </div>
    </div>
  );
};
