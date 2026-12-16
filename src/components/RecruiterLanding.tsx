import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  Code2,
  ExternalLink,
  GitBranch,
  Mail,
  Network,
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
  research: 'Research',
  infrastructure: 'Infrastructure & tools',
};

const areas = ['all', 'full-stack', 'ai', 'research', 'infrastructure'] as const;
const quickLinks = [
  { label: 'Experience & résumé', href: '#experience', icon: Briefcase },
  { label: 'Read the code', href: '#engineering', icon: Code2 },
  { label: 'Explore experiments', href: '#experiments', icon: Bot },
  { label: 'See client work', href: '#client-work', icon: BookOpen },
];

const selectedCards = [
  {
    id: 'cpi-research',
    title: 'CPI · When should a voice assistant interrupt?',
    summary: 'I tested 48 recordings from one speaker. Removing recognition processing time from replay raised timely number matches from 3 to 4 of 11 opportunities. The assistant still couldn’t verify a mistake in time.',
    action: 'Explore the timing experiment',
    label: 'Independent research · Completed',
    wide: true,
  },
  {
    id: 'kayas-assistant',
    title: 'Kayas Assistant',
    summary: 'What happens after I ask my computer to do something? Follow a spoken instruction through the model, the tools and the Windows controls the assistant tries to use.',
    action: 'Follow a spoken command',
  },
  {
    id: 'dental-system-management',
    title: 'Dental Lab Management',
    label: 'Completed freelance project',
    summary: 'A dental lab showed me how an order moves from clinic to technician and back. I built and deployed an app around that process.',
    action: 'Read the project summary',
  },
  {
    id: 'kayas-watch',
    title: 'Saral Watch',
    summary: 'A website check failed. Was it DNS, the certificate, or the server? Open the dashboard and the code that works out what happened.',
    action: 'Inspect a failed check',
  },
];

const moreProjects = [
  { id: 'gymnos', title: 'Gymnos', summary: 'Gym operations and a hackathon voice logger' },
  { id: 'raceos', title: 'Race-OS', summary: 'Transactions, invoices and tax estimates for creators' },
  { id: 'wangp-kaggle', title: 'WanGP on Kaggle', summary: 'An upstream adaptation for T4 sessions' },
  { id: 'college-chatbot', title: 'College Assistant Chatbot', summary: 'Diploma project adapting a PDF chatbot starter' },
];

// `landing-target` marks a panel that an in-page link can jump to. The panels
// sit side by side near the end of the page, so the one that was asked for is
// outlined on arrival (see index.css).
const pathPanel = 'landing-target min-w-0 scroll-mt-20 rounded-2xl border border-white/10 bg-workbench-panel p-5 sm:p-6';
const pathHeading = 'text-xl font-semibold tracking-tight text-white';
const pathCopy = 'mt-2 text-sm leading-6 text-slate-300';
const pathLink = 'text-cyan-300 underline decoration-cyan-400/30 underline-offset-4 transition hover:text-cyan-100';

const projectHref = (project: Project) => `/?project=${encodeURIComponent(project.slug || project.id)}`;

