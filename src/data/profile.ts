import portraitWithoutBackground from '../../assets/me_without_backround.png';

/**
 * Optional personal presentation assets. Keep this separate from project data
 * so a portrait can be swapped or omitted without touching the landing layout.
 */
export const profile = {
  name: 'Ayan Salmani',
  alias: 'Kayas',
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
