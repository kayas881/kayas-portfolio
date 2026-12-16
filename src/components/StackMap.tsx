import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { Project } from '../types/project';
import { buildStackMap, ProjectNode, StackEntry, TechNode } from '../lib/stackMap';

interface StackMapProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

/** A pinned or hovered node: "p:<project id>" or "t:<technology id>". */
type NodeKey = string;

interface Line {
  from: NodeKey;
  to: NodeKey;
  path: string;
}

const projectKey = (project: Project): NodeKey => `p:${project.id}`;
const techKey = (tech: TechNode): NodeKey => `t:${tech.id}`;
const projectHref = (project: Project) => `/?project=${encodeURIComponent(project.slug || project.id)}`;
const countOf = (count: number, noun: string, plural = `${noun}s`) => `${count} ${count === 1 ? noun : plural}`;

const textLink = 'text-cyan-300 underline decoration-cyan-400/40 underline-offset-4 hover:text-cyan-100';
const columnHeading = 'text-xs font-semibold uppercase tracking-wider text-slate-400';
// Projects, the space the lines cross, technologies.
const mapColumns = 'grid grid-cols-[minmax(0,1fr)_2.5rem_minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_7rem_minmax(0,1fr)]';

export const StackMap: React.FC<StackMapProps> = ({ projects, onSelectProject }) => {
  const model = useMemo(() => buildStackMap(projects), [projects]);
  const [pinned, setPinned] = useState<NodeKey | null>(null);
  const [hovered, setHovered] = useState<NodeKey | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [canvas, setCanvas] = useState({ width: 0, height: 0 });

  const mapRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef(new Map<NodeKey, HTMLElement>());
  const registerNode = (key: NodeKey) => (element: HTMLElement | null) => {
    if (element) nodeRefs.current.set(key, element);
    else nodeRefs.current.delete(key);
  };

  const allProjects = useMemo(
    () => [...model.clusters.flatMap((cluster) => cluster.projects), ...model.unshared],
    [model]
  );
  const allTechs = useMemo(() => model.clusters.flatMap((cluster) => cluster.techs), [model]);

  // What a node is joined to, in both directions.
  const neighbours = useMemo(() => {
    const map = new Map<NodeKey, Set<NodeKey>>();
    const join = (a: NodeKey, b: NodeKey) => map.set(a, (map.get(a) ?? new Set()).add(b));
    model.edges.forEach(({ projectId, techId }) => {
      join(`p:${projectId}`, `t:${techId}`);
      join(`t:${techId}`, `p:${projectId}`);
    });
    return map;
  }, [model]);

  // The lines are drawn between the buttons' real positions, so the names stay
  // ordinary text that wraps and scales with the page.
  const measure = useCallback(() => {
    const box = mapRef.current?.getBoundingClientRect();
    if (!box) return;
    setCanvas({ width: box.width, height: box.height });
    setLines(
      model.edges.flatMap(({ projectId, techId }) => {
        const from = nodeRefs.current.get(`p:${projectId}`)?.getBoundingClientRect();
        const to = nodeRefs.current.get(`t:${techId}`)?.getBoundingClientRect();
        if (!from || !to) return [];
        const x1 = from.right - box.left;
        const y1 = from.top + from.height / 2 - box.top;
        const x2 = to.left - box.left;
        const y2 = to.top + to.height / 2 - box.top;
        const bend = (x2 - x1) / 2;
        return [{
          from: `p:${projectId}`,
          to: `t:${techId}`,
          path: `M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}`,
        }];
      })
    );
  }, [model]);

  useLayoutEffect(() => {
    measure();
    if (!mapRef.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(mapRef.current);
    document.fonts?.ready.then(measure).catch(() => undefined);
    return () => observer.disconnect();
  }, [measure]);

  useEffect(() => {
    if (!pinned) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPinned(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pinned]);

  const active = hovered ?? pinned;
  const isLit = (key: NodeKey) => !active || key === active || Boolean(neighbours.get(active)?.has(key));
  const togglePin = (key: NodeKey) => setPinned((current) => (current === key ? null : key));

  const pinnedProject = allProjects.find((node) => projectKey(node.project) === pinned);
  const pinnedTech = allTechs.find((tech) => techKey(tech) === pinned);

  const openProject = (project: Project) => (event: React.MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    onSelectProject(project);
  };

  const nodeButton = (key: NodeKey, title: string, detail: string, label: string) => (
    <button
      ref={registerNode(key)}
      type="button"
      aria-pressed={pinned === key}
      aria-label={label}
      onClick={() => togglePin(key)}
      onMouseEnter={() => setHovered(key)}
      onMouseLeave={() => setHovered(null)}
      onFocus={() => setHovered(key)}
      onBlur={() => setHovered(null)}
      className={`flex min-h-[2.75rem] w-full flex-col justify-center rounded-lg border px-3 py-2 text-left transition ${
        pinned === key
          ? 'border-cyan-300 bg-cyan-400/10'
          : 'border-white/10 bg-workbench-panel hover:border-cyan-400/40'
      } ${isLit(key) ? '' : 'opacity-35'}`}
    >
      <span className="text-sm font-medium leading-5 text-white">{title}</span>
      <span className="text-xs leading-5 text-slate-400">{detail}</span>
    </button>
  );

  const projectButton = (node: ProjectNode) =>
    nodeButton(
      projectKey(node.project),
      node.project.title,
      node.project.techStack.primaryLanguage,
      node.techs.length > 0
        ? `${node.project.title}. Shares ${node.techs.map((tech) => tech.name).join(', ')} with other projects.`
        : `${node.project.title}. Shares no listed technology with other projects.`
    );

  const techButton = (tech: TechNode) =>
    nodeButton(
      techKey(tech),
      tech.name,
      countOf(tech.uses.length, 'project'),
      `${tech.name}. Used in ${tech.uses.map((use) => use.project.title).join(', ')}.`
    );

  const entryList = (entries: StackEntry[]) => (
    <ul className="mt-1.5 flex flex-wrap gap-1.5">
      {entries.map((entry) => (
        <li key={entry.item} className="rounded border border-white/10 px-1.5 py-0.5 text-xs leading-5 text-slate-300">
          {entry.item}
        </li>
      ))}
    </ul>
  );

  const projectLink = (project: Project, label: string) => (
    <a href={projectHref(project)} onClick={openProject(project)} className={`inline-flex items-center gap-1.5 text-sm ${textLink}`}>
      {label} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  );

  const panelBody = () => {
    if (pinnedTech) {
      return (
        <>
          <h2 id="stack-panel-heading" className="text-lg font-semibold text-white">{pinnedTech.name}</h2>
          <p className="mt-1 text-sm text-slate-400">
            Used in {countOf(pinnedTech.uses.length, 'project')}. Under each one is how its own stack lists it.
          </p>
          <ul className="mt-4 space-y-4">
            {pinnedTech.uses.map(({ project, entries }) => (
              <li key={project.id}>
                {projectLink(project, project.title)}
                {entryList(entries)}
              </li>
            ))}
          </ul>
        </>
      );
    }
    if (pinnedProject) {
      const { project, techs, onlyHere } = pinnedProject;
      return (
        <>
          <h2 id="stack-panel-heading" className="text-lg font-semibold text-white">{project.title}</h2>
          <p className="mt-1">{projectLink(project, 'Open the project page')}</p>
          <h3 className="mt-5 text-sm font-semibold text-white">Shared with other projects</h3>
          {techs.length > 0 ? (
            <ul className="mt-2 space-y-2">
              {techs.map((tech) => (
                <li key={tech.id} className="text-sm leading-6 text-slate-300">
                  <button type="button" onClick={() => setPinned(techKey(tech))} className={textLink}>{tech.name}</button>
                  <span className="text-slate-400">
                    {', also in '}
                    {tech.uses.filter((use) => use.project.id !== project.id).map((use) => use.project.title).join(', ')}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm leading-6 text-slate-300">Nothing on the list. Its stack appears in this project only.</p>
          )}
          {onlyHere.length > 0 && (
            <>
              <h3 className="mt-5 text-sm font-semibold text-white">Used in this project only ({onlyHere.length})</h3>
              {entryList(onlyHere)}
            </>
          )}
        </>
      );
    }
    return (
      <>
        <h2 id="stack-panel-heading" className="text-lg font-semibold text-white">Nothing selected</h2>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Select a project or a technology. Its lines stay lit, and the details appear here.
        </p>
      </>
    );
  };

  return (
    <div className="w-full min-w-0 bg-obsidian">
      <div className={`mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-10 lg:pb-16 lg:pt-14 ${pinned ? 'pb-[60svh]' : 'pb-16'}`}>
        <header className="max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Stack map</h1>
          <p className="mt-4 text-lg leading-8 text-slate-300">
            Which technologies have I used in more than one project, and in which ones?
          </p>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            A line joins a project to a technology it uses. Only technologies used in two or more projects are listed, and each project page has its full stack. Select a project or a technology to see the details.
          </p>
        </header>

        <div className="mt-10 gap-10 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] xl:gap-14">
          <div ref={mapRef} className="relative min-w-0">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              width={canvas.width}
              height={canvas.height}
              viewBox={`0 0 ${canvas.width} ${canvas.height}`}
              fill="none"
            >
              {lines.map((line) => {
                const lit = Boolean(active) && (line.from === active || line.to === active);
                return (
                  <path
                    key={`${line.from}-${line.to}`}
                    d={line.path}
                    className={lit ? 'stroke-cyan-300' : 'stroke-slate-500'}
                    strokeWidth={lit ? 2 : 1.25}
                    strokeOpacity={lit ? 1 : active ? 0.12 : 0.55}
                  />
                );
              })}
            </svg>

            <div className={mapColumns}>
              <h2 className={columnHeading}>Projects</h2>
              <span />
              <h2 className={columnHeading}>Used in two or more</h2>
            </div>

            {model.clusters.map((cluster) => (
              <section key={cluster.label} aria-label={cluster.label} className="mt-4 border-t border-white/10 pt-4">
                <h3 className="text-sm font-semibold text-white">{cluster.label}</h3>
                <div className={`${mapColumns} mt-3 items-center`}>
                  <ul className="space-y-2">
                    {cluster.projects.map((node) => <li key={node.project.id}>{projectButton(node)}</li>)}
                  </ul>
                  <span />
                  <ul className="space-y-2">
                    {cluster.techs.map((tech) => <li key={tech.id}>{techButton(tech)}</li>)}
                  </ul>
                </div>
              </section>
            ))}

            {model.unshared.length > 0 && (
              <section aria-label="Nothing shared" className="mt-4 border-t border-white/10 pt-4">
                <h3 className="text-sm font-semibold text-white">Nothing shared</h3>
                <div className={`${mapColumns} mt-3 items-center`}>
                  <ul className="space-y-2">
                    {model.unshared.map((node) => <li key={node.project.id}>{projectButton(node)}</li>)}
                  </ul>
                  <span />
                  <p className="text-sm leading-6 text-slate-400">No line: nothing in its stack appears in another project.</p>
                </div>
              </section>
            )}
          </div>

          {/* Beside the map on large screens. Below 1024px the selection opens as a sheet over the page foot. */}
          <aside
            aria-labelledby="stack-panel-heading"
            className={
              pinned
                ? 'fixed inset-x-0 bottom-0 z-30 max-h-[55svh] overflow-y-auto border-t border-white/15 bg-workbench-panel px-4 pb-6 pt-4 shadow-[0_-12px_32px_rgba(0,0,0,0.5)] sm:px-6 lg:static lg:z-auto lg:max-h-none lg:overflow-visible lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none'
                : 'hidden lg:block'
            }
          >
            <div className="lg:sticky lg:top-[calc(var(--header-h,3.5rem)+1.5rem)] lg:rounded-xl lg:border lg:border-white/10 lg:bg-workbench-panel lg:p-5">
              {pinned && (
                <button
                  type="button"
                  onClick={() => setPinned(null)}
                  className="float-right -mr-1 -mt-1 ml-3 inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 px-2.5 text-xs text-slate-300 hover:border-cyan-400/40 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" /> Clear
                </button>
              )}
              {panelBody()}
            </div>
          </aside>
        </div>

        <p className="sr-only" aria-live="polite">
          {pinnedTech
            ? `${pinnedTech.name}: used in ${countOf(pinnedTech.uses.length, 'project')}.`
            : pinnedProject
              ? `${pinnedProject.project.title}: shares ${countOf(pinnedProject.techs.length, 'technology', 'technologies')} with other projects.`
              : ''}
        </p>
      </div>
    </div>
  );
};
