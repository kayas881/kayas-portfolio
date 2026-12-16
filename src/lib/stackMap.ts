import { Project } from '../types/project';
import { sharedTechnologies } from '../data/stackMap';
import { STACK_GROUPS } from './labels';
import { projectsInListOrder } from './projectOrder';

/** One entry of a project's stack, and the heading it is listed under. */
export interface StackEntry {
  item: string;
  group: string;
}

export interface TechNode {
  id: string;
  name: string;
  cluster: string;
  /** Every project that uses it, with the stack entries that say so. */
  uses: { project: Project; entries: StackEntry[] }[];
}

export interface ProjectNode {
  project: Project;
  techs: TechNode[];
  /** Stack entries that no shared technology accounts for. */
  onlyHere: StackEntry[];
}

/** Projects and technologies that are connected to each other and to nothing else. */
export interface StackCluster {
  label: string;
  projects: ProjectNode[];
  techs: TechNode[];
}

export interface StackMapModel {
  clusters: StackCluster[];
  /** Projects that share no listed technology with another project. */
  unshared: ProjectNode[];
  edges: { projectId: string; techId: string }[];
}

const stackEntries = (project: Project): StackEntry[] => {
  const seen = new Set<string>();
  const entries: StackEntry[] = [];
  const add = (item: string | undefined, group: string) => {
    const key = item?.trim().toLowerCase();
    if (!item || !key || seen.has(key)) return;
    seen.add(key);
    entries.push({ item: item.trim(), group });
  };
  STACK_GROUPS.forEach(({ key, label }) => project.techStack[key].forEach((item) => add(item, label)));
  // The main language is added only when the stack does not already name it ("TypeScript 5").
  const language = project.techStack.primaryLanguage?.trim().toLowerCase();
  if (language && !entries.some((entry) => entry.item.toLowerCase().startsWith(language))) {
    add(project.techStack.primaryLanguage, 'Main language');
  }
  return entries;
};

/** How many pairs of lines cross, for a given top-to-bottom order of each column. */
const countCrossings = (left: string[], right: string[], links: Map<string, Set<string>>) => {
  const rightIndex = new Map(right.map((id, index) => [id, index]));
  const ends = left.flatMap((id, index) =>
    [...(links.get(id) ?? [])].map((other) => [index, rightIndex.get(other) ?? 0] as const)
  );
  let crossings = 0;
  for (let a = 0; a < ends.length; a += 1) {
    for (let b = a + 1; b < ends.length; b += 1) {
      if ((ends[a][0] - ends[b][0]) * (ends[a][1] - ends[b][1]) < 0) crossings += 1;
    }
  }
  return crossings;
};

/**
 * Orders both columns so few lines cross. The right column is sorted by the
 * average position of what each entry connects to, then neighbours are swapped
 * while that removes crossings. A small left column is tried in every order;
 * a large one is sorted the same way as the right, in turn.
 */
function untangle(left: string[], right: string[], links: Map<string, Set<string>>) {
  const byAverage = (ids: string[], others: string[]) => {
    const position = new Map(others.map((id, index) => [id, index]));
    const average = (id: string) => {
      const ends = [...(links.get(id) ?? [])].map((other) => position.get(other) ?? 0);
      return ends.reduce((sum, value) => sum + value, 0) / Math.max(ends.length, 1);
    };
    return ids
      .map((id, index) => ({ id, index, score: average(id) }))
      .sort((a, b) => a.score - b.score || a.index - b.index)
      .map((entry) => entry.id);
  };

  const settleRight = (leftOrder: string[], rightOrder: string[]) => {
    let order = byAverage(rightOrder, leftOrder);
    let crossings = countCrossings(leftOrder, order, links);
    for (let improved = true; improved && crossings > 0; ) {
      improved = false;
      for (let index = 0; index < order.length - 1; index += 1) {
        const swapped = [...order];
        [swapped[index], swapped[index + 1]] = [swapped[index + 1], swapped[index]];
        const after = countCrossings(leftOrder, swapped, links);
        if (after < crossings) {
          order = swapped;
          crossings = after;
          improved = true;
        }
      }
    }
    return { left: leftOrder, right: order, crossings };
  };

  const everyOrder = (ids: string[]): string[][] =>
    ids.length < 2
      ? [ids]
      : ids.flatMap((id, index) =>
          everyOrder([...ids.slice(0, index), ...ids.slice(index + 1)]).map((rest) => [id, ...rest])
        );

  let best = settleRight(left, right);
  if (left.length <= 7) {
    // At most 5,040 orders. The first of several equally good ones wins, which keeps the site's own order where it can.
    for (const candidate of everyOrder(left)) {
      const settled = settleRight(candidate, right);
      if (settled.crossings < best.crossings) best = settled;
    }
    return best;
  }

  let current = best;
  for (let sweep = 0; sweep < 12 && best.crossings > 0; sweep += 1) {
    current = settleRight(byAverage(current.left, current.right), current.right);
    if (current.crossings < best.crossings) best = current;
  }
  return best;
}

