/**
 * Datasets published on Hugging Face, for the "Published data" shelf.
 *
 * A dataset is a row on that shelf, not a page of its own: it links out to
 * Hugging Face and back to the project it belongs to. Sizes come from each
 * dataset's own statistics.json or data files. Download counts change, so each
 * carries the date it was read.
 */
export interface PublishedDataset {
  id: string;
  name: string;
  /** One line on what a row of the data is. */
  summary: string;
  size: string;
  licence: string;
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
    id: 'cpi-synthetic-reasoning',
    name: 'CPI Synthetic Reasoning',
    summary: 'Mechanically verified arithmetic scripts for testing when a claim becomes wrong.',
    size: '1,240 scripts in 124 groups',
    licence: 'CC BY 4.0',
    downloads: 43,
    likes: 0,
    asOf: '2026-12-16',
    url: 'https://huggingface.co/datasets/kayas/cpi-synthetic-reasoning',
    parent: 'cpi-research',
  },
  {
    id: 'cpi-causal-semantic-evaluation',
    name: 'CPI Causal Semantic Evaluation',
    summary: 'Transcript prefixes labelled with what the speaker has claimed, quoted, corrected or retracted so far.',
    size: '1,440 prefixes in 80 groups',
    licence: 'CC BY 4.0',
    downloads: 38,
    likes: 0,
    asOf: '2026-12-16',
    url: 'https://huggingface.co/datasets/kayas/cpi-causal-semantic-evaluation',
    parent: 'cpi-research',
  },
  {
    id: 'cpi-human-speech',
    name: 'CPI Human Speech',
    summary: 'Recordings from one speaker, with listener judgments of when an interruption would be appropriate.',
    size: '48 recordings (9 minutes) and 4 retakes',
    licence: 'CC BY 4.0',
    downloads: 37,
    likes: 0,
    asOf: '2026-12-16',
    url: 'https://huggingface.co/datasets/kayas/cpi-human-speech',
    parent: 'cpi-research',
  },
  {
    id: 'agent-recover-500',
    name: 'AgentRecover-500',
    summary: 'Tool-calling conversations in which a call fails and the assistant recovers.',
    size: '500 conversations',
    licence: 'Apache 2.0',
    downloads: 63,
    likes: 1,
    asOf: '2026-12-16',
    url: 'https://huggingface.co/datasets/kayas/agent-recover-500',
    parent: null,
  },
];

/** Datasets that may be shown now. */
export const listedDatasets = publishedDatasets.filter((dataset) => !dataset.heldUntil);
