/**
 * The Overview's "Selected work" section: which entries it shows, how they are
 * grouped, and the sentence or two each one gets.
 *
 * Entries are grouped by the kind of proof they offer, and each entry appears
 * in exactly one group. Titles, years, images and badges come from the entry's
 * own project.json, so an entry has one name everywhere.
 */
export interface WorkEntry {
  /** Project id, as in its project.json. */
  id: string;
  /** What the entry is, in two or three words, short enough to share a line with the year added from project data. */
  label: string;
  /** Used in place of the project title, for entries that lead with their question. */
  headline?: string;
  summary: string;
  /** What opening the entry lets the visitor do. */
  action: string;
}

export interface WorkGroup {
  id: string;
  title: string;
  /** What this group is evidence of. */
  proof: string;
  /**
   * `feature`: one wide card. `pair`: two cards side by side, each with its
   * image above the text. `lead`: the first as one wide card, the others side
   * by side below it. `row`: a full-width row of four cards. `trio`: of three.
   * `half`: shares a row with the next `half` group on wide screens.
   */
  layout: 'feature' | 'pair' | 'lead' | 'row' | 'trio' | 'half';
  entries: WorkEntry[];
}

export const workGroups: WorkGroup[] = [
  {
    id: 'research',
    title: 'Research',
    proof: 'Three small studies of voice AI, each published with its report, data, code and limits.',
    layout: 'lead',
    entries: [
      {
        id: 'speaking-up-in-time',
        label: 'Voice tutor',
        headline: 'When should an AI interrupt?',
        summary: 'A voice tutor that speaks up when a step in spoken maths is wrong. On 600 recordings of an AI voice, not live, it corrected 115 of 300 wrong solutions in time and raised a false alarm on 23 of 300 right ones, by an AI judge’s count. It checks twice, then gives the student a few seconds to fix the mistake. Claude did most of the work, including the code. The paper, the code and the evidence are published.',
        action: 'Watch the video',
      },
      {
        id: 'numerical-asr-fidelity',
        label: 'Evaluation study',
        headline: 'Does speech recognition correct a wrong spoken answer?',
        summary: 'One recording of a wrong answer follows two different sums. On clean speech, three recognizers wrote the spoken number in all 358 answers that could be located, and the same recognizers did use earlier words to spell homophones. A counting control under noise was run and no recognizer passed it, so the arithmetic test under noise was not run. The recordings, transcripts and code are published.',
        action: 'Hear the experiment',
      },
      {
        id: 'cpi-research',
        label: 'Evaluation study',
        headline: 'Does the number arrive in time?',
        summary: 'A replay harness gives a recognizer only the audio available at each moment. On 48 recordings from one speaker, a matching number arrived in time for 3 of 11 opportunities, and 4 with processing time set to zero. The design needed 7, and no verified mistake was accepted in time. The harness and three datasets are published.',
        action: 'Explore the timing experiment',
      },
    ],
  },
  {
    id: 'shipped',
    title: 'Shipped products and client work',
    proof: 'A client handover, two live products and a website monitor.',
    layout: 'row',
    entries: [
      {
        id: 'dental-system-management',
        label: 'Client project',
        summary: 'A dental lab showed me how an order moves from clinic to technician and back. I built and deployed an app around that process.',
        action: 'Read the project summary',
      },
      {
        id: 'gymnos',
        label: 'Mobile app and site',
        summary: 'Memberships, attendance and payment records for a small gym, in a mobile app the owner runs from a phone.',
        action: 'See the member workflow',
      },
      {
        id: 'raceos',
        label: 'Web app',
        summary: 'Transactions, invoices and tax estimates for creators, brought into one workspace.',
        action: 'Follow a sample invoice',
      },
      {
        id: 'kayas-watch',
        label: 'Self-hosted monitor',
        summary: 'A website check failed. Was it DNS, the certificate, or the server? Open the dashboard and the code that works out what happened.',
        action: 'Inspect a failed check',
      },
    ],
  },
  {
    id: 'agents',
    title: 'AI agents',
    proof: 'A voice assistant that acts on a Windows PC, and a document chatbot.',
    layout: 'pair',
    entries: [
      {
        id: 'kayas-assistant',
        label: 'Voice assistant',
        summary: 'What happens after I ask my computer to do something? Follow a spoken instruction through the model, the tools and the Windows controls the assistant tries to use.',
        action: 'Follow a spoken command',
      },
      {
        id: 'college-chatbot',
        label: 'Diploma project',
        summary: 'Our final-year diploma project. We adapted a PDF chatbot starter to answer questions from college documents and put it on the college website.',
        action: 'See a question answered',
      },
    ],
  },
  {
    id: 'open-source',
    title: 'Open source',
    proof: 'A tool published on PyPI, fixes sent to two other codebases, and notebooks other people use.',
    layout: 'trio',
    entries: [
      {
        id: 'heardcheck',
        label: 'Python tool',
        summary: 'After a number, an interrupted LiveKit agent remembered words the caller never heard. I reported it, sent a fix that is awaiting review, and published a tool that finds this in recorded calls. Tested on synthetic voices only, and AI-assisted.',
        action: 'See what it finds',
      },
      {
        id: 'elevenlabs-cli',
        label: 'Bug report and fix',
        summary: 'The ElevenLabs CLI’s dry-run flag created a real agent. I reported it, traced the cause and sent a fix with tests. Pull request #237 is open, awaiting maintainer review.',
        action: 'Read the bug and the fix',
      },
      {
        id: 'wangp-kaggle',
        label: 'Kaggle notebooks',
        summary: 'Notebooks that run WanGP and ComfyUI on Kaggle T4 sessions. Other people have starred and forked them.',
        action: 'See the notebooks',
      },
    ],
  },
];

/** The Overview's sections, in reading order. Ids are also the URL hashes. */
export const overviewSections = [
  { id: 'featured-work', label: 'Work' },
  { id: 'case-studies', label: 'Case studies' },
  { id: 'published-data', label: 'Data' },
  { id: 'experience', label: 'Experience' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
] as const;