export function buildStackMap(allProjects: Project[]): StackMapModel {
  const projects = projectsInListOrder(allProjects);
  const entriesOf = new Map(projects.map((project) => [project.id, stackEntries(project)]));

  const techs: TechNode[] = sharedTechnologies
    .map(({ id, name, cluster, match }) => ({
      id,
      name,
      cluster,
      uses: projects
        .map((project) => ({
          project,
          entries: (entriesOf.get(project.id) ?? []).filter((entry) => match.test(entry.item)),
        }))
        .filter((use) => use.entries.length > 0),
    }))
    .filter((tech) => tech.uses.length >= 2);

  const nodes: ProjectNode[] = projects.map((project) => {
    const mine = techs.filter((tech) => tech.uses.some((use) => use.project.id === project.id));
    const explained = new Set(
      mine.flatMap((tech) => tech.uses.find((use) => use.project.id === project.id)?.entries ?? [])
    );
    return {
      project,
      techs: mine,
      onlyHere: (entriesOf.get(project.id) ?? []).filter((entry) => !explained.has(entry)),
    };
  });

  // Links in both directions, keyed "p:<id>" and "t:<id>" so the two kinds cannot collide.
  const links = new Map<string, Set<string>>();
  const link = (a: string, b: string) => links.set(a, (links.get(a) ?? new Set()).add(b));
  nodes.forEach((node) =>
    node.techs.forEach((tech) => {
      link(`p:${node.project.id}`, `t:${tech.id}`);
      link(`t:${tech.id}`, `p:${node.project.id}`);
    })
  );

  // Split into groups that share nothing with each other.
  const seen = new Set<string>();
  const clusters: StackCluster[] = [];
  for (const start of nodes.filter((node) => node.techs.length > 0)) {
    if (seen.has(`p:${start.project.id}`)) continue;
    const members = new Set<string>();
    const queue = [`p:${start.project.id}`];
    while (queue.length > 0) {
      const key = queue.pop() as string;
      if (members.has(key)) continue;
      members.add(key);
      seen.add(key);
      queue.push(...(links.get(key) ?? []));
    }

    const left = nodes.filter((node) => members.has(`p:${node.project.id}`)).map((node) => `p:${node.project.id}`);
    const right = techs.filter((tech) => members.has(`t:${tech.id}`)).map((tech) => `t:${tech.id}`);
    const order = untangle(left, right, links);
    const clusterTechs = order.right.map((key) => techs.find((tech) => `t:${tech.id}` === key) as TechNode);

    const votes = new Map<string, number>();
    clusterTechs.forEach((tech) => votes.set(tech.cluster, (votes.get(tech.cluster) ?? 0) + 1));

    clusters.push({
      label: [...votes].sort((a, b) => b[1] - a[1])[0][0],
      projects: order.left.map((key) => nodes.find((node) => `p:${node.project.id}` === key) as ProjectNode),
      techs: clusterTechs,
    });
  }
  clusters.sort((a, b) => b.projects.length - a.projects.length);

  return {
    clusters,
    unshared: nodes.filter((node) => node.techs.length === 0),
    edges: nodes.flatMap((node) => node.techs.map((tech) => ({ projectId: node.project.id, techId: tech.id }))),
  };
}
