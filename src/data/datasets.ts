/**
 * Datasets published on Hugging Face, for the "Published data" shelf.
 *
 * A dataset is a row on that shelf, not a page of its own: it links out to
 * Hugging Face and back to the project it belongs to. Sizes come from each
 * dataset's own statistics.json or data files. Download counts change, so each
 * carries the date it was read. A count of zero is not shown: a dataset a few
 * hours old has nothing to report yet.
 */
export interface PublishedDataset {
  id: string;
  name: string;
  /** One line on what a row of the data is. */
  summary: string;
  size: string;
  licence: string;
  /** All-time total: `downloadsAllTime` in the API. Its `downloads` field covers only the last 30 days. */
  downloads: number;
  likes: number;
  /** ISO date the download and like counts were read from the Hugging Face API. */
  asOf: string;
  url: string;
  /** Project id this dataset belongs to, or null when it stands alone. */
  parent: string | null;
  /** Set while a dataset must not be shown yet, with the reason. */
  heldUntil?: string;
}

export const publishedDatasets: PublishedDataset[] = [
  {
    id: 'speaking-up-in-time',
    name: 'Speaking up in time cases',
    summary: 'Every case of the benchmark run: what the student said, what the tutor said and when, and how it was judged.',
    size: '600 cases and 6,837 checks',
    licence: 'CC BY 4.0, with Apache 2.0 and MIT parts',
    downloads: 0,
    likes: 0,
    asOf: '2026-12-28',
    url: 'https://huggingface.co/datasets/kayas/speaking-up-in-time',
    parent: 'speaking-up-in-time',
  },
  {
    id: 'numerical-asr-fidelity',
    name: 'Numerical ASR Fidelity transcripts',
    summary: 'What three recognizers wrote for every clip in the study, with each answer classified.',
    size: '3,456 transcripts',
    licence: 'CC BY 4.0',
    downloads: 105,
    likes: 0,
    asOf: '2026-12-28',
    url: 'https://huggingface.co/datasets/kayas/numerical-asr-fidelity',
    parent: 'numerical-asr-fidelity',
  },
  {
    id: 'numerical-asr-fidelity-audio',
    name: 'Numerical ASR Fidelity audio',
    summary: 'The original recordings, AI-generated with Kokoro-82M, each linked to its clip and to every transcript made from it.',
    size: '2,096 recordings (4 hours 15 minutes)',
    licence: 'CC BY 4.0',
    downloads: 146,
    likes: 0,
    asOf: '2026-12-28',
    url: 'https://huggingface.co/datasets/kayas/numerical-asr-fidelity-audio',
    parent: 'numerical-asr-fidelity',
  },
  {
    id: 'numerical-asr-fidelity-espeak',
    name: 'Numerical ASR Fidelity eSpeak NG audio',
    summary: 'Engineering audio from the first voice the study tried, before it was replaced.',
    size: '149 recordings',
    licence: 'GPL 3.0 or later',
    downloads: 66,
    likes: 0,
    asOf: '2026-12-28',
    url: 'https://huggingface.co/datasets/kayas/numerical-asr-fidelity-espeak',
    parent: 'numerical-asr-fidelity',
  },
  {
    id: 'cpi-synthetic-reasoning',
    name: 'CPI Synthetic Reasoning',
    summary: 'Mechanically verified arithmetic scripts for testing when a claim becomes wrong.',
    size: '1,240 scripts in 124 groups',
    licence: 'CC BY 4.0',
    downloads: 82,
    likes: 0,
    asOf: '2026-12-28',
    url: 'https://huggingface.co/datasets/kayas/cpi-synthetic-reasoning',
    parent: 'cpi-research',
  },
  {
    id: 'cpi-causal-semantic-evaluation',
    name: 'CPI Causal Semantic Evaluation',
    summary: 'Transcript prefixes labelled with what the speaker has claimed, quoted, corrected or retracted so far.',
    size: '1,440 prefixes in 80 groups',
    licence: 'CC BY 4.0',
    downloads: 117,
    likes: 0,
    asOf: '2026-12-28',
    url: 'https://huggingface.co/datasets/kayas/cpi-causal-semantic-evaluation',
    parent: 'cpi-research',
  },
  {
    id: 'cpi-human-speech',
    name: 'CPI Human Speech',
    summary: 'Recordings from one speaker, with listener judgments of when an interruption would be appropriate.',
    size: '48 recordings (9 minutes) and 4 retakes',
    licence: 'CC BY 4.0',
    downloads: 97,
    likes: 0,
    asOf: '2026-12-28',
    url: 'https://huggingface.co/datasets/kayas/cpi-human-speech',
    parent: 'cpi-research',
  },
  {
    id: 'agent-recover-500',
    name: 'AgentRecover-500',
    summary: 'Tool-calling conversations in which a call fails and the assistant recovers.',
    size: '500 conversations',
    licence: 'Apache 2.0',
    downloads: 161,
    likes: 1,
    asOf: '2026-12-28',
    url: 'https://huggingface.co/datasets/kayas/agent-recover-500',
    parent: null,
  },
];

/** Datasets that may be shown now. */
export const listedDatasets = publishedDatasets.filter((dataset) => !dataset.heldUntil);
