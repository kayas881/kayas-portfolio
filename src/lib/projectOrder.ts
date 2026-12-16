import type { Project, ProjectCategory } from '../types/project';

/** The order the project list groups its entries in. */
export const DOMAIN_ORDER: ProjectCategory[] = [
  'Full-Stack Platforms',
  'Mobile Systems & Tools',
  'Autonomous & AI Systems',
  'OS & Monitoring Interfaces',
  'Data Science & ML Infrastructure',
  'Open Source',
];

/** Entries of one group, in the order the list shows them. */
export const projectsInDomain = (projects: Project[], domain: ProjectCategory) =>
  projects
    .filter((project) => project.category === domain)
    .sort((a, b) => {
      // The client project leads its group.
      if (a.id === 'dental-system-management' && b.id === 'raceos') return -1;
      if (a.id === 'raceos' && b.id === 'dental-system-management') return 1;
      return 0;
    });

/**
 * Every entry in the order the project list shows them. "Previous" and "next"
 * at the end of a project page follow this, so they match the list beside it.
 */
export const projectsInListOrder = (projects: Project[]) =>
  DOMAIN_ORDER.flatMap((domain) => projectsInDomain(projects, domain));
