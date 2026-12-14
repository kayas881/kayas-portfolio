import React, { useEffect, useState } from 'react';
import { 
  X, 
  ExternalLink, 
  Copy, 
  Check, 
  Mail, 
  Cpu, 
  ShieldCheck, 
  Activity, 
  Layers, 
  Smartphone, 
  Database, 
  ArrowRight,
  Sparkles,
  Briefcase
} from 'lucide-react';
import { profile } from '../data/profile';
import { Project, ProjectCategory } from '../types/project';

interface EngineerDossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onSwitchView: (view: 'workbench' | 'topology') => void;
}

export const EngineerDossierModal: React.FC<EngineerDossierModalProps> = ({
  isOpen,
  onClose,
  projects,
  onSelectProject,
  onSwitchView,
}) => {
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('kayas881@gmail.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleDomainClick = (domain: ProjectCategory) => {
    const targetProject = projects.find((p) => p.category === domain) || projects[0];
    onSelectProject(targetProject);
    onSwitchView('workbench');
    onClose();
  };

  const pillars = [
    {
      title: 'Applied AI & Speech Evaluation',
      icon: Cpu,
      color: 'text-accent-amber',
      borderColor: 'border-amber-500/20',
      bgColor: 'bg-amber-500/10',
      description:
        'I build voice tools and test what they can infer from partial speech. For CPI, I compared streaming transcripts with human judgments of when an interruption would help.',
      projects: ['CPI Research', 'Kayas AI Assistant', 'WanGP Kaggle GPU Orchestrator'],
    },
    {
      title: 'Database Constraints & Access Control',
      icon: ShieldCheck,
      color: 'text-accent-emerald',
      borderColor: 'border-emerald-500/20',
      bgColor: 'bg-emerald-500/10',
      description:
        'I use database constraints to enforce business rules and PostgreSQL row-level security to control which records users can access.',
      projects: ['Race-OS', 'Dental Lab Management System', 'Gymnos'],
    },
    {
      title: 'Telemetry & Autonomous Tooling',
      icon: Activity,
      color: 'text-accent-cyan',
      borderColor: 'border-cyan-500/20',
      bgColor: 'bg-cyan-500/10',
      description:
        'Building heartbeat engines, desktop perception pipelines, and observability interfaces with explicit operational failure states.',
      projects: ['Saral Watch (Kayas-Watch)', 'St. Xavier\'s College Assistant'],
    },
  ];

  const domainIcons: Record<ProjectCategory, React.ElementType> = {
    'Autonomous & AI Systems': Cpu,
    'Full-Stack Platforms': Layers,
    'OS & Monitoring Interfaces': Activity,
    'Mobile Systems & Tools': Smartphone,
    'Data Science & ML Infrastructure': Database,
  };
  const domains = Array.from(new Set(projects.map((project) => project.category))).map((category) => ({
    category,
    icon: domainIcons[category],
    count: projects.filter((project) => project.category === category).length,
  }));

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 select-none" onClick={onClose}>
      <div 
        className="w-full max-w-3xl bg-workbench-panel border border-white/15 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dossier-title"
      >
        {/* Drawer Header */}
        <div className="p-6 border-hairline-b bg-gradient-to-r from-workbench-card to-obsidian flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-slate-800 to-obsidian border border-white/15 flex items-center justify-center font-mono font-bold text-2xl text-accent-emerald shadow-inner flex-shrink-0">
              K
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 id="dossier-title" className="text-xl font-bold text-white tracking-tight">Ayan Salmani</h2>
                <span className="text-xs font-mono text-slate-400">/</span>
                <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full font-medium">
                  Kayas
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  OPEN TO CONVERSATIONS
                </span>
              </div>

              <div className="text-sm text-slate-200 font-medium">
                Software engineer · Full-stack development, backend services and applied AI
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-all"
            title="Close Dossier"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-2.5 pb-2">
            <a
              href="https://github.com/kayas881"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-obsidian border border-white/10 hover:border-white/30 text-white font-mono text-xs transition-all group"
            >
              <svg className="w-4 h-4 fill-current text-slate-400 group-hover:text-white" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
              <span>github.com/kayas881</span>
              <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-white" />
            </a>

            <a href={profile.huggingFace} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-lg border border-white/10 bg-obsidian px-3.5 py-2 font-mono text-xs text-white hover:border-white/30">
              huggingface.co/kayas <ExternalLink aria-hidden="true" className="h-3 w-3" />
            </a>
            <button
              onClick={handleCopyEmail}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-obsidian border border-white/10 hover:border-white/30 text-slate-200 hover:text-white font-mono text-xs transition-all"
            >
              <Mail className="w-4 h-4 text-accent-cyan" />
              <span>{copiedEmail ? 'Copied to Clipboard!' : 'kayas881@gmail.com'}</span>
              {copiedEmail ? (
                <Check className="w-3 h-3 text-emerald-400" />
              ) : (
                <Copy className="w-3 h-3 text-slate-500" />
              )}
            </button>

            <a
              href="https://www.linkedin.com/in/ayan-salmani-aa8a9a27b"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-obsidian border border-white/10 hover:border-white/30 text-slate-200 hover:text-white font-mono text-xs transition-all group"
            >
              <svg className="w-4 h-4 fill-current text-accent-indigo group-hover:text-white" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
              </svg>
              <span>LinkedIn Profile</span>
              <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-white" />
            </a>

          </div>

          {/* Core Architectural Pillars */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent-cyan" />
                <span>Core Engineering Philosophy (3 Pillars)</span>
              </h3>
              <span className="text-[11px] font-mono text-slate-500">Across documented projects</span>
            </div>

            <div className="space-y-3">
              {pillars.map((pillar, i) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={i}
                    className="p-4 rounded-xl bg-obsidian border border-white/10 space-y-2 hover:border-white/20 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <div className={`p-1.5 rounded-md ${pillar.bgColor} ${pillar.borderColor} border`}>
                          <Icon className={`w-4 h-4 ${pillar.color}`} />
                        </div>
                        <span className="text-sm font-semibold text-white tracking-tight">
                          {pillar.title}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">Pillar 0{i + 1}</span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed font-sans pl-8">
                      {pillar.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1 pl-8">
                      <span className="text-[10px] font-mono text-slate-500">Systems Grounded:</span>
                      {pillar.projects.map((pName, pIdx) => (
                        <span
                          key={pIdx}
                          className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-slate-300"
                        >
                          {pName}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick-Filter Domain Jump Cards */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-accent-indigo" />
              <span>Jump To Engineering Domain Systems</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {domains.map((dom) => {
                const Icon = dom.icon;
                return (
                  <button
                    key={dom.category}
                    onClick={() => handleDomainClick(dom.category)}
                    className="p-3 rounded-lg bg-obsidian border border-white/10 hover:border-accent-cyan/50 hover:bg-white/5 transition-all text-left flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-2.5 truncate pr-2">
                      <Icon className="w-4 h-4 text-slate-400 group-hover:text-accent-cyan transition-colors" />
                      <span className="text-xs font-medium text-slate-200 group-hover:text-white truncate">
                        {dom.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[11px] text-slate-500 group-hover:text-accent-cyan flex-shrink-0">
                      <span>{dom.count} {dom.count === 1 ? 'System' : 'Systems'}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-hairline-t bg-obsidian/60 flex items-center justify-between text-xs font-mono text-slate-400">
          <span>{projects.length} documented projects · repository links included</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium transition-all"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
};
