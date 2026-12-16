import React, { useState, useEffect, useRef } from 'react';
import { Project } from '../types/project';
import { 
  Search, 
  Terminal, 
  Globe, 
  Video, 
  Image as ImageIcon, 
  Cpu, 
  Layers, 
  Network, 
  ArrowRight, 
  X,
  Sparkles,
  Briefcase,
  Server,
  Cloud,
  Database
} from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onSwitchView: (view: 'workbench' | 'topology') => void;
  onOpenDossier: () => void;
}

interface ActionItem {
  id: string;
  type: 'preset' | 'action' | 'project' | 'tech';
  title: string;
  subtitle: string;
  badge?: string;
  badgeColor?: string;
  icon: React.ElementType;
  onSelect: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  projects,
  onSelectProject,
  onSwitchView,
  onOpenDossier,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const selectedItemRef = useRef<HTMLButtonElement>(null);
  // Set by the arrow keys only. Scrolling on hover would drag the list under the pointer.
  const movedByKeyboardRef = useRef(false);
  const domainCount = new Set(projects.map((p) => p.category)).size;

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Build searchable items list
  const allItems: ActionItem[] = [];

  // 1. RECRUITER QUICK-TOUR PRESETS (Displayed prominently at the top)
  allItems.push({
    id: 'preset-dossier',
    type: 'preset',
    title: 'View Engineer Dossier & Contact',
    subtitle: 'Review engineering focus areas, project evidence, email, GitHub, and LinkedIn',
    badge: 'RECRUITER TOUR',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    icon: Briefcase,
    onSelect: () => {
      onOpenDossier();
      onClose();
    },
  });

  allItems.push({
    id: 'preset-ai',
    type: 'preset',
    title: 'Explore AI & LLM Systems',
    subtitle: 'Inspect local 32B inference, GPU cluster orchestration & RAG pipelines',
    badge: 'RECRUITER TOUR',
    badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    icon: Cpu,
    onSelect: () => {
      const aiProj = projects.find((p) => p.id === 'kayas-assistant') || projects[0];
      onSelectProject(aiProj);
      onSwitchView('workbench');
      onClose();
    },
  });

  allItems.push({
    id: 'preset-fullstack',
    type: 'preset',
    title: 'Explore Full-Stack & Financial Platforms',
    subtitle: 'Inspect Race-OS (Plaid, Taxes, Invoicing) & Dental Lab (Supabase RLS, RBAC)',
    badge: 'RECRUITER TOUR',
    badgeColor: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    icon: Layers,
    onSelect: () => {
      const fsProj = projects.find((p) => p.id === 'raceos') || projects[0];
      onSelectProject(fsProj);
      onSwitchView('workbench');
      onClose();
    },
  });

  allItems.push({
    id: 'preset-topology',
    type: 'preset',
    title: 'Open System Topology Graph',
    subtitle: `Explore interactive node-and-edge network linking ${domainCount} domains and ${projects.length} projects`,
    badge: 'VIEW',
    badgeColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    icon: Network,
    onSelect: () => {
      onSwitchView('topology');
      onClose();
    },
  });

  // 2. PROJECT ITEMS
  projects.forEach((p) => {
    allItems.push({
      id: `proj-${p.id}`,
      type: 'project',
      title: p.title,
      subtitle: `${p.category} • ${p.techStack.primaryLanguage} • ${p.tagline}`,
      badge: p.presentationMode === 'LIVE_EMBED' ? 'LIVE EMBED' : p.presentationMode === 'VIDEO_DEMO' ? 'VIDEO DEMO' : 'SCREENSHOTS',
      badgeColor: p.presentationMode === 'LIVE_EMBED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      icon: p.presentationMode === 'LIVE_EMBED' ? Globe : p.presentationMode === 'VIDEO_DEMO' ? Video : ImageIcon,
      onSelect: () => {
        onSelectProject(p);
        onSwitchView('workbench');
        onClose();
      },
    });
  });

