import portraitWithoutBackground from '../../assets/me_without_backround.png';

const email = 'ayan.salmani.dev@gmail.com';

/**
 * Optional personal presentation assets. Keep this separate from project data
 * so a portrait can be swapped or omitted without touching the landing layout.
 */
export const profile = {
  name: 'Ayan Salmani',
  alias: 'Kayas',
  email,
  contactHref: `mailto:${email}`,
  huggingFace: 'https://huggingface.co/kayas',
  experience: [
    { organization: 'Saral Infosoft', role: 'Web development internship', dates: 'June 2026–present' },
    { organization: 'Soryouth Renewable Energy', role: 'CRM internship', dates: 'June 2026–present' },
    { organization: 'Dental lab', role: 'Completed freelance development', dates: 'July–October 2025' },
    { organization: 'Saral Infosoft', role: 'Web development internship', dates: 'July–August 2022' },
  ],
  education: 'B.E. in Electronics and Telecommunication Engineering, Shah & Anchor Kutchhi Engineering College, 2024–2027.',
  portrait: {
    src: portraitWithoutBackground,
    alt: 'Portrait of Ayan Salmani',
  },
  resume: {
    href: '/Ayan-Salmani-Resume.pdf',
    filename: 'Ayan-Salmani-Resume.pdf',
  },
} as const;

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
