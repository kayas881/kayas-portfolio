/**
 * The path that led here, for the Journey section of the overview.
 *
 * These are not finished products and are not listed as projects. Each entry is
 * a year, a sentence or two in Ayan's voice, and a link to the code.
 *
 * Wording written from Ayan's own description and approved by him on
 * 16 December 2026. An entry shows only while `approved` is true, so a new
 * draft can be added here without appearing on the site.
 */
export interface JourneyEntry {
  id: string;
  /** Year the work started, used for ordering and display. */
  year: number;
  title: string;
  text: string;
  links: { label: string; url: string }[];
  approved: boolean;
}

export const journey: JourneyEntry[] = [
  {
    id: 'ayaka-discord-bot',
    year: 2022,
    title: 'Ayaka, a Discord bot',
    text: "As a teenager I was obsessed with Discord bots. In 2022 I started Ayaka, a JavaScript game with collectible characters, profile cards and battles, started from T.F.A's open-source template. I often spent days and nights on a single feature. By October 2026, Discord counted 10,000 users across its servers.",
    links: [
      { label: 'Bot', url: 'https://github.com/kayas881/ayaka-discord-bot' },
      { label: 'Dashboard', url: 'https://github.com/kayas881/Ayaka-Dashboard' },
    ],
    approved: true,
  },
  {
    id: 'rag-trace-dashboard',
    year: 2026,
    title: 'A trace dashboard for RAG',
    text: 'I built this as a prototype while applying for an AI-infrastructure role. It logs the passages retrieved, the prompt, latency and token counts for each run. Retrieval uses mock embeddings.',
    links: [
      { label: 'Code', url: 'https://github.com/kayas881/RAG-Eval-Agent-Trace-Dashboard' },
    ],
    approved: true,
  },
  {
    id: 'kayas-browser-agent',
    year: 2026,
    title: 'From the whole PC to the browser',
    text: 'Kayas Assistant tried to control a whole Windows PC, and I did not have the resources to push that further. I narrowed the idea to the browser and built an agent that reads page structure and screenshots to choose its next action, as a research experiment in the spirit of Perplexity’s Comet.',
    links: [
      { label: 'Code', url: 'https://github.com/kayas881/kayas-browser-agent' },
    ],
    approved: true,
  },
];

/** Entries cleared for display, oldest first. */
export const approvedJourney = journey
  .filter((entry) => entry.approved)
  .sort((a, b) => a.year - b.year);