  // 3. GRANULAR TECH STACK SEARCH INDEXING (For searches like Supabase, Qwen, Plaid, Clerk, PyTorch, Docker, etc.)
  const techItems: ActionItem[] = [];
  projects.forEach((p) => {
    const layers: { name: string; items: string[]; icon: React.ElementType }[] = [
      { name: 'Frontend Layer', items: p.techStack.frontend, icon: Layers },
      { name: 'Backend & API Layer', items: p.techStack.backend, icon: Server },
      { name: 'AI & Data Layer', items: p.techStack.aiData, icon: Cpu },
      { name: 'Infrastructure Layer', items: p.techStack.infrastructure, icon: Cloud },
    ];

    layers.forEach((layer) => {
      layer.items.forEach((tech) => {
        techItems.push({
          id: `tech-${p.id}-${tech}`,
          type: 'tech',
          title: tech,
          subtitle: `${layer.name} in ${p.title} (${p.category})`,
          badge: 'TECH STACK',
          badgeColor: 'bg-purple-500/10 text-purple-300 border-purple-500/20',
          icon: layer.icon,
          onSelect: () => {
            onSelectProject(p);
            onSwitchView('workbench');
            onClose();
          },
        });
      });
    });
  });

  // Filter items based on active query
  let filteredItems: ActionItem[] = [];
  if (!query.trim()) {
    // When search is blank, show presets followed by all projects
    filteredItems = allItems;
  } else {
    const q = query.toLowerCase().trim();
    // Search projects and actions
    const matchingGeneral = allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.badge?.toLowerCase().includes(q)
    );

    // Search granular tech stack items (deduplicated by title + project)
    const matchingTech = techItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
    );

    filteredItems = [...matchingGeneral, ...matchingTech];
  }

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
        if (filteredItems[selectedIndex]) {
          filteredItems[selectedIndex].onSelect();
        }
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
        aria-label="Search projects and stack"
      >
        {/* Search Input Bar */}
        <div className="h-14 border-hairline-b px-4 flex items-center gap-3 bg-obsidian">
          <Search className="w-5 h-5 text-accent-cyan" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search projects, domains, or stack (e.g. Supabase, Qwen, Plaid, Docker)..."
            className="flex-1 bg-transparent border-0 text-sm font-mono text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => {
                setQuery('');
                setSelectedIndex(0);
              }}
              className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-slate-400">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-xs font-mono text-slate-500 space-y-2">
              <Sparkles className="w-6 h-6 mx-auto text-slate-600" />
              <div>No matching projects or architectural commands found.</div>
              <div className="text-[11px] text-slate-600">Try searching for "React", "Supabase", "Python", "Qwen", or "Plaid"</div>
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
                  className={`w-full flex items-center justify-between p-2.5 rounded-lg text-left transition-all font-mono ${
                    isSelected
                      ? 'bg-workbench-card border border-white/15 text-white shadow-sm'
                      : 'hover:bg-white/5 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate pr-4">
                    <div
                      className={`p-1.5 rounded-md ${
                        isSelected ? 'bg-accent-cyan/20 text-accent-cyan' : 'bg-white/5 text-slate-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-semibold text-slate-200 truncate flex items-center gap-2">
                        <span>{item.title}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {item.badge && (
                      <span className={`text-[9px] px-2 py-0.5 rounded font-mono border ${item.badgeColor || 'bg-white/5 text-slate-400 border-white/10'}`}>
                        {item.badge}
                      </span>
                    )}
                    {isSelected && (
                      <ArrowRight className="w-3.5 h-3.5 text-accent-cyan animate-pulse" />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Navigation Hints */}
        <div className="h-9 border-hairline-t px-4 bg-obsidian flex items-center justify-between text-[11px] font-mono text-slate-500">
          <div className="flex items-center space-x-3">
            <span>↑↓ to navigate</span>
            <span>↵ to select</span>
            <span>esc to dismiss</span>
          </div>
          <span>{filteredItems.length} matching items</span>
        </div>
      </div>
    </div>
  );
};
