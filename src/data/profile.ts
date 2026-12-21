// A 640x800 copy of assets/me_without_backround.png, which stays in the repository as the original.
import portraitWithoutBackground from '../../assets/me_without_backround.webp';

const email = 'ayan.salmani.dev@gmail.com';

export interface ExperienceEntry {
  organization: string;
  role: string;
  dates: string;
  /** True while the role is ongoing. */
  current?: boolean;
  /** One sentence on what the work is. Left out where there is nothing verified to say. */
  summary?: string;
  /** A project on this site that came from the role, and the text of the link to it. */
  projectId?: string;
  linkLabel?: string;
}

const experience: ExperienceEntry[] = [
  {
    organization: 'Saral Infosoft',
    role: 'Web development internship',
    dates: 'June 2026–present',
    current: true,
    summary: 'I built Saral Watch, a website monitor. The company’s admin uses it daily to check whether clients’ websites are down or have been hacked.',
    projectId: 'kayas-watch',
    linkLabel: 'See Saral Watch',
  },
  {
    organization: 'Soryouth Renewable Energy',
    role: 'CRM internship',
    dates: 'June 2026–present',
    current: true,
    summary: 'I improve the company’s CRM: role-based dashboards, automatic attendance punch-in, and a workflow that moves closed leads from Sales to Operations and then to Annual Maintenance. I test each workflow with fictional data for every role.',
  },
  {
    organization: 'Dental lab',
    role: 'Freelance development',
    dates: 'July–October 2025',
    summary: 'I gathered requirements, built an application for the lab’s work orders and invoices, deployed it and handed it over.',
    projectId: 'dental-system-management',
    linkLabel: 'See the project',
  },
  {
    organization: 'Saral Infosoft',
    role: 'Web development internship',
    dates: 'July–August 2022',
  },
];

/**
 * Who Ayan is and how to reach him. Kept apart from project data so the
 * portrait, roles or links can change without touching the page layout.
 */
export const profile = {
  name: 'Ayan Salmani',
  alias: 'Kayas',
  email,
  contactHref: `mailto:${email}`,
  github: 'https://github.com/kayas881',
  huggingFace: 'https://huggingface.co/kayas',
  linkedIn: 'https://www.linkedin.com/in/ayan-salmani-aa8a9a27b',
  experience,
  education: 'B.E. in Electronics and Telecommunication Engineering, Shah & Anchor Kutchhi Engineering College, 2024–2027.',
  /**
   * The three facts beside the portrait. `now` and `studying` repeat the
   * experience and education above in one line each; keep them in step.
   * `latest` names the most recent piece of work and must be updated when a
   * newer one is added or its status changes.
   */
  facts: {
    now: 'Interning at Saral Infosoft (web development) and Soryouth Renewable Energy (CRM), both since June 2026.',
    studying: 'B.E. in Electronics and Telecommunication Engineering at Shah & Anchor Kutchhi Engineering College, 2024–2027.',
    latest: {
      text: 'A second voice AI study: do speech recognizers correct a wrong spoken answer? Published on 19 December 2026 with its report, recordings and transcripts.',
      projectId: 'numerical-asr-fidelity',
      linkLabel: 'See the study',
    },
  },
  portrait: {
    src: portraitWithoutBackground,
    alt: 'Portrait of Ayan Salmani',
  },
  resume: {
    href: '/Ayan-Salmani-Resume.pdf',
    filename: 'Ayan-Salmani-Resume.pdf',
  },
};

export async function isResumeAvailable(): Promise<boolean> {
  try {
    const head = await fetch(profile.resume.href, { method: 'HEAD' });
    if (head.ok) return true;
    if (head.status !== 405 && head.status !== 501) return false;
    const ranged = await fetch(profile.resume.href, {
      method: 'GET',
      headers: { Range: 'bytes=0-3' },
    });
    return ranged.ok;
  } catch {
    return false;
  }
}
