import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Code2,
  ExternalLink,
  GitBranch,
  Layers3,
  Mail,
  Network,
  ServerCog,
} from 'lucide-react';
import { Project, RecruiterArea } from '../types/project';
import { profile } from '../data/profile';

interface RecruiterLandingProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onOpenWorkbench: () => void;
  onOpenTopology: () => void;
}

const AREA_LABELS: Record<RecruiterArea, string> = {
  'full-stack': 'Full-stack',
  ai: 'AI systems',
  infrastructure: 'Infrastructure & tools',
};

const AREA_ICONS: Record<RecruiterArea, typeof Code2> = {
  'full-stack': Layers3,
  ai: Bot,
  infrastructure: ServerCog,
};

const CAPABILITY_AREAS: RecruiterArea[] = ['full-stack', 'ai', 'infrastructure'];

const projectsForArea = (projects: Project[], area: RecruiterArea | 'all') =>
  projects.filter((project) => area === 'all' || project.areas?.includes(area));

export function RecruiterLanding({
  projects,
  onSelectProject,
  onOpenWorkbench,
  onOpenTopology,
}: RecruiterLandingProps) {
  const [area, setArea] = useState<RecruiterArea | 'all'>('all');
  const featuredWorkRef = useRef<HTMLElement>(null);
  const visibleProjects = useMemo(() => projectsForArea(projects, area), [area, projects]);
  const featuredProjects = visibleProjects.slice(0, 3);

  const selectArea = (nextArea: RecruiterArea | 'all', moveToResults = false) => {
    setArea(nextArea);
    if (moveToResults) {
      window.requestAnimationFrame(() => featuredWorkRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  };

  return (
    <main className="landing-shell min-w-0 flex-1 bg-obsidian-deep">
      <section className="relative overflow-hidden border-hairline-b">
        <div className="landing-grid absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1.15fr_.85fr] lg:px-12 lg:py-32">
          <div className="max-w-3xl">
            <div className="mb-6 flex items-center gap-3 font-mono text-xs text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              AYAN SALMANI · KAYAS
            </div>
            <h1 className="text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl">
              Full-stack developer building practical applications and AI-powered systems.
            </h1>
            <p className="mt-7 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
             I Implement software across product interfaces, backend services, data workflows and deployment. After that I document software architecture so the software work is easy to evaluate.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <button onClick={onOpenWorkbench} className="landing-primary-action">
                Enter engineering workbench <ArrowRight className="h-4 w-4" />
              </button>
              <a href="https://github.com/kayas881" target="_blank" rel="noreferrer" className="landing-secondary-action">
                <GitBranch className="h-4 w-4" /> GitHub
              </a>
              <a href="mailto:kayas881@gmail.com" className="landing-secondary-action">
                <Mail className="h-4 w-4" /> Contact
              </a>
            </div>
          </div>

          <div className="relative self-end">
            {profile.portrait && (
              <div className="pointer-events-none relative z-0 mx-auto flex min-h-[18rem] max-w-lg items-end justify-center lg:min-h-[22rem]" aria-hidden="false">
                <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/[0.08] blur-3xl sm:h-80 sm:w-80" aria-hidden="true" />
                <div className="absolute inset-x-[12%] bottom-10 h-px bg-gradient-to-r from-transparent via-cyan-300/25 to-transparent" aria-hidden="true" />
                <img
                  src={profile.portrait.src}
                  alt={profile.portrait.alt}
                  className="relative h-auto max-h-[21rem] w-auto max-w-full object-contain object-bottom drop-shadow-[0_22px_36px_rgba(0,0,0,0.55)] [mask-image:linear-gradient(to_bottom,black_0%,black_78%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_0%,black_78%,transparent_100%)] lg:max-h-[25rem]"
                  loading="eager"
                />
              </div>
            )}
            <div className={`relative z-10 rounded-2xl border border-white/10 bg-workbench-panel/90 p-5 shadow-panel backdrop-blur sm:p-6 ${profile.portrait ? '-mt-12 lg:-mt-16' : ''}`}>
            <div className="mb-5 flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">Workbench index</span>
              <span className="font-mono text-xs text-emerald-300">{projects.length} projects</span>
            </div>
            <div className="space-y-4">
              {CAPABILITY_AREAS.map((key) => {
                const Icon = AREA_ICONS[key];
                const count = projectsForArea(projects, key).length;
                return (
                  <button key={key} onClick={() => selectArea(key, true)} className={`group flex w-full items-center justify-between rounded-xl border p-4 text-left transition ${area === key ? 'border-cyan-400/40 bg-cyan-400/10' : 'border-white/5 bg-obsidian/70 hover:border-cyan-400/30'}`} aria-pressed={area === key} aria-label={`Show ${count} ${AREA_LABELS[key]} projects`}>
                    <span className="flex items-center gap-3 text-sm text-slate-200"><Icon className="h-4 w-4 text-cyan-300" />{AREA_LABELS[key]}</span>
                    <span className="font-mono text-xs text-slate-500 group-hover:text-cyan-300">{count} →</span>
                  </button>
                );
              })}
            </div>
            </div>
          </div>
        </div>
      </section>

      <section ref={featuredWorkRef} id="featured-work" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-16 sm:px-8 lg:px-12 lg:py-24" aria-labelledby="featured-heading">
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Selected work</p>
            <h2 id="featured-heading" className="mt-2 text-3xl font-semibold tracking-tight text-white">Evidence before adjectives.</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">Open any project for its problem, implementation scope, media, architecture, and source links.</p>
          </div>
          <div className="flex max-w-full gap-1 overflow-x-auto rounded-lg border border-white/10 bg-workbench-panel p-1" aria-label="Filter projects by area">
            {(['all', ...CAPABILITY_AREAS] as const).map((key) => (
              <button key={key} onClick={() => selectArea(key)} className={`whitespace-nowrap rounded-md px-3 py-2 text-xs transition ${area === key ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`} aria-pressed={area === key}>
                {key === 'all' ? 'Featured' : AREA_LABELS[key]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {featuredProjects.map((project) => {
            const hero = project.media.coverImage ?? project.media.screenshots?.find((shot) => shot.isHero) ?? project.media.screenshots?.[0];
            return (
              <article key={project.id} className="group overflow-hidden rounded-2xl border border-white/10 bg-workbench-panel transition hover:-translate-y-1 hover:border-cyan-400/30">
                <button onClick={() => onSelectProject(project)} className="block w-full text-left">
                  <div className="aspect-[16/9] overflow-hidden bg-obsidian-subtle">
                    {hero?.webPath ? <img src={hero.webPath} alt={'alt' in hero ? hero.alt : ''} className="h-full w-full object-cover object-top opacity-85 transition duration-500 group-hover:scale-[1.025] group-hover:opacity-100" loading="lazy" /> : <div className="flex h-full items-center justify-center"><Code2 className="h-9 w-9 text-slate-700" /></div>}
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">{project.category}</span>
                      <span className="font-mono text-[10px] text-slate-500">{project.year}</span>
                    </div>
                    <h3 className="mt-3 text-xl font-semibold text-white">{project.title}</h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-400">{(project.problem || project.tagline).replace(/\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g, '$2')}</p>
                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-cyan-300">Review project <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
                  </div>
                </button>
              </article>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-white/10 pt-8">
          <button onClick={onOpenWorkbench} className="landing-primary-action">Explore all work <ArrowRight className="h-4 w-4" /></button>
          <button onClick={onOpenTopology} className="landing-secondary-action"><Network className="h-4 w-4" /> View system topology</button>
          <a href="https://www.linkedin.com/in/ayan-salmani-aa8a9a27b" target="_blank" rel="noreferrer" className="landing-secondary-action">LinkedIn <ExternalLink className="h-3.5 w-3.5" /></a>
        </div>
      </section>
    </main>
  );
}