export function RecruiterLanding({
  projects,
  onSelectProject,
  onOpenWorkbench,
  onOpenTopology,
}: RecruiterLandingProps) {
  const [area, setArea] = useState<RecruiterArea | 'all'>('all');
  const byId = new Map(projects.map((project) => [project.id, project]));
  const visibleProjects = projects.filter((project) => area === 'all' || project.areas?.includes(area));

  // Project links keep a real href (new tab, copy link) but an ordinary click
  // switches view in place instead of reloading the site.
  const openInPlace = (project: Project) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onSelectProject(project);
  };

  const projectLink = (id: string, label: string) => {
    const project = byId.get(id);
    if (!project) return null;
    return (
      <a href={projectHref(project)} onClick={openInPlace(project)} className={pathLink}>
        {label}
      </a>
    );
  };

  return (
    <main className="landing-shell min-w-0 flex-1 bg-obsidian-deep">
      <section className="relative overflow-hidden border-hairline-b">
        <div className="landing-grid absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl gap-8 px-5 py-9 sm:gap-12 sm:px-8 sm:py-20 lg:grid-cols-[1.15fr_.85fr] lg:px-12 lg:py-16">
          <div className="max-w-3xl">
            <div className="mb-4 flex items-center gap-3 font-mono text-xs text-emerald-300 sm:mb-6">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Ayan Salmani · Kayas
            </div>
            <h1 className="text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-white sm:text-6xl lg:text-[4rem]">
              I build full-stack software and test voice AI.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300 sm:mt-6 sm:text-lg">
              I’m a software engineer working across web and mobile apps, backend services and applied AI. I’ve built a dental lab’s order system and worked on website monitoring. My independent research started with a question about timing. Can a voice assistant catch a mistake before I correct myself?
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
              Pick a project below for the short version, or open the workbench to see how the pieces fit together.
            </p>
            <div className="mt-5 flex flex-wrap gap-3 sm:mt-7">
              <a href="#featured-work" className="landing-primary-action">
                Explore selected projects <ArrowRight className="h-4 w-4" />
              </a>
              <button onClick={onOpenWorkbench} className="landing-secondary-action">Open the workbench</button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <a href="#experience" className={pathLink}>Experience &amp; résumé</a>
              <a href="https://github.com/kayas881" target="_blank" rel="noreferrer" className={pathLink}>GitHub</a>
              <a href={profile.huggingFace} target="_blank" rel="noreferrer" className={pathLink}>Hugging Face</a>
              <a href="#contact" className={pathLink}>Contact</a>
            </div>
          </div>

          <div className="relative self-end">
            {profile.portrait && (
              <div className="pointer-events-none relative z-0 mx-auto flex min-h-[16rem] max-w-lg items-end justify-center sm:min-h-[18rem] lg:min-h-[22rem]" aria-hidden="false">
                <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/[0.08] blur-3xl sm:h-80 sm:w-80" aria-hidden="true" />
                <div className="absolute inset-x-[12%] bottom-10 h-px bg-gradient-to-r from-transparent via-cyan-300/25 to-transparent" aria-hidden="true" />
                <img
                  src={profile.portrait.src}
                  alt={profile.portrait.alt}
                  className="relative h-auto max-h-[18rem] w-auto max-w-full object-contain object-bottom drop-shadow-[0_22px_36px_rgba(0,0,0,0.55)] [mask-image:linear-gradient(to_bottom,black_0%,black_78%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_0%,black_78%,transparent_100%)] sm:max-h-[21rem] lg:max-h-[25rem]"
                  loading="eager"
                />
              </div>
            )}
            <div className={`relative z-10 rounded-2xl border border-white/10 bg-workbench-panel/90 p-5 shadow-panel backdrop-blur sm:p-6 ${profile.portrait ? '-mt-12 lg:-mt-16' : ''}`}>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {quickLinks.map(({ label, href, icon: Icon }) => (
                  <a key={href} href={href} className="group flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-obsidian/70 p-3 text-sm text-slate-200 transition hover:border-cyan-400/30">
                    <span className="flex items-center gap-2"><Icon className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />{label}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:text-cyan-300" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="featured-work" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-12 sm:px-8 lg:px-12 lg:py-16" aria-labelledby="featured-heading">
        <h2 id="featured-heading" className="mb-6 text-3xl font-semibold tracking-tight text-white">Selected work</h2>
        <div className="grid gap-5 lg:grid-cols-3">
          {selectedCards.map((card) => {
            const project = byId.get(card.id);
            if (!project) return null;
            const hero = project.media.coverImage ?? project.media.screenshots?.find((shot) => shot.isHero) ?? project.media.screenshots?.[0];
            return (
              <article key={card.id} className={`group overflow-hidden rounded-2xl border border-white/10 bg-workbench-panel transition hover:-translate-y-1 hover:border-cyan-400/30 ${card.wide ? 'lg:col-span-3' : ''}`}>
                <button onClick={() => onSelectProject(project)} className={`flex h-full w-full flex-col text-left ${card.wide ? 'md:flex-row md:items-center' : ''}`}>
                  <div className={card.wide ? 'w-full bg-obsidian md:w-[56%]' : 'aspect-[16/9] w-full overflow-hidden bg-obsidian-subtle'}>
                    {hero?.webPath ? <img src={hero.webPath} alt="" className={card.wide ? 'h-auto w-full' : 'h-full w-full object-cover object-top opacity-85 transition duration-500 group-hover:scale-[1.025] group-hover:opacity-100'} loading="lazy" />
                      : <div className="landing-grid flex h-full items-center justify-center"><Briefcase className="h-9 w-9 text-cyan-400/70" aria-hidden="true" /></div>}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                      {card.label ?? project.category}
                    </span>
                    <h3 className="mt-2 text-xl font-semibold text-white">{card.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-400">{card.summary}</p>
                    <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-medium text-cyan-300">{card.action} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" /></span>
                  </div>
                </button>
              </article>
            );
          })}
        </div>

        <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="More work">
          {moreProjects.map(({ id, title, summary }) => {
            const project = byId.get(id);
            if (!project) return null;
            const thumb = project.media.coverImage ?? project.media.screenshots?.find((shot) => shot.isHero) ?? project.media.screenshots?.[0];
            return (
              <li key={id} className="min-w-0">
                <a href={projectHref(project)} onClick={openInPlace(project)} className="group flex h-full items-center gap-3 rounded-xl border border-white/10 bg-workbench-panel/60 p-3 transition hover:border-cyan-400/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300">
                  {thumb?.webPath && (
                    <img src={thumb.webPath} alt="" className="aspect-video w-16 shrink-0 rounded border border-white/10 bg-obsidian object-cover object-top" loading="lazy" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-slate-100 group-hover:text-cyan-200">{title}</span>
                    <span className="mt-0.5 block text-xs leading-5 text-slate-400">{summary}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-cyan-300" aria-hidden="true" />
                </a>
              </li>
            );
          })}
        </ul>
        <div className="mt-8 border-t border-white/10 pt-6">
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={onOpenWorkbench} className="landing-primary-action">All projects <ArrowRight className="h-4 w-4" /></button>
            <button onClick={onOpenTopology} className="landing-secondary-action"><Network className="h-4 w-4" /> View system topology</button>
          </div>
          <div className="mt-4 flex flex-wrap gap-1" role="group" aria-label="Filter projects by area">
            {areas.map((key) => (
              <button key={key} onClick={() => setArea(key)} className={`rounded-md border border-white/10 px-3 py-2 text-xs transition ${area === key ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`} aria-pressed={area === key}>
                {key === 'all' ? 'All areas' : AREA_LABELS[key]}
              </button>
            ))}
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm" aria-label="Matching projects" aria-live="polite">
            {visibleProjects.map((project) => <li key={project.id}>{projectLink(project.id, project.title)}</li>)}
          </ul>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-4 px-5 pb-12 sm:px-8 md:grid-cols-2 lg:px-12">
        <section id="experience" className={pathPanel} aria-labelledby="experience-heading">
          <h2 id="experience-heading" className={pathHeading}>Experience &amp; résumé</h2>
          <p className={pathCopy}>I work on website monitoring at Saral Infosoft and am getting familiar with the existing CRM at Soryouth Renewable Energy. I also take on freelance development work.</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-300">
            {profile.experience.map(({ organization, role, dates }) => (
              <li key={organization + dates}><strong className="text-slate-100">{organization}</strong> · {role} · {dates}</li>
            ))}
          </ul>
          <p className={pathCopy}>{profile.education}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <a href={profile.resume.href} download={profile.resume.filename} className={pathLink}>Download résumé</a>
            {projectLink('kayas-watch', 'See Saral Watch')}
          </div>
        </section>
        <section id="engineering" className={pathPanel} aria-labelledby="engineering-heading">
          <h2 id="engineering-heading" className={pathHeading}>Read the code</h2>
          <p className={pathCopy}>Start with a failed website check, a membership save, or a Windows control the assistant has to find.</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>{projectLink('kayas-watch', 'Saral Watch diagnosis and retention')}</li>
            <li>{projectLink('gymnos', 'Gymnos member-save workflow')}</li>
            <li>{projectLink('kayas-assistant', 'Kayas Assistant’s Windows perception')}</li>
          </ul>
        </section>
        <section id="experiments" className={pathPanel} aria-labelledby="experiments-heading">
          <h2 id="experiments-heading" className={pathHeading}>Explore experiments</h2>
          <p className={pathCopy}>What did the model try, and what can I inspect when it gets things wrong?</p>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            <li>{projectLink('cpi-research', 'CPI Research')} · Compare when a number appears with when a listener would intervene.</li>
            <li>{projectLink('kayas-assistant', 'Kayas Assistant')} · Follow a spoken instruction through the tools.</li>
            <li><a className={pathLink} href="https://github.com/kayas881/RAG-Eval-Agent-Trace-Dashboard" target="_blank" rel="noreferrer">Trace dashboard</a> · Inspect passages, prompts and runtime metrics. Retrieval uses mock embeddings. The model gateway can return a mock response on error.</li>
            <li>{projectLink('wangp-kaggle', 'WanGP on Kaggle')} · See how a T4 notebook handles temporary checkpoints.</li>
          </ul>
        </section>
        <section id="client-work" className={pathPanel} aria-labelledby="client-heading">
          <h2 id="client-heading" className={pathHeading}>See client work</h2>
          <p className={pathCopy}>I worked with a dental lab to turn work orders, technician slips and invoices into one application.</p>
          <div className="mt-4 text-sm">{projectLink('dental-system-management', 'Completed dental lab project')}</div>
        </section>
      </div>
      <footer id="contact" className="landing-target scroll-mt-20 border-hairline-t">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-5 py-6 text-sm sm:px-8 lg:px-12">
          <a href={profile.contactHref} className="landing-secondary-action"><Mail className="h-4 w-4" /> Tell me about your workflow</a>
          <a href="https://www.linkedin.com/in/ayan-salmani-aa8a9a27b" target="_blank" rel="noreferrer" className={pathLink}>LinkedIn <ExternalLink className="inline h-3.5 w-3.5" aria-hidden="true" /></a>
        </div>
      </footer>
    </main>
  );
}
